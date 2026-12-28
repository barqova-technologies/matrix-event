export type TierId = "mehfil" | "baithak" | "jalsa";

export type Tier = {
  id: TierId;
  name: string;
  faceValue: number;
  blurb: string;
  perks: string[];
  capacity: number | null;
  soldOut: boolean;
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
  ticketsHref: string;
  poster: string;
  posterAlt: string;
  tiers: Tier[];
};

export const TIERS: Record<TierId, Tier> = {
  mehfil: {
    id: "mehfil",
    name: "Mehfil",
    faceValue: 999,
    blurb: "The inner circle — cushioned floor seating at the artists' feet.",
    perks: [
      "Front-row floor seating",
      "Priority entry lane",
      "Seats held until 7:00 PM",
    ],
    capacity: 0,
    soldOut: true,
  },
  baithak: {
    id: "baithak",
    name: "Baithak",
    faceValue: 499,
    blurb: "Reserved chairs front-of-house, a clean line to the stage.",
    perks: [
      "Reserved seating near the stage",
      "Priority entry lane",
      "Limited seating",
    ],
    capacity: 500,
    soldOut: false,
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
    soldOut: false,
  },
};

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
      "Three seatings, one courtyard: Mehfil at the artists' feet, Baithak front-of-house, Jalsa out on the lawn. Mehfil has already gone.",
      "Holding a promo code? Redeem it here and your pass is on the house. No code, no problem — tickets are on sale separately. Either way, come early: the courtyard fills fast.",
    ],
    startsAt: "2027-01-02T16:00:00+05:30",
    endsAt: "2027-01-02T22:30:00+05:30",
    doorsNote: "4:00 PM onwards, till 10:30 PM",
    venue: "UP Darshan Park",
    venueAddress: "UP Darshan Park, Lucknow, Uttar Pradesh",
    city: "Lucknow",
    mapsHref:
      "https://www.google.com/maps/search/?api=1&query=UP+Darshan+Park+Lucknow",
    ticketsHref: "https://grabto.in/event/20",
    poster: "/events/shaam-e-ishq.jpg",
    posterAlt:
      "Shaam-e-Ishq Sufi Night poster — Mehfil-e-Haseen live at UP Darshan Park, Lucknow, 2 January 2027",
    tiers: [TIERS.mehfil, TIERS.baithak, TIERS.jalsa],
  },
];

export function hasEnded(event: MatrixEvent, now: Date = new Date()): boolean {
  return new Date(event.endsAt).getTime() < now.getTime();
}

export function upcomingEvents(now: Date = new Date()): MatrixEvent[] {
  return EVENTS.filter((event) => !hasEnded(event, now)).sort(
    (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
  );
}

export function pastEvents(now: Date = new Date()): MatrixEvent[] {
  return EVENTS.filter((event) => hasEnded(event, now)).sort(
    (a, b) => new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime(),
  );
}

const GATE_GRACE_MS = 8 * 60 * 60 * 1000;

export function gateEvent(now: Date = new Date()): MatrixEvent | null {
  const t = now.getTime();

  const live = EVENTS.filter((event) => {
    const start = new Date(event.startsAt).getTime();
    const end = new Date(event.endsAt).getTime();
    return t >= start - GATE_GRACE_MS && t <= end + GATE_GRACE_MS;
  }).sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());

  if (live.length > 0) return live[0];

  return upcomingEvents(now)[0] ?? pastEvents(now)[0] ?? null;
}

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

export function formatPrice(value: number): string {
  return `₹${value.toLocaleString("en-IN")}`;
}

export function priceRange(event: MatrixEvent): { low: number; high: number } {
  const values = event.tiers.map((tier) => tier.faceValue);
  return { low: Math.min(...values), high: Math.max(...values) };
}
