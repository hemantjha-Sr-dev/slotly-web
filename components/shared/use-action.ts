"use client";

import { useState, useTransition } from "react";

/** Runs a server action with a pending flag and a readable error. */
export function useAction() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const run = (action: () => Promise<void>) => {
    setError("");
    startTransition(async () => {
      try {
        await action();
      } catch {
        setError("Something went wrong. Please try again.");
      }
    });
  };
  return { pending, error, setError, run };
}
