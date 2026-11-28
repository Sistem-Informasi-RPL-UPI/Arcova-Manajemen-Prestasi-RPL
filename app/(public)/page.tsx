import type { Metadata } from "next";

import Hero from "@/component/landing/Hero";
import Top10 from "@/component/landing/Top10";
import BeritaSection from "@/component/landing/BeritaSection";
import LombaSection from "@/component/landing/LombaSection";
import Faq from "@/component/landing/Faq";
import CtaSection from "@/component/landing/CtaSection";

import { beritaRpl } from "@/lib/data";
import { mockLomba, mockTop10 } from "@/lib/mock-landing";

export const metadata: Metadata = {
  title: "Portofolio Mahasiswa | Rekayasa Perangkat Lunak",
};

export default function LandingPage() {
  // TODO (tugas Integrasi Landing): ganti mockTop10 dan mockLomba dengan data dari API.
  return (
    <>
      <Hero />
      <Top10 students={mockTop10} />
      <BeritaSection items={beritaRpl} />
      <LombaSection items={mockLomba} />
      <Faq />
      <CtaSection />
    </>
  );
}
