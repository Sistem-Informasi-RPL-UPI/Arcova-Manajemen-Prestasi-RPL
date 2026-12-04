"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

interface SearchResult {
  profileId: string;
  nim: string;
  fullName: string;
  angkatan: string;
}

export default function LandingSearch() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!isOpen || trimmed.length < 3) {
      setResults([]);
      setIsLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(
          `/api/mahasiswa/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        const json = (await res.json()) as { data?: SearchResult[] };
        if (res.ok) {
          setResults((json.data ?? []).slice(0, 3));
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setResults([]);
        }
      } finally {
        setIsLoading(false);
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, isOpen]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (query.trim().length < 3) return;
    if (results.length > 0) {
      setIsOpen(false);
      router.push(`/mahasiswa/${results[0].profileId}`);
    }
  };

  const trimmedQuery = query.trim();
  const showDropdown = isOpen && trimmedQuery.length >= 3;

  return (
    <div
      ref={containerRef}
      className="relative order-last w-full md:order-none md:max-w-xl md:flex-1"
    >
      <form
        onSubmit={handleSubmit}
        role="search"
        className="flex w-full items-center rounded-full border border-slate-200 bg-white px-4 py-2.5 shadow-sm transition-colors focus-within:border-[#1006C9]"
      >
        <Search
          className="mr-2.5 h-4 w-4 shrink-0 text-slate-400"
          aria-hidden="true"
        />
        <label htmlFor="cari-mahasiswa" className="sr-only">
          Cari mahasiswa berdasarkan nama
        </label>
        <input
          id="cari-mahasiswa"
          name="q"
          type="search"
          value={query}
          onChange={(e) => {
            const next = e.target.value;
            setQuery(next);
            setIsOpen(next.trim().length >= 3);
          }}
          onFocus={() => {
            if (query.trim().length >= 3) {
              setIsOpen(true);
            }
          }}
          placeholder="Cari nama mahasiswa..."
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
        />
      </form>

      {showDropdown && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
          {isLoading ? (
            <div className="px-4 py-3 text-xs text-slate-500">
              Mencari mahasiswa...
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-3 text-xs font-medium text-slate-500">
              Mahasiswa dengan nama &ldquo;{trimmedQuery}&rdquo; tidak ditemukan.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {results.map((s) => (
                <li key={s.profileId}>
                  <Link
                    href={`/mahasiswa/${s.profileId}`}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-slate-50"
                  >
                    <Search
                      className="h-4 w-4 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {s.fullName}
                      </p>
                      <p className="text-xs text-slate-500">
                        NIM {s.nim} &bull; Angkatan {s.angkatan}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
