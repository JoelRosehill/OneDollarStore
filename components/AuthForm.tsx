"use client";

import { useActionState } from "react";
import Link from "next/link";
import { SubmitButton } from "./SubmitButton";
import {
  loginAction,
  registerAction,
  type AuthState,
} from "@/app/actions/auth";

const initial: AuthState = {};

export function AuthForm({
  mode,
  next,
}: {
  mode: "login" | "register";
  next?: string;
}) {
  const action = mode === "login" ? loginAction : registerAction;
  const [state, formAction] = useActionState(action, initial);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {next && <input type="hidden" name="next" value={next} />}

      {mode === "register" && (
        <div>
          <label htmlFor="displayName" className="field-label">
            Your name
          </label>
          <input
            id="displayName"
            name="displayName"
            type="text"
            autoComplete="name"
            required
            className="field-input"
            placeholder="Dana Marlowe"
          />
        </div>
      )}

      <div>
        <label htmlFor="email" className="field-label">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="field-input"
          placeholder="you@example.com"
        />
      </div>

      <div>
        <label htmlFor="password" className="field-label">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          required
          className="field-input"
          placeholder={mode === "register" ? "At least 8 characters" : "Your password"}
        />
        {mode === "register" && (
          <p className="mt-1 text-xs text-chalk-dim">Use at least 8 characters.</p>
        )}
      </div>

      {state.error && (
        <p className="field-error" role="alert">
          {state.error}
        </p>
      )}

      <SubmitButton
        pendingText={mode === "login" ? "Signing in..." : "Creating account..."}
        className="sign-btn mt-1 w-full"
      >
        {mode === "login" ? "Sign in" : "Create account"}
      </SubmitButton>

      <p className="text-center text-sm text-chalk-dim">
        {mode === "login" ? (
          <>
            New here?{" "}
            <Link href="/register" className="font-semibold text-vermilion-400">
              Join the store
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-vermilion-400">
              Sign in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
