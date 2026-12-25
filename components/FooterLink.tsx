"use client";

import type { ComponentProps } from "react";
import { usePathname } from "next/navigation";

export default function FooterLink({ href, onClick, ...props }: ComponentProps<"a">) {
  const pathname = usePathname();
  // Section links remain ordinary anchors; page links reflect the current route.
  const current = href?.startsWith("/") && !href.includes("#") &&
    (pathname === href || (href.endsWith("/blog") && pathname.startsWith(`${href}/`)));
  return <a {...props} href={href} aria-current={current ? "page" : undefined} onClick={event => {
    onClick?.(event);
    if (href !== "#top" || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }} />;
}
