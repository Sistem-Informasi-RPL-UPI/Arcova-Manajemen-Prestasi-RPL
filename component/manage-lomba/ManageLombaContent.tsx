
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  X,
  AlertTriangle,
  Info,
  XCircle,
} from "lucide-react";

import PageHeader from "@/component/manage-lomba/PageHeader";
import FilterTabs, {
  type FilterType,
} from "@/component/manage-lomba/FilterTabs";
import LombaGrid from "@/component/manage-lomba/LombaGrid";
import TambahLombaModal, {
  type LombaFormData,
} from "@/component/manage-lomba/TambahLombaModal";
import ConfirmDeleteModal from "@/component/manage-lomba/ConfirmDeleteModal";

import type { Lomba } from "@/Data/admin-lomba/lombaData";

interface ContestApi {
  id: string;
  title: string;
  deadline: string;
  link: string;
  thumbnail: string;
  isDisplayed: boolean;
}

interface ContestApiResponse {
  success: boolean;
  message: string;
  data: ContestApi;
}

interface ContestListApiResponse {
  success: boolean;
  message: string;
  data: ContestApi[];
}

type NotificationType = "success" | "error" | "warning" | "info";

interface Notification {
  type: NotificationType;
  title: string;
  message: string;
}

const BULAN = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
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

function formatTanggalIndo(deadline: string) {
  const [year, month, day] = deadline.split("-").map(Number);

  return `${day} ${BULAN[month - 1]} ${year}`;
}

function mapContestToLomba(item: ContestApi): Lomba {
  const deadline = item.deadline.slice(0, 10);

  return {
    id: item.id,
    code: item.id,
    title: item.title,
    category: "INFO LOMBA",
    deadline,
    date: formatTanggalIndo(deadline),
    link: item.link,
    status: item.isDisplayed ? "tayang" : "draft",
    banner: "blue",
    poster: item.thumbnail,
  };
}

