function toChannels(hex: string): number[] {
  const clean = hex.replace("#", "");
  return [0, 2, 4].map((offset) =>
    parseInt(clean.slice(offset, offset + 2), 16),
  );
}

/** Trộn `from` với `to` theo tỉ lệ `amount` (0 = `from`, 1 = `to`). Kết quả là hex cố định. */
export function mixHex(from: string, to: string, amount: number): string {
  const target = toChannels(to);
  const mixed = toChannels(from).map((value, index) =>
    Math.round(value + (target[index] - value) * amount),
  );
  return `#${mixed.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

/** Trộn hex với trắng theo tỉ lệ `amount` (0 = giữ nguyên, 1 = trắng). */
export function mixWithWhite(hex: string, amount: number): string {
  return mixHex(hex, "#ffffff", amount);
}

export interface TonePalette {
  /** Nền thanh tiêu đề lane/cột (nhạt). */
  header: string;
  /** Nền thân lane (rất nhạt). */
  body: string;
  /** Viền lane. */
  border: string;
  /** Chữ và icon tiêu đề (đậm hơn màu gốc). */
  text: string;
  /** Màu gốc, dùng cho vạch màu bên trái. */
  accent: string;
}

/** Bảng màu nhạt cho một màu chart: header, thân, viền, chữ và vạch. */
export function tonePalette(hex: string): TonePalette {
  return {
    header: mixWithWhite(hex, 0.86),
    body: mixWithWhite(hex, 0.96),
    border: mixWithWhite(hex, 0.55),
    text: darken(hex, 0.3),
    accent: hex,
  };
}

/** Làm tối màu theo tỉ lệ `amount` (0 = giữ nguyên, 1 = đen). */
export function darken(hex: string, amount: number): string {
  const clean = hex.replace("#", "");
  const channels = [0, 2, 4].map((offset) =>
    parseInt(clean.slice(offset, offset + 2), 16),
  );
  const mixed = channels.map((value) => Math.round(value * (1 - amount)));
  return `#${mixed.map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

/** Màu theo nghĩa nghiệp vụ, cùng bảng màu đã kiểm của chart dashboard (7 slot sáng). */
export const WORKFLOW_BUSINESS_COLORS = {
  income: "#059669",
  expense: "#EA580C",
  neutral: "#475569",
  receivable: "#E11D48",
  report: "#7C3AED",
  system: "#0D9488",
  warning: "#CA8A04",
} as const;

/** Màu gốc của từng tên màu lane, lấy từ bảng chart dashboard. */
export const TONE_BASE = {
  slate: "#475569",
  teal: "#0D9488",
  gold: "#CA8A04",
  green: "#059669",
  orange: "#EA580C",
  rose: "#E11D48",
  violet: "#7C3AED",
} as const;
