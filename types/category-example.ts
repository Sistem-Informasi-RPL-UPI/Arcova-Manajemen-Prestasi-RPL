
import type {
  CategoryFormat,
  AverageCalculation,
  MatrixCalculation,
} from "./category";

/**
 * Contoh format kategori.
 * Nama field menjadi key, bukan disimpan dalam array.
 */
export const exampleFormat: CategoryFormat = {
  "Nama Kegiatan": {
    questionType: "input_text",
    showInTable: true,
  },

  "Tanggal Kegiatan": {
    questionType: "input_date",
  },

  "Level Event": {
    questionType: "dropdown",
    payload: [
      { value: "Kabupaten/Kota", poin: 20 },
      { value: "Provinsi", poin: 30 },
      { value: "Nasional", poin: 40 },
    ],
  },
};

/**
 * Contoh konfigurasi perhitungan AVERAGE.
 */
export const exampleAverage: AverageCalculation = {
  formula: "DW + LE + TP + LP + KE + RI + IKU",
  divisor: 7,
};

/**
 * Contoh konfigurasi perhitungan MATRIX.
 *
 * Nilai di bawah hanya contoh struktur,
 * bukan bobot poin resmi.
 */
export const exampleMatrix: MatrixCalculation = {
  LP1: {
    R1: 20,
    R2: 15,
    R3: 10,
  },
  LP2: {
    R1: 15,
    R2: 10,
    R3: 5,
  },
};
