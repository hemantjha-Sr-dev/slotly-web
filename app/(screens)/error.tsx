"use client";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";

export default function ScreenError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <EmptyState title="This screen couldn't load" hint="Check the database connection and that it has been seeded.">
      <Button onClick={() => retry()}>Try again</Button>
    </EmptyState>
  );
}
