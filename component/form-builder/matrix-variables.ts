import type { MatrixConfig, MatrixValues } from "./types";

export interface MatrixVariable {
  name: string;
  options: string[];
}

/**
 * Daftar variabel yang bisa dipilih sebagai Baris (X) atau Kolom (Y),
 * beserta pilihan isinya. Mengikuti Tabel 22 pedoman.
 * Variabel lain untuk kategori lain tinggal ditambahkan di sini.
 */
export const MATRIX_VARIABLES: MatrixVariable[] = [
  {
    name: "Lingkup Kepanitiaan",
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
    name: "Relevansi Bidang Ilmu",
    options: ["Tidak Relevan", "Kurang Relevan", "Relevan"],
  },
  // { name: "Nama Variabel Baru", options: ["Pilihan 1", "Pilihan 2"] },
];

const LINGKUP = "Lingkup Kepanitiaan";
const RELEVANSI = "Relevansi Bidang Ilmu";

/** Poin bawaan Tabel 22: baris = Lingkup, kolom = Relevansi. */
const DEFAULT_POINTS: number[][] = [
  [1, 2, 3],
  [2, 3, 5],
  [3, 5, 7],
  [4, 7, 10],
  [7, 10, 15],
  [10, 15, 20],
];

function slug(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function defaultPoint(rowVar: string, r: number, colVar: string, c: number) {
  if (rowVar === LINGKUP && colVar === RELEVANSI) return DEFAULT_POINTS[r]?.[c] ?? 0;
  if (rowVar === RELEVANSI && colVar === LINGKUP) return DEFAULT_POINTS[c]?.[r] ?? 0;
  return 0;
}

/**
 * Susun matriks dari dua variabel. Angka lama dipertahankan kalau
 * baris dan kolomnya masih sama.
 */
export function buildMatrix(
  rowVariable: string,
  columnVariable: string,
  previous?: MatrixConfig
): MatrixConfig {
  const rowVar = MATRIX_VARIABLES.find((v) => v.name === rowVariable);
  const colVar = MATRIX_VARIABLES.find((v) => v.name === columnVariable);

  const rows = (rowVar?.options ?? []).map((label, i) => ({
    id: `${slug(rowVariable)}-${i}`,
    label,
  }));
  const columns = (colVar?.options ?? []).map((label, i) => ({
    id: `${slug(columnVariable)}-${i}`,
    label,
  }));

  const values: MatrixValues = {};
  rows.forEach((row, r) => {
    values[row.id] = {};
    columns.forEach((col, c) => {
      values[row.id][col.id] =
        previous?.values?.[row.id]?.[col.id] ??
        defaultPoint(rowVariable, r, columnVariable, c);
    });
  });

  return {
    rowVariable,
    columnVariable,
    variableOptions: MATRIX_VARIABLES.map((v) => v.name),
    rows,
    columns,
    values,
  };
}

export const defaultMatrix = () => buildMatrix(LINGKUP, RELEVANSI);