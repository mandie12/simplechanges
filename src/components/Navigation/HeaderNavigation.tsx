"use client";

import Link from "next/link";
import { HEADER_NAV_LINKS } from "@/utils/navLinks";
import { HeaderNavLink } from "@/utils/types";
import { usePathname } from "next/navigation";
export default function HeaderNavigation() {
  const path = usePathname();

  const isActive = (link: HeaderNavLink) => {
    let activeLink: string = "";
    if (path.startsWith("/plan")) {
      activeLink = "Plan";
    } else {
      activeLink = "Assure";
    }

    return activeLink === link.label;
  };

  return (
    <nav className="flex space-x-4 xl:space-x-8 items-center">
      {HEADER_NAV_LINKS.map((link: HeaderNavLink, index) => (
        <Link
          key={index}
          href={link.path}
          aria-disabled={link.isDisabled}
          className={`${isActive(link) ? "" : "text-muted-foreground"} ${
            link.isDisabled ? "cursor-not-allowed pointer-events-none" : ""
          } hover:text-black`}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
