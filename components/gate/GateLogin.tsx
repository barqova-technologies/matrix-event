"use client";

import { useActionState } from "react";
import { Loader2, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { unlockAction, type UnlockState } from "@/app/gate/actions";

const INITIAL: UnlockState = {};

export default function GateLogin() {
  const [state, formAction, pending] = useActionState(unlockAction, INITIAL);

  return (
    <Card className="gap-0 rounded-3xl p-6 sm:p-8">
      <form action={formAction}>
        <p className="eyebrow">Staff only</p>
        <h1 className="mt-3 flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight">
          <LockKeyhole className="size-5 text-brass" aria-hidden />
          Gate check-in
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Enter the passcode you were given for tonight.
        </p>

        <Label
          htmlFor="gate-passcode"
          className="mt-6 font-label text-[0.62rem] tracking-[0.26em] text-muted-foreground uppercase"
        >
          Passcode
        </Label>
        <Input
          id="gate-passcode"
          name="passcode"
          type="password"
          required
          autoComplete="current-password"
          aria-invalid={Boolean(state.error)}
          aria-describedby={state.error ? "gate-passcode-err" : undefined}
          className="mt-2 h-12 rounded-xl px-4 text-base md:text-sm"
        />

        {state.error && (
          <p id="gate-passcode-err" className="mt-2 text-sm text-destructive">
            {state.error}
          </p>
        )}

        <Button
          type="submit"
          variant="brand"
          size="pill-block"
          disabled={pending}
          className="mt-6"
        >
          <span className="sheen" aria-hidden />
          {pending && <Loader2 className="animate-spin" aria-hidden />}
          {pending ? "Unlocking" : "Unlock scanner"}
        </Button>
      </form>
    </Card>
  );
}
