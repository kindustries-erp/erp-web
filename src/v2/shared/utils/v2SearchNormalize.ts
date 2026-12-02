const COMBINING_MARKS = /[\u0300-\u036f]/g;

/**
 * Chuẩn hóa chuỗi để tìm kiếm không phân biệt dấu tiếng Việt, hoa/thường
 * và coi dấu gạch dưới (`_`) tương đương khoảng trắng.
 */
export const normalizeSearchText = (text: string): string =>
  text
    .normalize("NFD")
    .replace(COMBINING_MARKS, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase()
    .replace(/_+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export const matchesNormalizedText = (
  target: string,
  query: string,
): boolean => {
  const needle = normalizeSearchText(query);
  if (!needle) return true;
  return normalizeSearchText(target).includes(needle);
};
