"use client";

import { FormBuilder } from "@/component/form-builder";
import { sampleBuilder, sampleGroups } from "@/lib/sample-builder";

/**
 * Halaman pratinjau Form Builder (data contoh).
 * Untuk halaman edit kategori yang asli, pakai komponen yang sama:
 * <FormBuilder initial={dataDariApi} groups={groupDariApi} onSave={...} />
 */
export default function FormBuilderPreviewPage() {
  return (
    <FormBuilder
      initial={sampleBuilder}
      groups={sampleGroups}
      backHref="/admin/manage/prestasi"
      onSave={(data) => console.log("[form-builder] payload:", data)}
    />
  );
}
