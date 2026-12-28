"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CameraOff,
  CheckCircle2,
  Loader2,
  QrCode,
  TriangleAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  admitGuests,
  lookupTicket,
  refreshStats,
  type GateTicket,
} from "@/app/gate/actions";
import type { GateStats } from "@/lib/booking";
import { cn } from "@/lib/utils";

type Phase = "idle" | "starting" | "scanning" | "working" | "result";

type Outcome =
  | { kind: "found"; ticket: GateTicket }
  | { kind: "admitted"; ticket: GateTicket; admitted: number }
  | { kind: "error"; message: string; ticket?: GateTicket };

const SCAN_INTERVAL_MS = 120;
const MAX_SCAN_WIDTH = 480;

export default function Scanner({
  eventSlug,
  initialStats,
}: {
  eventSlug: string;
  initialStats: GateStats | null;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastScanRef = useRef(0);
  const busyRef = useRef(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const [phase, setPhase] = useState<Phase>("idle");
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manual, setManual] = useState("");
  const [admitCount, setAdmitCount] = useState(1);
  const [stats, setStats] = useState<GateStats | null>(initialStats);

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  useEffect(() => stopCamera, [stopCamera]);

  // A scan lands the verdict and its action button on screen on its own —
  // nobody at the gate should have to scroll to mark a guest attended.
  useEffect(() => {
    if (!outcome) return;
    resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [outcome]);

  function feedback(good: boolean) {
    navigator.vibrate?.(good ? [40] : [60, 50, 60]);
    try {
      const Ctx =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = good ? 880 : 220;
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
      osc.onended = () => void ctx.close();
    } catch {
    }
  }

  const handleCode = useCallback(
    async (raw: string) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setPhase("working");

      const result = await lookupTicket(raw);

      if (result.ok) {
        feedback(true);
        setAdmitCount(Math.max(1, result.ticket.remaining));
        setOutcome({ kind: "found", ticket: result.ticket });
      } else {
        feedback(false);
        setOutcome({ kind: "error", message: result.error });
      }

      setPhase("result");
      stopCamera();
      busyRef.current = false;
    },
    [stopCamera],
  );

  const scanLoop = useCallback(async () => {
    const video = videoRef.current;
    if (!video || !streamRef.current) return;

    const now = performance.now();
    if (now - lastScanRef.current >= SCAN_INTERVAL_MS && video.readyState >= 2) {
      lastScanRef.current = now;

      const canvas = (canvasRef.current ??= document.createElement("canvas"));
      const scale = Math.min(1, MAX_SCAN_WIDTH / (video.videoWidth || MAX_SCAN_WIDTH));
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);

      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (ctx && canvas.width > 0 && canvas.height > 0) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const { default: jsQR } = await import("jsqr");
        const found = jsQR(image.data, image.width, image.height, {
          inversionAttempts: "dontInvert",
        });
        if (found?.data) {
          void handleCode(found.data);
          return;
        }
      }
    }

    rafRef.current = requestAnimationFrame(() => void scanLoop());
  }, [handleCode]);

  async function startCamera() {
    setCameraError(null);
    setOutcome(null);
    setPhase("starting");

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        "This browser can't open the camera. Use the code box below instead.",
      );
      setPhase("idle");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;

      const video = videoRef.current!;
      video.srcObject = stream;
      await video.play();

      setPhase("scanning");
      lastScanRef.current = 0;
      rafRef.current = requestAnimationFrame(() => void scanLoop());
    } catch (error) {
      setCameraError(
        (error as Error).name === "NotAllowedError"
          ? "Camera permission was denied. Allow it in your browser settings, or type the code below."
          : "Could not start the camera. Type the code below instead.",
      );
      setPhase("idle");
    }
  }

  async function confirmAdmit(ticket: GateTicket) {
    setPhase("working");
    const result = await admitGuests(ticket.code, admitCount);

    if (result.ok) {
      feedback(true);
      setStats(result.stats);
      setOutcome({ kind: "admitted", ticket: result.ticket, admitted: result.admitted });
    } else {
      feedback(false);
      setOutcome({ kind: "error", message: result.error, ticket: result.ticket });
    }
    setPhase("result");
  }

  function reset() {
    setOutcome(null);
    setManual("");
    setPhase("idle");
    void refreshStats(eventSlug).then((fresh) => {
      if (fresh) setStats(fresh);
    });
  }

  const live = phase === "scanning" || phase === "starting";

  return (
    <div className="grid gap-6">
      {stats && (
        <Card className="grid grid-cols-3 gap-3 rounded-2xl p-4 text-center">
          <Stat label="Bookings" value={stats.bookings} />
          <Stat label="Passes" value={stats.ticketsIssued} />
          <Stat label="Admitted" value={stats.admitted} accent />
        </Card>
      )}

      {outcome && (
        <div ref={resultRef} className="grid gap-6 scroll-mt-4">
        {outcome.kind === "error" && (
          <Alert variant="destructive" className="rounded-2xl p-5">
            <TriangleAlert aria-hidden />
            <AlertTitle className="font-display text-lg font-bold">
              Do not admit
            </AlertTitle>
            <AlertDescription className="mt-1 block">
              {outcome.message}
              {outcome.ticket && <TicketFacts ticket={outcome.ticket} />}
              <Button
                variant="brandOutline"
                size="pill-block"
                onClick={reset}
                className="mt-5"
              >
                Scan next
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {outcome.kind === "admitted" && (
          <Card className="gap-0 rounded-2xl border-green-accent/45 bg-green-primary/[0.08] p-5">
            <p className="flex items-center gap-2 font-display text-lg font-bold text-green-accent">
              <CheckCircle2 className="size-5" aria-hidden />
              Admitted {outcome.admitted}{" "}
              {outcome.admitted === 1 ? "guest" : "guests"}
            </p>
            <TicketFacts ticket={outcome.ticket} />
            {outcome.ticket.remaining > 0 && (
              <p className="mt-3 text-sm text-brass">
                {outcome.ticket.remaining} still to come on this ticket.
              </p>
            )}
            <Button variant="brand" size="pill-block" onClick={reset} className="mt-5">
              <span className="sheen" aria-hidden />
              Scan next
            </Button>
          </Card>
        )}

        {outcome.kind === "found" && (
          <Card className="gap-0 rounded-2xl p-5">
            <p className="eyebrow">Valid ticket</p>
            <TicketFacts ticket={outcome.ticket} />

            {outcome.ticket.remaining === 0 ? (
              <Alert className="mt-4 rounded-xl border-brass/40 bg-brass/[0.08]">
                <TriangleAlert aria-hidden />
                <AlertDescription>
                  Every pass on this ticket is already admitted.
                </AlertDescription>
              </Alert>
            ) : (
              <>
                <Separator className="my-5" />
                <Label
                  htmlFor="gate-admit-count"
                  className="font-label text-[0.62rem] tracking-[0.26em] text-muted-foreground uppercase"
                >
                  Admitting now
                </Label>
                <div className="mt-2 flex items-center gap-3">
                  <Input
                    id="gate-admit-count"
                    type="number"
                    min={1}
                    max={outcome.ticket.remaining}
                    value={admitCount}
                    onChange={(e) =>
                      setAdmitCount(
                        Math.min(
                          outcome.ticket.remaining,
                          Math.max(1, Number(e.target.value) || 1),
                        ),
                      )
                    }
                    className="h-12 w-20 rounded-xl text-center font-label text-lg tabular-nums"
                  />
                  <span className="text-sm text-muted-foreground">
                    of {outcome.ticket.remaining} remaining
                  </span>
                </div>
              </>
            )}

            <div className="mt-5 grid gap-2.5">
              {outcome.ticket.remaining > 0 && (
                <Button
                  autoFocus
                  variant="brand"
                  size="pill-block"
                  onClick={() => void confirmAdmit(outcome.ticket)}
                  disabled={phase === "working"}
                >
                  <span className="sheen" aria-hidden />
                  {phase === "working" && <Loader2 className="animate-spin" aria-hidden />}
                  {phase === "working" ? "Marking" : "Mark attended"}
                </Button>
              )}
              <Button variant="ghost" size="pill-block" onClick={reset}>
                Cancel
              </Button>
            </div>
          </Card>
        )}
        </div>
      )}

      <Card className="gap-0 overflow-hidden rounded-3xl p-0">
        <div className="relative aspect-square w-full bg-[#06100C]">
          <video
            ref={videoRef}
            playsInline
            muted
            className={cn(
              "size-full object-cover transition-opacity",
              live ? "opacity-100" : "opacity-0",
            )}
          />

          {live && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <div className="relative h-[62%] w-[62%] rounded-2xl border-2 border-brass/70">
                <span
                  className="absolute inset-x-2 h-0.5 animate-scan rounded bg-green-light/80"
                  aria-hidden
                />
              </div>
            </div>
          )}

          {!live && (
            <div className="absolute inset-0 grid place-items-center p-6 text-center">
              <div className="text-sand/70">
                {phase === "working" ? (
                  <Loader2 className="mx-auto size-10 animate-spin text-brass" aria-hidden />
                ) : (
                  <QrCode className="mx-auto size-10 text-brass" aria-hidden />
                )}
                <p className="mt-4 text-sm">
                  {phase === "working" ? "Checking…" : "Camera is off"}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="p-4">
          {phase === "scanning" ? (
            <Button
              variant="brandOutline"
              size="pill-block"
              onClick={() => {
                stopCamera();
                setPhase("idle");
              }}
            >
              <CameraOff aria-hidden />
              Stop camera
            </Button>
          ) : (
            <Button
              variant="brand"
              size="pill-block"
              onClick={() => void startCamera()}
              disabled={phase === "starting" || phase === "working"}
            >
              <span className="sheen" aria-hidden />
              {phase === "starting" ? (
                <Loader2 className="animate-spin" aria-hidden />
              ) : (
                <QrCode aria-hidden />
              )}
              {phase === "starting" ? "Opening camera" : "Scan a ticket"}
            </Button>
          )}

          {cameraError && (
            <Alert variant="destructive" className="mt-3 rounded-xl">
              <TriangleAlert aria-hidden />
              <AlertDescription>{cameraError}</AlertDescription>
            </Alert>
          )}
        </div>
      </Card>

      <Card className="gap-0 rounded-2xl p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (manual.trim()) void handleCode(manual);
          }}
        >
          <Label
            htmlFor="gate-manual"
            className="font-label text-[0.62rem] tracking-[0.26em] text-muted-foreground uppercase"
          >
            Or type the code
          </Label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <Input
              id="gate-manual"
              value={manual}
              onChange={(e) => setManual(e.target.value.toUpperCase())}
              placeholder="SEI-ABC123"
              autoCapitalize="characters"
              autoComplete="off"
              spellCheck={false}
              className="h-12 flex-1 rounded-xl px-4 font-label text-base tracking-[0.18em] uppercase md:text-sm"
            />
            <Button
              type="submit"
              variant="brandOutline"
              size="pill"
              disabled={phase === "working" || !manual.trim()}
            >
              Look up
            </Button>
          </div>
        </form>
      </Card>

    </div>
  );
}

