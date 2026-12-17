// What we know about one small stay.
export type Stay = {
  slug: string;            // the page address, e.g. "lakshmi-stay"
  name: string;
  kind: "hotel" | "guesthouse" | "homestay" | "pg";
  place: string;           // e.g. "Gokarna, Karnataka"
  phone: string;
  mapsLink: string;        // the Google Maps link
  pricePerNight: number;   // in rupees
  photos: string[];
  verified: "unverified" | "phone" | "location";
};

export const sampleStay: Stay = {
  slug: "lakshmi-stay",
  name: "Lakshmi Beach Stay",
  kind: "guesthouse",
  place: "Gokarna, Karnataka",
  phone: "+91 90000 00000",
  mapsLink: "https://maps.google.com/",
  pricePerNight: 1200,
  photos: [],
  verified: "unverified",
};