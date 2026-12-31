import { publicDb } from "./supabase";
import type { Stay } from "./stay";

export async function getPublishedStay(slug: string): Promise<Stay | null> {
  const { data, error } = await publicDb()
    .from("stays")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  return {
    slug: data.slug,
    name: data.name,
    kind: data.kind,
    place: data.place,
    phone: data.phone,
    mapsLink: data.maps_link ?? "",
    pricePerNight: data.price_per_night,
    photos: data.photos ?? [],
    verified: data.verified,
  };
}