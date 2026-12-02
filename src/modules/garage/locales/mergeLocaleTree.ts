type LocaleTree = { [key: string]: string | LocaleTree };

/** Gộp sâu hai cây chữ; key trùng ở lá thì báo lỗi để không ghi đè chữ của bản cũ. */
export function mergeLocaleTree<A extends LocaleTree, B extends LocaleTree>(
  base: A,
  extra: B,
  path = "",
): A & B {
  const result: LocaleTree = { ...base };
  for (const [key, value] of Object.entries(extra)) {
    const current = result[key];
    const at = path ? `${path}.${key}` : key;
    if (current === undefined) {
      result[key] = value;
    } else if (typeof current === "object" && typeof value === "object") {
      result[key] = mergeLocaleTree(current, value, at);
    } else {
      throw new Error(`Key locale trùng: ${at}`);
    }
  }
  return result as A & B;
}
