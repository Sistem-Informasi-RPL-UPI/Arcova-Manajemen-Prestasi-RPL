
"use client";

import { useState } from "react";
import Link from "next/link";
import type { TopStudent } from "@/types/landing";

function StudentPhoto({
  student,
}: {
  student: TopStudent;
}) {
  const [imageError, setImageError] = useState(false);
  const showPhoto = Boolean(student.photoUrl) && !imageError;

  const initials = student.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-slate-200 shadow-md">
      {showPhoto ? (
        <img
          src={student.photoUrl!}
          alt={`Foto ${student.name}`}
          className="h-full w-full object-cover"
          onError={() => setImageError(true)}
        />
      ) : (
        <span className="text-2xl font-bold text-slate-500">
          {initials || "M"}
        </span>
      )}
    </div>
  );
}

function PodiumCard({ s }: { s: TopStudent }) {
  const first = s.rank === 1;
  const second = s.rank === 2;

  const order = first
    ? "md:order-2"
    : second
      ? "md:order-1"
      : "md:order-3";

  const width = first ? "md:flex-[1.2]" : "md:flex-1";

  const theme = first
    ? {
      border: "border-amber-300",
      background: "bg-gradient-to-b from-amber-50 to-white",
      badge: "bg-amber-100 text-amber-800",
      podium: "bg-gradient-to-r from-amber-300 to-amber-500",
      trophy: "🏆",
      label: "PERINGKAT 1",
    }
    : second
      ? {
        border: "border-slate-300",
        background: "bg-gradient-to-b from-slate-50 to-white",
        badge: "bg-slate-200 text-slate-700",
        podium: "bg-gradient-to-r from-slate-300 to-slate-400",
        trophy: "🥈",
        label: "PERINGKAT 2",
      }
      : {
        border: "border-orange-300",
        background: "bg-gradient-to-b from-orange-50 to-white",
        badge: "bg-orange-100 text-orange-800",
        podium: "bg-gradient-to-r from-orange-300 to-orange-500",
        trophy: "🥉",
        label: "PERINGKAT 3",
      };

  return (
    <Link
      href={`/mahasiswa/${s.profileId}`}
      className={`${order} ${width} group flex min-h-[370px] w-full max-w-none flex-col items-center overflow-hidden rounded-2xl border ${theme.border} ${theme.background} shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg`}
    >
      <div className="flex w-full flex-1 flex-col items-center px-4 pt-6 text-center sm:px-5">
        <span className="text-4xl" role="img" aria-label={theme.label}>
          {theme.trophy}
        </span>

        <span
          className={`mt-2 rounded-full px-4 py-1 text-xs font-extrabold tracking-wider ${theme.badge}`}
        >
          {theme.label}
        </span>

        <div className="mt-5">
          <StudentPhoto student={s} />
        </div>

        <h3 className="mt-4 max-w-full text-base font-extrabold text-slate-900 sm:text-lg">
          {s.name}
        </h3>

        <p className="mt-1 max-w-full break-all text-xs text-slate-500">
          {s.email || "Email belum tersedia"}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          S1 Rekayasa Perangkat Lunak
        </p>

        <p className="mt-1 text-xs font-medium text-slate-500">
          Angkatan {s.angkatan}
        </p>

        <div className={`mt-4 rounded-xl px-5 py-2 ${theme.badge}`}>
          <p className="text-xl font-extrabold">
            {s.totalPoin}
            <span className="ml-1 text-xs font-semibold">Poin</span>
          </p>
        </div>

        <p className="mt-3 mb-5 text-xs text-slate-400">
          {s.jumlahPortofolio} Portofolio Tercatat
        </p>
      </div>

      <div
        className={`mt-auto h-3 w-full ${theme.podium}`}
      />
    </Link>
  );
}

export default function Top10({ students }: { students: TopStudent[] }) {
  const sorted = [...students].sort((a, b) => a.rank - b.rank);
  const podium = sorted.slice(0, 3);
  const rest = sorted.slice(3, 10);

  return (
    <section
      id="top-10"
      className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-5 py-10 sm:px-8 sm:py-12 lg:px-12"
    >
      <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
        Top 10 Mahasiswa Berprestasi
      </h2>

      <p className="mt-2 max-w-2xl text-sm text-slate-500">
        Pemeringkatan akumulasi poin prestasi kompetisi, rekognisi akademik,
        dan keaktifan berkarya mahasiswa S1 RPL UPI.
      </p>

      {sorted.length === 0 ? (
        <p className="mt-8 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          Belum ada data peringkat.
        </p>
      ) : (
        <>
          {/* Podium peringkat 1 sampai 3 */}
          <div className="mt-10 flex w-full flex-col items-stretch justify-center gap-5 md:flex-row md:gap-5">
            {podium.map((s) => (
              <PodiumCard key={s.profileId} s={s} />
            ))}
          </div>

          {/* Daftar peringkat 4 sampai 10 */}
          {rest.length > 0 && (
            <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <span>Daftar peringkat 4 sampai 10</span>
                <span>Total poin</span>
              </div>

              <ul>
                {rest.map((s) => (
                  <li
                    key={s.profileId}
                    className="border-b border-slate-100 last:border-0"
                  >
                    <Link
                      href={`/mahasiswa/${s.profileId}`}
                      className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-slate-50"
                    >
                      <span className="w-8 text-sm font-bold text-slate-400">
                        #{s.rank}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-slate-900">
                          {s.name}
                        </span>
                        <span className="block text-xs text-slate-500">
                          Angkatan {s.angkatan} &bull;{" "}
                          {s.jumlahPortofolio} portofolio
                        </span>
                      </span>

                      <span className="rounded-md bg-sky-50 px-3 py-1 text-xs font-bold text-sky-800">
                        {s.totalPoin} Poin
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  );
}
