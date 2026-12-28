/** Đổi VND sang triệu đồng dạng `1.234` (dưới 10 triệu giữ một số lẻ: `2,5`). Số âm dùng dấu trừ `−`. */
export const formatMillion = (value: number): string => {
  const million = Math.abs(value) / 1_000_000;
  const text = million.toLocaleString("vi-VN", {
    maximumFractionDigits: million < 10 ? 1 : 0,
  });
  return value < 0 && text !== "0" ? `−${text}` : text;
};

/** Như `formatMillion` nhưng luôn có dấu, dùng cho chênh lệch. */
export const formatSignedMillion = (value: number): string => {
  const text = formatMillion(value);
  return value > 0 && text !== "0" ? `+${text}` : text;
};
