"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** Fired when Home is clicked while already on the home page (e.g. mid-game). */
export const HOME_EVENT = "pilot:home";

//https://nextjs.org/docs/pages/building-your-application/routing/linking-and-navigating
function Navigation() {
  const pathname = usePathname();

  return (
    // height is fixed (h-nav) so the stage background can start right below it
    <nav className="relative z-10 h-nav border-b-2 border-[#5c3c37] bg-[#2b1419] text-[#f1e4d3]">
      <ul className="flex h-full items-center gap-6 px-4 [&_a]:transition-colors [&_a:hover]:text-[#e8b77a]">
        <li>
          <Link
            href="/"
            onClick={() => {
              // same-page links don't navigate, so tell the home stage to reset itself
              if (pathname === "/") window.dispatchEvent(new Event(HOME_EVENT));
            }}
          >
            Home
          </Link>
        </li>
        <li>
          <Link href="/history">History</Link>
        </li>
        <li>
          <Link href="/account">Account</Link>
        </li>
        <li>
          <Link href="/login">Login / Sign Up</Link>
        </li>
      </ul>
    </nav>
  )
}

export default Navigation;