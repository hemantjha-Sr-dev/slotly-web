type Props = { title: string; hint?: string; icon?: React.ReactNode; children?: React.ReactNode };

export function EmptyState({ title, hint, icon, children }: Props) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
      {icon && <span className="mb-1 flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">{icon}</span>}
      <p className="font-medium">{title}</p>
      {hint && <p className="max-w-xs text-muted-foreground">{hint}</p>}
      {children}
    </div>
  );
}
