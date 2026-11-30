
interface TambahButtonProps {
  onClick: () => void;
}

export default function TambahButton({
  onClick,
}: TambahButtonProps) {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-center gap-2 rounded-xl bg-[#1006C9] px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-indigo-800"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 8v8" />
        <path d="M8 12h8" />
      </svg>

      Tambah
    </button>
  );
}
