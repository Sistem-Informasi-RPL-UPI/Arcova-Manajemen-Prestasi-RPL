import { describe, it, expect } from "vitest";
import { normalizeLink } from "../../component/manage-lomba/normalizeLink";

describe("Unit Testing normalizeLink", () => {
  it("Menambahkan https:// jika link belum memiliki protokol", () => {
    expect(normalizeLink("google.com")).toBe("https://google.com");
  });

  it("Mempertahankan link https://", () => {
    expect(normalizeLink("https://google.com")).toBe("https://google.com");
  });

  it("Mempertahankan link http://", () => {
    expect(normalizeLink("http://google.com")).toBe("http://google.com");
  });

  it("Menghapus spasi di awal dan akhir link", () => {
    expect(normalizeLink("  google.com  ")).toBe("https://google.com");
  });

  it("Menghasilkan string kosong jika input kosong", () => {
    expect(normalizeLink("")).toBe("");
  });
});
