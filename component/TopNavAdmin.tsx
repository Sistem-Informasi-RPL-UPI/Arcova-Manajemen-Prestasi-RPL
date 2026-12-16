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
  {
    label: "Manage Berita",
    href: "/admin/manage/berita",
  },
];

export default function TopNavAdmin() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi Admin"
      className="flex h-full w-max items-center gap-5 sm:gap-7"
    >
      {navItems.map((item) => {
        const isActive =
          pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`relative flex h-full shrink-0 items-center whitespace-nowrap text-sm font-medium transition-colors duration-200 ${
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
