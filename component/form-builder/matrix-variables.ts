import type {
  MatrixColumn,
  MatrixConfig,
  MatrixRow,
  MatrixValues,
} from "./types";

export interface MatrixVariable {
  name: string;
  options: string[];
}

const LINGKUP = "Lingkup Kepanitiaan";
const JABATAN = "Jabatan dalam Organisasi";
const RELEVANSI = "Relevansi Bidang Ilmu";

/**
 * Daftar variabel yang bisa dipilih sebagai Baris (X) atau Kolom (Y),
 * beserta pilihan isinya. Mengikuti Tabel 21 dan 22 panduan P2PBM Edisi IV.
 * Variabel lain tinggal ditambahkan di sini.
 */
export const MATRIX_VARIABLES: MatrixVariable[] = [
  {
    name: LINGKUP,
    options: [
      "Kegiatan keorganisasian mahasiswa",
      "Kegiatan tingkat fakultas dan organisasi",
      "Kegiatan tingkat kabupaten / kota",
      "Kegiatan tingkat provinsi",
      "Kegiatan tingkat nasional",
      "Kegiatan tingkat internasional",
    ],
  },
  {
    name: JABATAN,
    options: [
      "Ketua",
      "Wakil Ketua / Ketua-1 / Ketua-2 / Ketua Bidang",
      "Sekretaris dan Wakil Sekretaris",
      "Bendahara dan Wakil Bendahara",
      "Anggota Aktif",
    ],
  },
  {
    name: RELEVANSI,
    options: ["Tidak Relevan", "Kurang Relevan", "Relevan"],
  },
  // { name: "Nama Variabel Baru", options: ["Pilihan 1", "Pilihan 2"] },
];

/**
 * Poin bawaan per pasangan variabel, kunci "baris|kolom".
 * Urutan kolom Relevansi: Tidak Relevan, Kurang Relevan, Relevan.
 * Pasangan yang dibalik (baris <-> kolom) dihitung otomatis.
 */
const DEFAULT_TABLES: Record<string, number[][]> = {
  // Tabel 22 (hlm. 34)
  [`${LINGKUP}|${RELEVANSI}`]: [
    [1, 2, 3],
    [2, 3, 5],
    [3, 5, 7],
    [4, 7, 10],
    [7, 10, 15],
    [10, 15, 20],
  ],
  // Tabel 21 (hlm. 33)
  [`${JABATAN}|${RELEVANSI}`]: [
    [10, 15, 20],
    [5, 10, 15],
    [5, 10, 15],
    [5, 10, 15],
    [0, 5, 10],
  ],
};

function slug(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function optionsOf(variable: string): string[] {
  return MATRIX_VARIABLES.find((v) => v.name === variable)?.options ?? [];
}

/** Baris atau kolom bawaan dari sebuah variabel. */
export function axisFor(variable: string): MatrixRow[] {
  return optionsOf(variable).map((label, i) => ({
    id: `${slug(variable)}-${i}`,
    label,
  }));
}

function defaultPoint(
  rowVar: string,
  rowLabel: string,
  colVar: string,
  colLabel: string
): number {
  const r = optionsOf(rowVar).indexOf(rowLabel);
  const c = optionsOf(colVar).indexOf(colLabel);
  if (r < 0 || c < 0) return 0;

  const direct = DEFAULT_TABLES[`${rowVar}|${colVar}`];
  if (direct) return direct[r]?.[c] ?? 0;

  const flipped = DEFAULT_TABLES[`${colVar}|${rowVar}`];
  if (flipped) return flipped[c]?.[r] ?? 0;

  return 0;
}

/**
 * Lengkapi angka untuk setiap sel. Angka yang sudah diisi admin dipertahankan;
 * sel baru memakai poin bawaan (atau 0 untuk baris/kolom buatan sendiri).
 */
export function fillValues(
  rowVariable: string,
  columnVariable: string,
  rows: MatrixRow[],
  columns: MatrixColumn[],
  previous: MatrixValues = {}
): MatrixValues {
  const values: MatrixValues = {};
  for (const row of rows) {
    values[row.id] = {};
    for (const col of columns) {
      values[row.id][col.id] =
        previous[row.id]?.[col.id] ??
        defaultPoint(rowVariable, row.label, columnVariable, col.label);
    }
  }
  return values;
}

export function buildMatrix(
  rowVariable: string,
  columnVariable: string,
  previous?: MatrixConfig
): MatrixConfig {
  const rows = axisFor(rowVariable);
  const columns = axisFor(columnVariable);
  return {
    rowVariable,
    columnVariable,
    variableOptions: MATRIX_VARIABLES.map((v) => v.name),
    rows,
    columns,
    // Angka yang sudah diisi admin dipertahankan untuk sumbu yang tidak berubah.
    values: fillValues(rowVariable, columnVariable, rows, columns, previous?.values),
  };
}

export const defaultMatrix = () => buildMatrix(LINGKUP, RELEVANSI);