
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  {
    label: "Manage Prestasi",
    href: "/admin/manage/prestasi",
  },
  {
    label: "Manage Lomba",
    href: "/admin/manage/lomba",
  },
  {
    label: "Manage Mahasiswa",
    href: "/admin/manage/mahasiswa",
  },
  {
    label: "Manage Dosen",
    href: "/admin/manage/dosen",
  },
];

export default function TopNavAdmin() {
  const pathname = usePathname();

  return (
    <nav className="flex h-full w-max items-center gap-5 sm:gap-8">
      {navItems.map((item) => {
        const isActive =
          pathname === item.href ||
          pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`
              relative flex h-full shrink-0 items-center whitespace-nowrap text-sm font-medium
              transition-colors duration-200
              ${
                isActive
                  ? "text-blue-700"
                  : "text-slate-500 hover:text-blue-700"
              }
            `}
          >
            {item.label}

            {isActive && (
              <span className="absolute bottom-0 left-0 h-[2px] w-full rounded-full bg-blue-700" />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