function Stat({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: number;
  accent?: boolean;
}) {
  return (
    <div>
      <p
        className={cn(
          "font-display text-2xl font-extrabold tabular-nums",
          accent && "text-green-accent",
        )}
      >
        {value}
      </p>
      <p className="mt-0.5 font-label text-[0.58rem] tracking-[0.22em] text-muted-foreground uppercase">
        {label}
      </p>
    </div>
  );
}

function TicketFacts({ ticket }: { ticket: GateTicket }) {
  return (
    <dl className="mt-3 grid gap-2 text-sm">
      <Row label="Name" value={ticket.fullName} />
      <Row label="Code" value={ticket.code} mono />
      <div className="flex items-baseline justify-between gap-4">
        <dt className="font-label text-[0.6rem] tracking-[0.22em] text-muted-foreground uppercase">
          Pass
        </dt>
        <dd className="flex items-center gap-2">
          <Badge variant="default" className="font-label tracking-wider uppercase">
            {ticket.tierName}
          </Badge>
          <span>&times; {ticket.quantity}</span>
        </dd>
      </div>
      <Row
        label="Status"
        value={`${ticket.checkedInCount} of ${ticket.quantity} admitted`}
      />
      <Row label="Mobile" value={ticket.mobile} />
      {ticket.organisation && <Row label="From" value={ticket.organisation} />}
    </dl>
  );
}

function Row({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="font-label text-[0.6rem] tracking-[0.22em] text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className={cn("text-right", mono && "font-label tracking-wider")}>
        {value}
      </dd>
    </div>
  );
}
