export type LombaStatus = "tayang" | "draft";

export interface Lomba {
  id: number;
  code: string;
  title: string;
  category: string;
  deadline: string;
  date: string;
  link: string;
  status: LombaStatus;
  banner: "blue" | "green" | "navy" | "dark";
  poster?: string;
}

export const initialLombaData: Lomba[] = [
  {
    id: 1,
    code: "LMB-001",
    title: "IEEExtreme 20.0 — Global Competitive Programming",
    category: "24-Hour Global Programming Challenge",
    deadline: "2026-12-15",
    date: "15 Des 2026",
    link: "https://ieeextreme.org",
    status: "tayang",
    banner: "blue",
  },
  {
    id: 2,
    code: "LMB-002",
    title: "Smart IT Competition 2026 — Tech with Soul",
    category: "NATIONAL TECH EVENT",
    deadline: "2026-11-28",
    date: "28 Nov 2026",
    link: "https://smartitcomp.id/daftar",
    status: "tayang",
    banner: "green",
  },
  {
    id: 3,
    code: "LMB-003",
    title: "GEMASTIK XVIII — Pagelaran Mahasiswa Nasional TIK",
    category: "PUSPRESNAS KEMENDIKBUDRISTEK",
    deadline: "2027-01-20",
    date: "20 Jan 2027",
    link: "https://gemastik.kemdikbud.go.id",
    status: "tayang",
    banner: "navy",
  },
  {
    id: 4,
    code: "LMB-004",
    title: "RPL Hackathon & UI/UX Innovation Fest UPI Cibiru 2026",
    category: "UI/UX & SOFTWARE DEV",
    deadline: "2026-11-15",
    date: "15 Nov 2026",
    link: "https://himarpl.upi.edu/hackathon",
    status: "draft",
    banner: "dark",
  },
];