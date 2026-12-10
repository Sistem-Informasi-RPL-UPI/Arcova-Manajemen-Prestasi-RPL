import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";

import Hero from "@/component/landing/Hero";
import Top10 from "@/component/landing/Top10";
import BeritaSection from "@/component/landing/BeritaSection";
import LombaSection from "@/component/landing/LombaSection";
import Faq from "@/component/landing/Faq";
import CtaSection from "@/component/landing/CtaSection";
import { LandingTopDanLombaSkeleton } from "@/component/Skeletons";

import { beritaRpl } from "@/lib/data";
import { getLandingData } from "@/lib/services/landingService";

export const metadata: Metadata = {
  title: "Portofolio Mahasiswa | Rekayasa Perangkat Lunak",
};

async function TopDanLomba() {
  await connection(); // filter deadline lomba memakai tanggal sekarang
  const { top10, lomba } = await getLandingData();
  return (
    <>
      <Top10 students={top10} />
      <BeritaSection items={beritaRpl} />
      <LombaSection items={lomba} />
    </>
  );
}

export default function LandingPage() {
  return (
    <>
      <Hero />
      <Suspense fallback={<LandingTopDanLombaSkeleton />}>
        <TopDanLomba />
      </Suspense>
      <Faq />
      <CtaSection />
    </>
  );
}
