/** Cách xem lưới (độ rộng, cột ẩn) nhớ trên máy của người dùng. */
const storageKey = (key: string) => `v2.sheetGrid.${key}`;

export function readSheetMemory<T>(key: string | undefined, fallback: T): T {
  if (!key) return fallback;
  try {
    const saved = localStorage.getItem(storageKey(key));
    return saved ? (JSON.parse(saved) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeSheetMemory(key: string | undefined, value: unknown) {
  if (!key) return;
  try {
    localStorage.setItem(storageKey(key), JSON.stringify(value));
  } catch {
    // Trình duyệt chặn bộ nhớ: chỉ không nhớ được cách xem.
  }
}
