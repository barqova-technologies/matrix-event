"use client";

import { useActionState, useEffect, useId, useState, useTransition } from "react";
import { Check, Loader2, Minus, Plus } from "lucide-react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  applyPromo,
  submitBooking,
  type BookingState,
  type PromoState,
} from "@/app/events/[slug]/actions";
import type { MatrixEvent } from "@/lib/events";
import { cn } from "@/lib/utils";

const TicketModal = dynamic(() => import("./TicketModal"));

const INITIAL: BookingState = { status: "idle" };

const FIELD = "h-12 rounded-xl px-4 text-base md:text-sm";

export default function BookingForm({
  event,
  embedded = false,
  onSuccessChange,
  onTicketClosed,
}: {
  event: MatrixEvent;
  /** Drop the card chrome when the form is hosted inside a dialog. */
  embedded?: boolean;
  onSuccessChange?: (succeeded: boolean) => void;
  onTicketClosed?: () => void;
}) {
  const uid = useId();
  const [promo, setPromo] = useState<PromoState>({ status: "idle" });
  const [promoInput, setPromoInput] = useState("");
  const [checking, startChecking] = useTransition();
  const [state, formAction, pending] = useActionState(submitBooking, INITIAL);
  const [quantity, setQuantity] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);

  const unlocked = promo.status === "valid";
  const max = unlocked ? promo.maxTickets : 1;
  const errors = state.status === "error" ? state.errors : {};

  useEffect(() => {
    if (state.status === "success") setModalOpen(true);
  }, [state]);

  useEffect(() => {
    onSuccessChange?.(state.status === "success");
  }, [state.status, onSuccessChange]);

  useEffect(() => {
    if (quantity > max) setQuantity(max);
  }, [max, quantity]);

  function checkPromo() {
    startChecking(async () => {
      setPromo(await applyPromo(event.slug, promoInput));
    });
  }

  return (
    <>
      <Shell embedded={embedded}>
        {!embedded && (
          <>
            <p className="eyebrow">Redeem a code</p>
            <h3 className="mt-3 font-display text-2xl font-extrabold tracking-tight">
              Got a promo code?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Punch it in and we&rsquo;ll cover your entry. The code picks your
              seating and how many passes come with it.
            </p>
          </>
        )}

        <div className={embedded ? "" : "mt-6"}>
          <Label
            htmlFor={`${uid}-promo`}
            className="font-label text-[0.65rem] tracking-[0.24em] text-muted-foreground uppercase"
          >
            Promo code
          </Label>

          {unlocked ? (
            <div className="mt-2 flex flex-wrap items-center gap-3 rounded-xl border border-green-accent/35 bg-green-primary/[0.07] px-4 py-3">
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-green-accent/15 text-green-accent">
                <Check className="size-3.5" strokeWidth={2.5} aria-hidden />
              </span>
              <Badge variant="outline" className="font-label tracking-wider">
                {promo.code}
              </Badge>
              <span className="text-sm text-muted-foreground">
                {promo.tierName} · up to {promo.maxTickets}{" "}
                {promo.maxTickets === 1 ? "pass" : "passes"}
              </span>
              <Button
                type="button"
                variant="link"
                size="sm"
                onClick={() => {
                  setPromo({ status: "idle" });
                  setPromoInput("");
                }}
                className="ml-auto font-label text-xs tracking-wider uppercase"
              >
                Change
              </Button>
            </div>
          ) : (
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <Input
                id={`${uid}-promo`}
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    checkPromo();
                  }
                }}
                placeholder="Enter your code"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                aria-invalid={promo.status === "invalid"}
                aria-describedby={
                  promo.status === "invalid" ? `${uid}-promo-err` : undefined
                }
                className={cn(
                  FIELD,
                  "flex-1 font-label tracking-[0.18em] uppercase placeholder:tracking-normal",
                )}
              />
              <Button
                type="button"
                variant="brandOutline"
                size="pill"
                onClick={checkPromo}
                disabled={checking}
              >
                {checking && <Loader2 className="animate-spin" aria-hidden />}
                {checking ? "Checking" : "Apply"}
              </Button>
            </div>
          )}

          {promo.status === "invalid" && (
            <p id={`${uid}-promo-err`} className="mt-2 text-sm text-destructive">
              {promo.error}
            </p>
          )}
          {errors.promoCode && (
            <p className="mt-2 text-sm text-destructive">{errors.promoCode}</p>
          )}

          {/* The way out for anyone who arrived without a code. Drops away
              once one is applied, since there's nothing left to buy. */}
          {!unlocked && (
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              <span className="font-medium text-[var(--text)]">
                No promo code?
              </span>{" "}
              <a
                href={event.ticketsHref}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline font-medium text-green-accent"
              >
                Buy from here
              </a>
              .
            </p>
          )}
        </div>

        <div
          className={cn(
            "transition-opacity duration-300",
            unlocked ? "opacity-100" : "pointer-events-none opacity-40 select-none",
          )}
          aria-hidden={!unlocked}
        >
          <form action={formAction} className="mt-6 grid gap-5">
            <input type="hidden" name="eventSlug" value={event.slug} />
            <input
              type="hidden"
              name="promoCode"
              value={unlocked ? promo.code : ""}
            />
            <input type="hidden" name="quantity" value={quantity} />
            <div aria-hidden className="absolute left-[-9999px] size-0 overflow-hidden">
              <label htmlFor={`${uid}-website`}>Website</label>
              <input id={`${uid}-website`} name="website" tabIndex={-1} autoComplete="off" />
            </div>

            <div>
              <span className="font-label text-[0.65rem] tracking-[0.24em] text-muted-foreground uppercase">
                How many passes
              </span>
              <div className="mt-2 flex items-center gap-4">
                <div className="inline-flex items-center rounded-full border border-border bg-[var(--raised)]">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Fewer passes"
                    disabled={!unlocked || quantity <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="size-11 rounded-full"
                  >
                    <Minus aria-hidden />
                  </Button>
                  <span
                    aria-live="polite"
                    className="min-w-[3ch] text-center font-label text-lg font-semibold tabular-nums"
                  >
                    {quantity}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="More passes"
                    disabled={!unlocked || quantity >= max}
                    onClick={() => setQuantity((q) => Math.min(max, q + 1))}
                    className="size-11 rounded-full"
                  >
                    <Plus aria-hidden />
                  </Button>
                </div>

              </div>
              {errors.quantity && (
                <p className="mt-2 text-sm text-destructive">{errors.quantity}</p>
              )}
            </div>

            <Field
              id={`${uid}-name`}
              name="fullName"
              label="Full name"
              placeholder="Your name"
              autoComplete="name"
              required
              error={errors.fullName}
              disabled={!unlocked}
            />
            <Field
              id={`${uid}-mobile`}
              name="mobile"
              label="Mobile number"
              type="tel"
              inputMode="numeric"
              placeholder="98765 43210"
              autoComplete="tel"
              required
              error={errors.mobile}
              disabled={!unlocked}
            />
            <Field
              id={`${uid}-email`}
              name="email"
              label="Email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
              error={errors.email}
              disabled={!unlocked}
            />
            <Field
              id={`${uid}-org`}
              name="organisation"
              label="Company / Institution"
              placeholder="Optional"
              autoComplete="organization"
              error={errors.organisation}
              disabled={!unlocked}
            />

            {errors.form && (
              <Alert variant="destructive" className="rounded-xl">
                <AlertDescription>{errors.form}</AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              variant="brand"
              size="pill-block"
              disabled={!unlocked || pending}
            >
              <span className="sheen" aria-hidden />
              {pending && <Loader2 className="animate-spin" aria-hidden />}
              {pending ? "Confirming" : "Confirm my pass"}
            </Button>

            <p className="text-center text-xs leading-relaxed text-muted-foreground">
              Your ticket lands in your inbox. Nothing to pay &mdash; the code
              has that covered.
            </p>
          </form>
        </div>

      </Shell>

      {state.status === "success" && (
        <TicketModal
          open={modalOpen}
          ticket={state.ticket}
          event={event}
          alreadyBooked={state.alreadyBooked}
          emailSent={state.emailSent}
          onClose={() => {
            setModalOpen(false);
            onTicketClosed?.();
          }}
        />
      )}
    </>
  );
}

function Shell({
  embedded,
  children,
}: {
  embedded: boolean;
  children: React.ReactNode;
}) {
  if (embedded) return <div>{children}</div>;
  return (
    <Card id="book" className="gap-0 rounded-3xl p-6 sm:p-8">
      {children}
    </Card>
  );
}

function Field({
  id,
  name,
  label,
  error,
  disabled,
  required = false,
  className,
  ...rest
}: {
  id: string;
  name: string;
  label: string;
  error?: string;
  disabled: boolean;
  required?: boolean;
} & React.ComponentProps<"input">) {
  return (
    <div>
      <Label
        htmlFor={id}
        className="font-label text-[0.65rem] tracking-[0.24em] text-muted-foreground uppercase"
      >
        {label}
        {!required && (
          <span className="tracking-normal normal-case"> — optional</span>
        )}
      </Label>
      <Input
        id={id}
        name={name}
        required={required}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-err` : undefined}
        className={cn(FIELD, "mt-2", className)}
        {...rest}
      />
      {error && (
        <p id={`${id}-err`} className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
