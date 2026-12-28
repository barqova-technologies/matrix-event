import Image from "next/image";
import type { MatrixEvent } from "@/lib/events";
import { formatEventDateShort, formatEventTime } from "@/lib/events";
import type { TicketView } from "@/lib/ticket-view";

export default function TicketStub({
  ticket,
  event,
  compact = false,
}: {
  ticket: TicketView;
  event: MatrixEvent;
  compact?: boolean;
}) {
  const passes = `${ticket.quantity} ${ticket.quantity === 1 ? "pass" : "passes"}`;
  const admitted = ticket.checkedInCount;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-brass/25 bg-[#20070E] text-sand shadow-lift">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(ellipse 80% 55% at 50% 0%, rgba(200,162,74,0.20), transparent 70%)",
        }}
      />

      <div className="relative px-6 pt-6 text-center sm:px-8">
        <p className="font-label text-[0.6rem] uppercase tracking-[0.42em] text-brass">
          {event.presenter}
        </p>
        <h3
          className={`mt-3 font-display font-extrabold leading-tight text-brass-soft ${
            compact ? "text-2xl" : "text-[clamp(1.6rem,5vw,2.25rem)]"
          }`}
        >
          {event.title}
        </h3>
        <p className="mt-1 font-body text-sm italic text-brass/90">{event.subtitle}</p>
      </div>

      <div className="relative mt-6 px-6 sm:px-8">
        <div className="mx-auto w-fit rounded-xl bg-white p-3 shadow-brass">
          <Image
            src={ticket.qrSrc}
            alt={`Entry QR code for ticket ${ticket.code}`}
            width={compact ? 180 : 212}
            height={compact ? 180 : 212}
            unoptimized
            priority
            className="block h-auto w-[180px] sm:w-[212px]"
          />
        </div>
        <p className="mt-4 text-center font-label text-2xl font-semibold tracking-[0.22em] text-sand">
          {ticket.code}
        </p>
        <p className="mt-1 text-center font-label text-[0.6rem] uppercase tracking-[0.3em] text-brass/70">
          Ticket code
        </p>
      </div>

      <div className="relative mt-6 flex items-center" aria-hidden>
        <span className="h-5 w-5 -translate-x-1/2 rounded-full bg-[var(--bg)]" />
        <span className="h-px flex-1 border-t border-dashed border-brass/30" />
        <span className="h-5 w-5 translate-x-1/2 rounded-full bg-[var(--bg)]" />
      </div>

      <dl className="relative grid grid-cols-2 gap-x-4 gap-y-4 px-6 pb-7 pt-5 sm:px-8">
        <Field label="Pass" value={`${ticket.tierName} · ${passes}`} />
        <Field label="Guest" value={ticket.fullName} />
        <Field label="Date" value={formatEventDateShort(event.startsAt)} />
        <Field
          label="Time"
          value={`${formatEventTime(event.startsAt)} – ${formatEventTime(event.endsAt)}`}
        />
        <Field label="Venue" value={`${event.venue}, ${event.city}`} wide />
        {admitted > 0 && (
          <Field
            label="Admitted"
            value={`${admitted} of ${ticket.quantity} at the gate`}
            wide
          />
        )}
      </dl>
    </div>
  );
}

function Field({
  label,
  value,
  wide = false,
}: {
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "col-span-2" : ""}>
      <dt className="font-label text-[0.6rem] uppercase tracking-[0.28em] text-brass/70">
        {label}
      </dt>
      <dd className="mt-1 text-sm leading-snug text-sand">{value}</dd>
    </div>
  );
}
