"use client";

import Link from "next/link";
import { CalendarPlus, Check, TicketIcon } from "lucide-react";
import TicketStub from "./TicketStub";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { MatrixEvent } from "@/lib/events";
import type { TicketView } from "@/lib/ticket-view";
import { googleCalendarUrl } from "@/lib/calendar";

export default function TicketModal({
  open,
  ticket,
  event,
  alreadyBooked,
  emailSent,
  onClose,
}: {
  open: boolean;
  ticket: TicketView | null;
  event: MatrixEvent;
  alreadyBooked: boolean;
  emailSent: boolean;
  onClose: () => void;
}) {
  if (!ticket) return null;

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-h-[92dvh] gap-0 overflow-y-auto rounded-3xl border-border bg-card p-5 sm:max-w-md sm:p-6">
        <DialogHeader className="items-center text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-green-primary/15 text-green-accent ring-1 ring-green-accent/30">
            <Check className="size-5.5" strokeWidth={2.5} aria-hidden />
          </span>

          <DialogTitle className="mt-4 font-display text-2xl font-extrabold tracking-tight">
            {alreadyBooked ? "You're already on the list" : "You're in."}
          </DialogTitle>

          <DialogDescription className="mx-auto max-w-xs text-sm leading-relaxed">
            {alreadyBooked
              ? "This number already has a pass for this tier — here it is again."
              : emailSent
                ? `A copy is on its way to ${ticket.email}.`
                : "Screenshot this ticket — keep it handy for the gate."}
          </DialogDescription>
        </DialogHeader>

        <div className="mt-6">
          <TicketStub ticket={ticket} event={event} compact />
        </div>

        <div className="mt-5 grid gap-2.5">
          <Button asChild variant="brand" size="pill-block">
            <Link href={ticket.ticketHref}>
              <span className="sheen" aria-hidden />
              <TicketIcon aria-hidden />
              Open full ticket
            </Link>
          </Button>

          <Button asChild variant="brandOutline" size="pill-block">
            <a
              href={googleCalendarUrl(event, ticket.code)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <CalendarPlus aria-hidden />
              Add to calendar
            </a>
          </Button>
        </div>

        <p className="mt-4 text-center text-xs leading-relaxed text-muted-foreground">
          Entry is complimentary and non-transferable. One scan admits all{" "}
          {ticket.quantity} {ticket.quantity === 1 ? "guest" : "guests"}.
        </p>
      </DialogContent>
    </Dialog>
  );
}
