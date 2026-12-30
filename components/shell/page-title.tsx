"use client";

import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "./nav-items";

export function PageTitle() {
  const path = usePathname();
  return <h1 className="text-base font-semibold">{NAV_ITEMS.find((i) => path.startsWith(i.href))?.label}</h1>;
}
