"use client";

import Link from "next/link";
import { ASSURE_SIDENAV_LINKS } from "@/utils/navLinks";
import { NavLink } from "@/utils/types";
import { usePathname } from "next/navigation";

export default function AssureSideNavigation() {
  const path = usePathname();

  const isActive = (link: NavLink) => {
    return link.activeURL.some((url: string) => {
      if (url?.length > 1) {
        return path.startsWith(url);
      } else {
        return path === url;
      }
    });
  };
  return (
    <nav className="flex flex-col border-r border-border max-w-[7%] xl:max-w-[5%] w-full">
      {ASSURE_SIDENAV_LINKS.map((link: NavLink, index) => (
        <Link
          key={index}
          href={link.path}
          className={`border-b border-border py-4 px-3 flex text-center items-center justify-center flex-col text-xs gap-y-2 ${
            isActive(link) ? "bg-accent text-primary" : ""
          } hover:bg-accent hover:text-primary`}
        >
          {link.icon}
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
