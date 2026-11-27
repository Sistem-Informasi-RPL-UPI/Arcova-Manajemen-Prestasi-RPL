
import type { FormFieldConfig } from "@/Data/manage/formData";

interface FormFieldProps {
  field: FormFieldConfig;
}

export default function FormField({ field }: FormFieldProps) {
  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#1006C9] focus:ring-1 focus:ring-[#1006C9]";

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-slate-700">
        {field.label}
        {field.required && <span className="text-red-500"> *</span>}
      </label>

      {field.type === "text" && (
        <input
          type="text"
          name={field.name}
          placeholder={field.placeholder}
          required={field.required}
          className={inputClass}
        />
      )}

      {field.type === "date" && (
        <input
          type="date"
          name={field.name}
          required={field.required}
          className={inputClass}
        />
      )}

      {field.type === "select" && (
        <select
          name={field.name}
          required={field.required}
          defaultValue=""
          className={inputClass}
        >
          <option value="" disabled>
            Pilih {field.label}
          </option>

          {field.options?.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      )}

      {field.type === "textarea" && (
        <textarea
          name={field.name}
          placeholder={field.placeholder}
          required={field.required}
          rows={4}
          className={inputClass}
        />
      )}

      {field.type === "file" && (
        <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-blue-300 bg-white px-4 py-5 transition hover:bg-blue-50">
          <div>
            <p className="text-xs font-semibold text-slate-700">
              {field.label}
            </p>
            <p className="mt-1 text-[10px] text-slate-400">
              Klik untuk mengunggah PDF / JPG / PNG (Maks. 5MB)
            </p>
          </div>

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#1006C9]">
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
              <path d="M12 16V4" />
              <path d="m7 9 5-5 5 5" />
              <path d="M20 16v4H4v-4" />
            </svg>
          </div>

          <input
            type="file"
            name={field.name}
            accept=".pdf,.jpg,.jpeg,.png"
            required={field.required}
            className="hidden"
          />
        </label>
      )}
    </div>
  );
}
