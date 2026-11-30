
interface PageHeaderProps {
  onTambah: () => void;
}

export default function PageHeader({ onTambah }: PageHeaderProps) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-[28px]">
        Manajemen Berita & Info Lomba
      </h1>

      <button
        type="button"
        onClick={onTambah}
        className="flex items-center justify-center gap-2 rounded-xl bg-[#082DBD] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-blue-800"
      >
        <span className="text-xl leading-none">+</span>
        Tambah Info Lomba
      </button>
    </div>
  );
}
