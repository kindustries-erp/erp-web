const pad = (n: number) => String(n).padStart(2, "0");

/** `dd/mm/yyyy`. Chuỗi chỉ có ngày giữ nguyên ngày, không đổi múi giờ. */
export function formatVnDate(value: string | null | undefined): string {
  if (!value) return "—";
  if (/^\d{4}-\d{2}-\d{2}$/.test(value))
    return value.split("-").reverse().join("/");
  const d = new Date(value);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** `hh:mm` theo giờ máy người dùng. */
export function formatVnTime(value: string): string {
  const d = new Date(value);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatVnDateTime(value: string | null | undefined): string {
  return value ? `${formatVnDate(value)} ${formatVnTime(value)}` : "—";
}
