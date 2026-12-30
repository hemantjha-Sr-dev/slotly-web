import { cn } from "@/lib/utils";

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

export function Select({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      className={cn("h-8 min-w-0 rounded-lg border border-input bg-card px-2 max-md:h-11", className)}
      {...props}
    />
  );
}

export function ErrorText({ children }: { children?: string }) {
  return children ? <p role="alert" className="text-destructive">{children}</p> : null;
}
