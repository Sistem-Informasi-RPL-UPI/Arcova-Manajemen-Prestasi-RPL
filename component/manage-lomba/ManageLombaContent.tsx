"use client";

import { useMemo, useState } from "react";

import PageHeader from "@/component/manage-lomba/PageHeader";
import FilterTabs, {
  type FilterType,
} from "@/component/manage-lomba/FilterTabs";
import LombaGrid from "@/component/manage-lomba/LombaGrid";
import TambahLombaModal, {
  type LombaFormData,
} from "@/component/manage-lomba/TambahLombaModal";
import ConfirmDeleteModal from "@/component/manage-lomba/ConfirmDeleteModal";

import {
  initialLombaData,
  type Lomba,
} from "@/Data/admin-lomba/lombaData";

const BULAN = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

function formatDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getToday() {
  return formatDate(new Date());
}

function getSoonDeadline() {
  const soonDate = new Date();
  soonDate.setDate(soonDate.getDate() + 7);
  return formatDate(soonDate);
}

// "2026-12-15" -> "15 Des 2026"
function formatTanggalIndo(deadline: string) {
  const [year, month, day] = deadline.split("-").map(Number);
  return `${day} ${BULAN[month - 1]} ${year}`;
}

export default function ManageLombaContent() {
  const [lombaList, setLombaList] = useState<Lomba[]>(initialLombaData);
  const [activeFilter, setActiveFilter] = useState<FilterType>("semua");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Lomba | null>(null);

  // Lomba yang sedang akan dihapus (null = popup tertutup)
  const [deleteTarget, setDeleteTarget] = useState<Lomba | null>(null);

  const [today] = useState(getToday);
  const [soonDeadline] = useState(getSoonDeadline);

  const counts = useMemo(() => {
    return {
      semua: lombaList.length,
      tayang: lombaList.filter((item) => item.status === "tayang").length,
      draft: lombaList.filter((item) => item.status === "draft").length,
      segera: lombaList.filter(
        (item) =>
          item.status === "tayang" &&
          item.deadline >= today &&
          item.deadline <= soonDeadline
      ).length,
      berakhir: lombaList.filter((item) => item.deadline < today).length,
    };
  }, [lombaList, today, soonDeadline]);

  const filteredData = useMemo(() => {
    switch (activeFilter) {
      case "tayang":
        return lombaList.filter((item) => item.status === "tayang");

      case "draft":
        return lombaList.filter((item) => item.status === "draft");

      case "segera":
        return lombaList.filter(
          (item) =>
            item.status === "tayang" &&
            item.deadline >= today &&
            item.deadline <= soonDeadline
        );

      case "berakhir":
        return lombaList.filter((item) => item.deadline < today);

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
              status: item.status === "tayang" ? "draft" : "tayang",
            }
          : item
      )
    );
  }

  // Klik ikon hapus -> buka popup konfirmasi
  function handleDelete(lomba: Lomba) {
    setDeleteTarget(lomba);
  }

  // Klik "Ya, Hapus" di popup
  function handleConfirmDelete() {
    if (!deleteTarget) return;

    const id = deleteTarget.id;
    setLombaList((current) => current.filter((item) => item.id !== id));
    setDeleteTarget(null);
  }

  function handleTambah() {
    setEditTarget(null);
    setIsModalOpen(true);
  }

  function handleEdit(lomba: Lomba) {
    setEditTarget(lomba);
    setIsModalOpen(true);
  }

  function handleCloseModal() {
    setIsModalOpen(false);
    setEditTarget(null);
  }

  function handleSimpan(data: LombaFormData) {
    // Sementara pakai URL lokal (hilang saat refresh)
    const posterUrl = data.poster
      ? URL.createObjectURL(data.poster)
      : undefined;

    if (editTarget) {
      setLombaList((current) =>
        current.map((item) =>
          item.id === editTarget.id
            ? {
                ...item,
                title: data.title,
                deadline: data.deadline,
                date: formatTanggalIndo(data.deadline),
                link: data.link,
                poster: posterUrl ?? item.poster,
              }
            : item
        )
      );
    } else {
      setLombaList((current) => {
        const nextId = Math.max(0, ...current.map((item) => item.id)) + 1;

        const baru: Lomba = {
          id: nextId,
          code: `LMB-${String(nextId).padStart(3, "0")}`,
          title: data.title,
          category: "INFO LOMBA",
          deadline: data.deadline,
          date: formatTanggalIndo(data.deadline),
          link: data.link,
          status: "tayang",
          banner: "blue",
          poster: posterUrl,
        };

        return [baru, ...current];
      });

      // Pindah ke tab Semua supaya item baru pasti kelihatan
      setActiveFilter("semua");
    }

    handleCloseModal();
  }

  return (
    <div className="min-h-screen bg-[#F2F5FB] px-5 py-7 sm:px-8 lg:px-12">
      <main className="mx-auto max-w-360 space-y-7">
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

      {isModalOpen && (
        <TambahLombaModal
          key={editTarget?.id ?? "baru"}
          initialData={
            editTarget
              ? {
                  title: editTarget.title,
                  deadline: editTarget.deadline,
                  link: editTarget.link,
                  posterUrl: editTarget.poster,
                }
              : null
          }
          onClose={handleCloseModal}
          onSubmit={handleSimpan}
        />
      )}

      {deleteTarget && (
        <ConfirmDeleteModal
          title={deleteTarget.title}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
}