export default function ManageLombaContent() {
  const [lombaList, setLombaList] = useState<Lomba[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>("semua");

  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Lomba | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Lomba | null>(null);

  const [notification, setNotification] = useState<Notification | null>(
    null
  );

  const [today] = useState(getToday);
  const [soonDeadline] = useState(getSoonDeadline);

  // Menampilkan notifikasi
  function showNotification(
    type: NotificationType,
    title: string,
    message: string
  ) {
    setNotification({
      type,
      title,
      message,
    });
  }

  // GET: Mengambil data contest
  useEffect(() => {
    const controller = new AbortController();

    async function fetchLomba() {
      try {
        const response = await fetch("/api/contest", {
          signal: controller.signal,
        });

        const result: ContestListApiResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Gagal mengambil data contest.");
        }

        setLombaList(result.data.map(mapContestToLomba));
      } catch (error) {
        if (error instanceof Error && error.name !== "AbortError") {
          console.error("Gagal mengambil data contest:", error);

          showNotification(
            "error",
            "Gagal Memuat Data",
            error.message || "Data contest tidak dapat dimuat."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void fetchLomba();

    return () => {
      controller.abort();
    };
  }, []);

  // Menghitung jumlah contest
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

  // Filter contest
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

  // PUT: Tampil / sembunyi contest
  async function handleToggle(id: string) {
    const target = lombaList.find((item) => item.id === id);

    if (!target) return;

    const newIsDisplayed = target.status !== "tayang";

    try {
      const response = await fetch(`/api/contest/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isDisplayed: newIsDisplayed,
        }),
      });

      const result: ContestApiResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal mengubah status contest.");
      }

      setLombaList((current) =>
        current.map((item) =>
          item.id === id
            ? {
                ...item,
                status: newIsDisplayed ? "tayang" : "draft",
              }
            : item
        )
      );
    } catch (error) {
      console.error("Gagal mengubah status:", error);

      showNotification(
        "error",
        "Gagal Mengubah Status",
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat mengubah status contest."
      );
    }
  }

  // Membuka konfirmasi hapus
  function handleDelete(lomba: Lomba) {
    setDeleteTarget(lomba);
  }

  // DELETE: Menghapus contest
  async function handleConfirmDelete() {
    if (!deleteTarget) return;

    const id = deleteTarget.id;

    try {
      const response = await fetch(`/api/contest/${id}`, {
        method: "DELETE",
      });

      const result: { success: boolean; message: string } =
        await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Gagal menghapus contest.");
      }

      setLombaList((current) =>
        current.filter((item) => item.id !== id)
      );

      setDeleteTarget(null);

      showNotification(
        "success",
        "Berhasil Dihapus!",
        "Data contest berhasil dihapus."
      );
    } catch (error) {
      console.error("Gagal menghapus contest:", error);

      showNotification(
        "error",
        "Gagal Menghapus",
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menghapus contest."
      );
    }
  }

  // Membuka modal tambah
  function handleTambah() {
    setEditTarget(null);
    setIsModalOpen(true);
  }

  // Membuka modal edit
  function handleEdit(lomba: Lomba) {
    setEditTarget(lomba);
    setIsModalOpen(true);
  }

  // Menutup modal
  function handleCloseModal() {
    setIsModalOpen(false);
    setEditTarget(null);
  }

  // POST: Menambah contest / PUT: Mengedit contest
  async function handleSimpan(data: LombaFormData) {
    // Thumbnail wajib saat tambah, opsional saat edit
    if (!editTarget && !data.poster) {
      showNotification(
        "warning",
        "Thumbnail Belum Diunggah",
        "Silakan unggah thumbnail lomba terlebih dahulu."
      );
      return;
    }

    try {
      const formData = new FormData();

      formData.append("title", data.title);
      formData.append("deadline", data.deadline);
      formData.append("link", data.link);

      // Thumbnail hanya dikirim jika ada gambar baru
      if (data.poster) {
        formData.append("thumbnail", data.poster);
      }

      const isEdit = !!editTarget;

      const response = await fetch(
        isEdit
          ? `/api/contest/${editTarget.id}`
          : "/api/contest",
        {
          method: isEdit ? "PUT" : "POST",
          body: formData,
        }
      );

      const result: ContestApiResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Gagal menyimpan data contest."
        );
      }

      const contestBaru = mapContestToLomba(result.data);

      if (isEdit) {
        setLombaList((current) =>
          current.map((item) =>
            item.id === contestBaru.id ? contestBaru : item
          )
        );
      } else {
        setLombaList((current) => [contestBaru, ...current]);
        setActiveFilter("semua");
      }

      handleCloseModal();

      showNotification(
        "success",
        isEdit ? "Berhasil Diperbarui!" : "Berhasil Ditambahkan!",
        isEdit
          ? "Data lomba berhasil diperbarui."
          : "Data lomba berhasil ditambahkan dan tersimpan."
      );
    } catch (error) {
      console.error("Gagal menyimpan contest:", error);

      showNotification(
        "error",
        "Gagal Menyimpan",
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan contest."
      );
    }
  }

  // Konfigurasi tampilan notifikasi
  const notificationConfig = {
    success: {
      icon: Check,
      iconStyle: "bg-green-100 text-green-600",
    },
    error: {
      icon: XCircle,
      iconStyle: "bg-red-100 text-red-600",
    },
    warning: {
      icon: AlertTriangle,
      iconStyle: "bg-yellow-100 text-yellow-600",
    },
    info: {
      icon: Info,
      iconStyle: "bg-blue-100 text-blue-600",
    },
  };

  const currentNotification = notification
    ? notificationConfig[notification.type]
    : null;

  const NotificationIcon = currentNotification?.icon;

  return (
    <div className="min-h-screen bg-[#F2F5FB] px-5 py-7 sm:px-8 lg:px-12">
      <main className="mx-auto max-w-360 space-y-7">
        <PageHeader onTambah={handleTambah} />

        <FilterTabs
          activeFilter={activeFilter}
          onChange={setActiveFilter}
          counts={counts}
        />

        {isLoading ? (
          <div className="py-16 text-center text-gray-500">
            Memuat data lomba...
          </div>
        ) : (
          <LombaGrid
            data={filteredData}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggle={handleToggle}
          />
        )}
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

      {/* Popup Notifikasi */}
      {notification && currentNotification && NotificationIcon && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-4 backdrop-blur-[2px]">
          <div className="relative w-full max-w-sm rounded-2xl bg-white p-7 text-center shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <button
              type="button"
              onClick={() => setNotification(null)}
              aria-label="Tutup notifikasi"
              className="absolute right-4 top-4 rounded-full p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
            >
              <X size={18} />
            </button>

            <div
              className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full ${currentNotification.iconStyle}`}
            >
              <NotificationIcon size={30} strokeWidth={2.5} />
            </div>

            <h2 className="text-xl font-bold text-[#363B58]">
              {notification.title}
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-gray-500">
              {notification.message}
            </p>

            <button
              type="button"
              onClick={() => setNotification(null)}
              className="mt-6 w-full rounded-xl bg-[#363B58] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#292e47]"
            >
              Oke
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
