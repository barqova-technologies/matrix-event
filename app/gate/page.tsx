import type { Metadata } from "next";
import { gateStats, type GateStats } from "@/lib/booking";
import { gateEvent } from "@/lib/events";
import { isGateConfigured, isGateUnlocked } from "@/lib/gate";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LockKeyhole } from "lucide-react";
import Ambience from "@/components/Ambience";
import GateLogin from "@/components/gate/GateLogin";
import Scanner from "@/components/gate/Scanner";
import { lockAction } from "./actions";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gate check-in",
  robots: { index: false, follow: false, nocache: true },
};

export default async function GatePage() {
  const event = gateEvent();
  if (!event) {
    return (
      <main className="grain relative min-h-screen overflow-hidden px-4 py-10 sm:px-6">
        <Ambience tone="warm" />
        <div className="relative z-[2] mx-auto max-w-md">
          <Card className="gap-0 rounded-2xl p-6 text-sm text-muted-foreground">
            <p className="font-display text-base font-bold text-[var(--text)]">
              No event to scan
            </p>
            <p className="mt-2">Add an event before opening the gate.</p>
          </Card>
        </div>
      </main>
    );
  }

  const configured = isGateConfigured();
  const unlocked = configured && (await isGateUnlocked());

  let stats: GateStats | null = null;
  if (unlocked) {
    try {
      stats = await gateStats(event.slug);
    } catch (error) {
      console.error("gateStats failed", error);
    }
  }

  return (
    <main className="grain relative min-h-screen overflow-hidden px-4 py-10 sm:px-6">
      <Ambience tone="warm" />

      <div className="relative z-[2] mx-auto max-w-md">
        <header className="mb-7 text-center">
          <p className="font-label text-[0.6rem] uppercase tracking-[0.34em] text-brass">
            {event.presenter}
          </p>
          <h1 className="mt-2 font-display text-xl font-extrabold tracking-tight">
            {event.title} · Gate
          </h1>
        </header>

        {!configured ? (
          <Card className="gap-0 rounded-2xl p-6 text-sm leading-relaxed text-muted-foreground">
            <p className="font-display text-base font-bold text-[var(--text)]">
              Scanner not configured
            </p>
            <p className="mt-2">
              Set a <code className="font-label text-brass">GATE_PASSCODE</code>{" "}
              environment variable and redeploy to turn on gate check-in.
            </p>
          </Card>
        ) : !unlocked ? (
          <GateLogin />
        ) : (
          <>
            <Scanner eventSlug={event.slug} initialStats={stats} />

            <form action={lockAction} className="mt-8">
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                className="mx-auto flex font-label text-xs tracking-wider uppercase"
              >
                <LockKeyhole aria-hidden />
                Lock scanner
              </Button>
            </form>
          </>
        )}
      </div>
    </main>
  );
}
