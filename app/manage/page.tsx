
"use client";

import { useState } from "react";

import SecKategori from "@/component/manage/SecKategori";
import SecTable from "@/component/manage/SecTable";
import TambahForm from "@/component/manage/form/TambahForm";

export default function Manage() {
  const [selectedCategory, setSelectedCategory] = useState(1);
  const [showForm, setShowForm] = useState(false);

  // Jika tombol Tambah diklik
  if (showForm) {
    return (
      <TambahForm
        categoryId={selectedCategory}
        onBack={() => setShowForm(false)}
      />
    );
  }

  return (
    <div className="min-h-[600px] bg-[#F2F3FF] px-5 py-5 sm:px-8 lg:px-12">
      <main className="mx-auto max-w-[1440px] space-y-5">

        {/* Section Kategori */}
        <SecKategori
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        {/* Section Tabel */}
        <SecTable
          selectedCategory={selectedCategory}
          onTambah={() => setShowForm(true)}
        />

      </main>
    </div>
  );
}
