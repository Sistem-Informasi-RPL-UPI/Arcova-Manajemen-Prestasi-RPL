
import Link from "next/link";

export default function Footer() {
  return (
    <footer className="w-full bg-white">
      <div className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12">

        {/* Footer Content */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">

          {/* Brand Information */}
          <div>
            <div className="mb-3 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-700">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect
                    x="4"
                    y="5"
                    width="16"
                    height="14"
                    rx="2"
                    stroke="white"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M7 9L10 12L7 15M12 15H17"
                    stroke="white"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <h2 className="text-base font-bold text-slate-900">
                Rekayasa Perangkat Lunak
              </h2>
            </div>

            <p className="max-w-lg text-sm leading-relaxed text-slate-500">
              Wadah kolaborasi akademik, repositori proyek rekayasa
              perangkat lunak terintegrasi, dan direktori portofolio
              mahasiswa Rekayasa Perangkat Lunak.
            </p>
          </div>

          {/* Department Information */}
          <div>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-900">
              Departemen
            </h3>

            <div className="space-y-1 text-sm leading-relaxed text-slate-500">
              <p>Universitas Pendidikan Indonesia</p>
              <p>Kampus UPI di Cibiru</p>
              <p>
                Jl. Pendidikan No. 15, Cibiru Wetan, Kec. Cileunyi,
                Kabupaten Bandung, Jawa Barat 40625
              </p>

              <Link
                href="mailto:rpl@upi.edu"
                className="inline-block pt-2 font-mono text-xs font-semibold text-blue-800 hover:text-blue-600"
              >
                rpl@upi.edu
              </Link>
            </div>
          </div>

        </div>

        {/* Copyright */}
        <div className="mt-14">
          <p className="text-sm text-slate-500">
            © 2026 Dikelola oleh RPL
          </p>
        </div>

      </div>
    </footer>
  );
}
