
"use client";

import { useMemo, useState } from "react";

import PageHeader from "@/component/manage-lomba/PageHeader";
import FilterTabs, {
  type FilterType,
} from "@/component/manage-lomba/FilterTabs";
import LombaGrid from "@/component/manage-lomba/LombaGrid";

import {
  initialLombaData,
  type Lomba,
} from "@/Data/admin-lomba/lombaData";

function getToday() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getSoonDeadline() {
  const soonDate = new Date();
  soonDate.setDate(soonDate.getDate() + 7);

  const year = soonDate.getFullYear();
  const month = String(soonDate.getMonth() + 1).padStart(2, "0");
  const day = String(soonDate.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function ManageLombaContent() {
  const [lombaList, setLombaList] =
    useState<Lomba[]>(initialLombaData);

  const [activeFilter, setActiveFilter] =
    useState<FilterType>("semua");

  // Tanggal dihitung saat komponen client dimuat
  const [today] = useState(getToday);
  const [soonDeadline] = useState(getSoonDeadline);

  const counts = useMemo(() => {
    return {
      semua: lombaList.length,

      tayang: lombaList.filter(
        (item) => item.status === "tayang"
      ).length,

      draft: lombaList.filter(
        (item) => item.status === "draft"
      ).length,

      segera: lombaList.filter(
        (item) =>
          item.status === "tayang" &&
          item.deadline >= today &&
          item.deadline <= soonDeadline
      ).length,

      berakhir: lombaList.filter(
        (item) => item.deadline < today
      ).length,
    };
  }, [lombaList, today, soonDeadline]);

  const filteredData = useMemo(() => {
    switch (activeFilter) {
      case "tayang":
        return lombaList.filter(
          (item) => item.status === "tayang"
        );

      case "draft":
        return lombaList.filter(
          (item) => item.status === "draft"
        );

      case "segera":
        return lombaList.filter(
          (item) =>
            item.status === "tayang" &&
            item.deadline >= today &&
            item.deadline <= soonDeadline
        );

      case "berakhir":
        return lombaList.filter(
          (item) => item.deadline < today
        );

      default:
        return lombaList;
    }
  }, [activeFilter, lombaList, today, soonDeadline]);

  function handleToggle(id: number) {
    setLombaList((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              status:
                item.status === "tayang" ? "draft" : "tayang",
            }
          : item
      )
    );
  }

  function handleDelete(lomba: Lomba) {
    const confirmed = window.confirm(
      `Apakah kamu yakin ingin menghapus "${lomba.title}"?`
    );

    if (!confirmed) return;

    setLombaList((current) =>
      current.filter((item) => item.id !== lomba.id)
    );
  }

  function handleEdit(lomba: Lomba) {
    alert(`Form edit "${lomba.title}" akan dibuat berikutnya.`);
  }

  function handleTambah() {
    alert("Form tambah informasi lomba akan dibuat berikutnya.");
  }

  return (
    <div className="min-h-screen bg-[#F2F5FB] px-5 py-7 sm:px-8 lg:px-12">
      <main className="mx-auto max-w-[1440px] space-y-7">
        <PageHeader onTambah={handleTambah} />

        <FilterTabs
          activeFilter={activeFilter}
          onChange={setActiveFilter}
          counts={counts}
        />

        <LombaGrid
          data={filteredData}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onToggle={handleToggle}
        />
      </main>
    </div>
  );
}
