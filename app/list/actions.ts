"use server";

import { redirect } from "next/navigation";
import { adminDb } from "../../lib/supabase";

const KINDS = ["hotel", "guesthouse", "homestay", "pg"];
const BUCKET = "stay-photos";
const MAX_PHOTOS = 10;
const MAX_PHOTO_BYTES = 1_000_000;

export type FormState = { error: string };

const GENERIC = "Sorry, we couldn't save your stay. Please try again.";

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

// Indian mobile numbers only, for now.
function cleanPhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  const ten =
    digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
  return /^[6-9]\d{9}$/.test(ten) ? "+91 " + ten : null;
}

function num(v: FormDataEntryValue | null) {
  if (v === null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : NaN;
}

export async function createStay(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const kind = String(formData.get("kind") ?? "");
  const place = String(formData.get("place") ?? "").trim();
  const phone = cleanPhone(String(formData.get("phone") ?? ""));
  const price = Number(formData.get("price"));
  const mapsLink = String(formData.get("mapsLink") ?? "").trim();
  const lat = num(formData.get("lat"));
  const lng = num(formData.get("lng"));
  const allowed = formData.get("allowed") === "on";
  const files = formData
    .getAll("photos")
    .filter((f): f is File => f instanceof File && f.size > 0);

  // The server checks everything again. We never trust the browser.
  if (name.length < 2 || name.length > 80)
    return { error: "Please enter the name of your stay (2 to 80 characters)." };
  if (!KINDS.includes(kind))
    return { error: "Please choose a type of stay." };
  if (place.length < 2 || place.length > 80)
    return { error: "Please enter the town and state." };
  if (!phone)
    return { error: "Please enter a 10-digit Indian mobile number." };
  if (!Number.isInteger(price) || price < 0 || price > 1_000_000)
    return { error: "Please enter a price per night in whole rupees." };
  if (mapsLink && (!/^https:\/\//i.test(mapsLink) || mapsLink.length > 500))
    return { error: "The Google Maps link must start with https://" };
  if (
    (lat !== null && (Number.isNaN(lat) || lat < -90 || lat > 90)) ||
    (lng !== null && (Number.isNaN(lng) || lng < -180 || lng > 180))
  )
    return { error: "The map pin looks wrong. Please place it again." };
  if (!allowed)
    return {
      error: "Please confirm you are allowed to host guests at this property.",
    };
  if (files.length > MAX_PHOTOS)
    return { error: `You can add up to ${MAX_PHOTOS} photos.` };
  for (const f of files) {
    if (f.type !== "image/jpeg" || f.size > MAX_PHOTO_BYTES)
      return { error: "One of the photos could not be used. Try another." };
  }

  const db = adminDb();

  // 1. Save the stay (hidden until the owner is verified).
  const base = slugify(name) || "stay";
  let id: string | null = null;
  for (let i = 0; i < 5; i++) {
    const slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
    const { data, error } = await db
      .from("stays")
      .insert({
        slug,
        name,
        kind,
        place,
        phone,
        price_per_night: price,
        maps_link: mapsLink || null,
        lat,
        lng,
        published: false,
        host_confirmed_at: new Date().toISOString(),
      })
      .select("id")
      .single();
    if (!error && data) {
      id = data.id;
      break;
    }
    if (error && error.code !== "23505") {
      console.error("createStay failed:", error.code, error.message);
      return { error: GENERIC };
    }
  }
  if (!id) return { error: GENERIC };

  // 2. Upload the photos. If anything fails, undo everything.
  const paths: string[] = [];
  const urls: string[] = [];
  for (let n = 0; n < files.length; n++) {
    const path = `${id}/${n + 1}.jpg`;
    const { error } = await db.storage
      .from(BUCKET)
      .upload(path, files[n], { contentType: "image/jpeg", upsert: false });
    if (error) {
      console.error("photo upload failed:", error.message);
      if (paths.length) await db.storage.from(BUCKET).remove(paths);
      await db.from("stays").delete().eq("id", id);
      return { error: GENERIC };
    }
    paths.push(path);
    urls.push(db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
  }

  // 3. Remember where the photos are.
  if (urls.length) {
    const { error } = await db.from("stays").update({ photos: urls }).eq("id", id);
    if (error) {
      console.error("saving photo links failed:", error.message);
      await db.storage.from(BUCKET).remove(paths);
      await db.from("stays").delete().eq("id", id);
      return { error: GENERIC };
    }
  }

  redirect("/list/saved");
}