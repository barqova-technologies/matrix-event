export type TierId = "baithak" | "jalsa";

export type Tier = {
  id: TierId;
  name: string;
  faceValue: number;
  blurb: string;
  perks: string[];
  capacity: number | null;
};

export type MatrixEvent = {
  slug: string;
  title: string;
  subtitle: string;
  tagline: string;
  presenter: string;
  presenterTagline: string;
  artist: string;
  artistNote: string;
  about: string[];
  startsAt: string;
  endsAt: string;
  doorsNote: string;
  venue: string;
  venueAddress: string;
  city: string;
  mapsHref: string;
  poster: string;
  posterAlt: string;
  tiers: Tier[];
  status: "upcoming" | "past";
};

export const TIERS: Record<TierId, Tier> = {
  baithak: {
    id: "baithak",
    name: "Baithak",
    faceValue: 499,
    blurb: "Front-of-house seating, closest to the mehfil.",
    perks: [
      "Reserved seating near the stage",
      "Priority entry lane",
      "Limited to 500 seats",
    ],
    capacity: 500,
  },
  jalsa: {
    id: "jalsa",
    name: "Jalsa",
    faceValue: 249,
    blurb: "Open lawn access for the full evening.",
    perks: [
      "Open lawn access",
      "Full access to food & bazaar stalls",
      "Entry through the general lane",
    ],
    capacity: null,
  },
};

export type PromoCode = {
  code: string;
  tier: TierId;
  maxTickets: number;
};

export const PROMO_CODES: PromoCode[] = [
  { code: "ISHQJALSA50", tier: "jalsa", maxTickets: 5 },
  { code: "ISHQJALSA100", tier: "jalsa", maxTickets: 10 },
  { code: "ISHQJALSA200", tier: "jalsa", maxTickets: 20 },
  { code: "ISHQJALSA", tier: "jalsa", maxTickets: 50 },
  { code: "ISHQBAITHAK50", tier: "baithak", maxTickets: 5 },
  { code: "ISHQBAITHAK100", tier: "baithak", maxTickets: 10 },
  { code: "ISHQBAITHAK200", tier: "baithak", maxTickets: 20 },
  { code: "ISHQBAITHAK500", tier: "baithak", maxTickets: 50 },
];

export function normalisePromo(input: string): string {
  return input.trim().toUpperCase().replace(/\s+/g, "");
}

export function findPromo(input: string): PromoCode | null {
  const code = normalisePromo(input);
  return PROMO_CODES.find((p) => p.code === code) ?? null;
}

export const EVENTS: MatrixEvent[] = [
  {
    slug: "shaam-e-ishq",
    title: "Shaam-e-Ishq",
    subtitle: "Sufi Night",
    tagline: "A soulful evening of Qawwali, Music & Mehfil",
    presenter: "KryptonX",
    presenterTagline: "Music · Entertainment · Culture · Experiences",
    artist: "Mehfil-e-Haseen",
    artistNote: "Live Performance",
    about: [
      "An evening built the way a mehfil should be — lanterns low, the courtyard full, and a qawwali that keeps climbing long after the sun has gone down.",
      "Mehfil-e-Haseen take the stage live, carrying the night through Sufi standards, ghazal, and the kind of improvisation that only happens when the room is listening.",
      "Entry is complimentary and by promo code only. Claim your pass below, bring the code at the gate, and come early — the courtyard fills fast.",
    ],
    startsAt: "2027-01-02T16:00:00+05:30",
    endsAt: "2027-01-02T22:30:00+05:30",
    doorsNote: "4:00 PM onwards, till 10:30 PM",
    venue: "UP Darshan Park",
    venueAddress: "UP Darshan Park, Lucknow, Uttar Pradesh",
    city: "Lucknow",
    mapsHref:
      "https://www.google.com/maps/search/?api=1&query=UP+Darshan+Park+Lucknow",
    poster: "/events/shaam-e-ishq.jpg",
    posterAlt:
      "Shaam-e-Ishq Sufi Night poster — Mehfil-e-Haseen live at UP Darshan Park, Lucknow, 2 January 2027",
    tiers: [TIERS.baithak, TIERS.jalsa],
    status: "upcoming",
  },
];

export function getEvent(slug: string): MatrixEvent | null {
  return EVENTS.find((e) => e.slug === slug.toLowerCase()) ?? null;
}

const IST = "Asia/Kolkata";

export function formatEventDate(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: IST,
  }).format(new Date(iso));
}

export function formatEventDateShort(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: IST,
  }).format(new Date(iso));
}

export function formatEventTime(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: IST,
  }).format(new Date(iso));
}
