
export interface StoredData {
  id: string;
  categoryId: number;
  values: Record<string, string>;
  createdAt: string;
}

const STORAGE_KEY = "rpl_manage_data";

export function getStoredData(): StoredData[] {
  if (typeof window === "undefined") return [];

  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveStoredData(
  categoryId: number,
  values: Record<string, string>
): StoredData[] {
  const existingData = getStoredData();

  const newData: StoredData = {
    id: crypto.randomUUID(),
    categoryId,
    values,
    createdAt: new Date().toISOString(),
  };

  const updatedData = [...existingData, newData];

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedData)
  );

  window.dispatchEvent(new Event("manage-data-updated"));

  return updatedData;
}
