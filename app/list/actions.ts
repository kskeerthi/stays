"use server";

import { redirect } from "next/navigation";
import { adminDb } from "../../lib/supabase";

const KINDS = ["hotel", "guesthouse", "homestay", "pg"];

export type FormState = { error: string };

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

  const base = slugify(name) || "stay";
  for (let i = 0; i < 5; i++) {
    const slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
    const { error } = await adminDb()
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
        published: false, // stays hidden until the owner is verified
        host_confirmed_at: new Date().toISOString(),
      });
    if (!error) redirect("/list/saved");
    if (error.code !== "23505") {
      console.error("createStay failed:", error.code, error.message);
      return { error: "Sorry, we couldn't save your stay. Please try again." };
    }
  }
  return { error: "Sorry, we couldn't save your stay. Please try again." };
}