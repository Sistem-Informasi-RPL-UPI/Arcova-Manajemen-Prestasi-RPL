
import FormField from "./FormField";
import type { FormSectionConfig } from "@/Data/manage/formData";

interface DynamicFormProps {
  sections: FormSectionConfig[];
}

export default function DynamicForm({
  sections,
}: DynamicFormProps) {
  return (
    <div className="space-y-4">
      {sections.map((section, index) => (
        <section
          key={index}
          className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="mb-5">
            <h3 className="text-sm font-bold text-slate-900">
              {section.title}
            </h3>

            {section.description && (
              <p className="mt-1 text-xs text-slate-400">
                {section.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {section.fields.map((field) => (
              <div
                key={field.name}
                className={
                  field.type === "textarea" ||
                  field.type === "file"
                    ? "md:col-span-2"
                    : ""
                }
              >
                <FormField field={field} />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
