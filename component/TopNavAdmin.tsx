
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  {
    label: "Manage Prestasi",
    href: "/",
  },
  {
    label: "Manage Lomba",
    href: "/manage",
  },
];

export default function TopNav() {
  const pathname = usePathname();

  return (
    <nav className="flex h-full items-center gap-5 sm:gap-8">
      {navItems.map((item) => {
        const isActive = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`
              relative flex h-full items-center text-sm font-medium
              transition-colors duration-200
              ${
                isActive
                  ? "text-blue-700"
                  : "text-slate-500 hover:text-blue-700"
              }
            `}
          >
            {item.label}

            {/* Active Indicator */}
            {isActive && (
              <span className="absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-blue-700" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
