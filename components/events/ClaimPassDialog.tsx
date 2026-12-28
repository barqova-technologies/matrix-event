"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { MatrixEvent } from "@/lib/events";
import { cn } from "@/lib/utils";

const BookingForm = dynamic(() => import("./BookingForm"));

/**
 * The hero call to action. Opens the booking form in place so nobody has to
 * scroll to the form card further down the page.
 */
export default function ClaimPassDialog({ event }: { event: MatrixEvent }) {
  const [open, setOpen] = useState(false);
  const [succeeded, setSucceeded] = useState(false);

  const close = useCallback(() => {
    setOpen(false);
    setSucceeded(false);
  }, []);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => (next ? setOpen(true) : close())}
    >
      <DialogTrigger asChild>
        <Button variant="brand" size="pill-lg">
          <span className="sheen" aria-hidden />
          <Ticket aria-hidden />
          Grab your pass
        </Button>
      </DialogTrigger>

      <DialogContent
        // While the ticket is showing, step out of the way of the ticket
        // dialog stacked on top of this one.
        className={cn(
          "max-h-[92dvh] gap-0 overflow-y-auto rounded-3xl border-border bg-card p-5 sm:max-w-md sm:p-6",
          succeeded && "pointer-events-none opacity-0",
        )}
        showCloseButton={!succeeded}
      >
        <DialogHeader>
          <DialogTitle className="font-display text-2xl font-extrabold tracking-tight">
            Got a promo code?
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">
            Punch it in and we&rsquo;ll cover your entry. The code picks your
            seating and how many passes come with it.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-5">
          <BookingForm
            event={event}
            embedded
            onSuccessChange={setSucceeded}
            onTicketClosed={close}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
