
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
  },
  {
    label: "Manage",
    href: "/manage",
  },
];

export default function TopNav() {
  const pathname = usePathname().toLowerCase();

  return (
    <nav className="flex h-full items-center gap-5 sm:gap-8">
      {navItems.map((item) => {
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname === item.href ||
              pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`relative flex h-full items-center text-sm font-medium transition-colors duration-200 ${
              isActive
                ? "text-[#2032B5]"
                : "text-slate-500 hover:text-[#2032B5]"
            }`}
          >
            {item.label}

            {isActive && (
              <span className="absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-[#2032B5]" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
