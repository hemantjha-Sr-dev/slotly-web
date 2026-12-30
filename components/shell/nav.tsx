"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "./nav-items";

function SidebarLinks({ path }: { path: string }) {
  return NAV_ITEMS.map(({ href, label, icon: Icon }) => (
    <Tooltip key={href}>
      <TooltipTrigger
        render={
          <Link
            href={href}
            aria-label={label}
            className={cn(
              "flex size-10 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted",
              path.startsWith(href) && "bg-primary/10 text-primary",
            )}
          />
        }
      >
        <Icon className="size-5" />
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  ));
}

function ActiveSidebarLinks() {
  return <SidebarLinks path={usePathname()} />;
}

export function Sidebar() {
  return (
    <nav className="hidden w-16 shrink-0 flex-col items-center gap-2 border-r bg-card py-2 md:flex">
      <Link href="/inbox" aria-label="Slotly home" className="mb-2">
        <Image src="/logo.svg" alt="" width={36} height={36} unoptimized />
      </Link>
      <Suspense fallback={<SidebarLinks path="" />}>
        <ActiveSidebarLinks />
      </Suspense>
    </nav>
  );
}

export function MobileTabs() {
  const path = usePathname();
  return (
    <nav className="grid shrink-0 grid-cols-4 border-t bg-card md:hidden">
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            "flex h-14 flex-col items-center justify-center gap-0.5 text-xs text-muted-foreground",
            path.startsWith(href) && "text-primary",
          )}
        >
          <Icon className="size-5" />
          {label}
        </Link>
      ))}
    </nav>
  );
}
