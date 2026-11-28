
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

interface TopNavProps {
  variant: "admin" | "user";
}

export default function TopNav({ variant }: TopNavProps) {
  const pathname = usePathname().toLowerCase();

 const navItems =
  variant === "admin"
    ? [
        {
          label: "Manage Prestasi",
          href: "/admin/manage/prestasi",
        },
        {
          label: "Manage Lomba",
          href: "/admin/manage/lomba",
        },
      ]
    : [
        {
          label: "Dashboard",
          href: "/",
        },
        {
          label: "Manage",
          href: "/manage",
        },
      ];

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
                ? "text-[#1006C9]"
                : "text-slate-500 hover:text-[#1006C9]"
            }`}
          >
            {item.label}

            {isActive && (
              <span className="absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-[#1006C9]" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
