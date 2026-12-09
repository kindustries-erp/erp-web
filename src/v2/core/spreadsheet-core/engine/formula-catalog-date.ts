import type { FormulaDocEntry } from "./formula-catalog.type";

const DATE_PARAM = {
  name: "ngày",
  optional: true,
  description:
    "Ô ngày dd/mm/yyyy, yyyy-mm-dd hoặc số serial; bỏ trống là hôm nay",
};

/** Hàm ngày tháng (bổ sung vào FORMULA_CATALOG). */
export const FORMULA_CATALOG_DATE: Record<string, FormulaDocEntry> = {
  TODAY: {
    name: "TODAY",
    signature: "TODAY()",
    summaryVi: "Trả về ngày hiện tại (dd/mm/yyyy).",
    example: "=TODAY()",
    params: [],
  },
  NOW: {
    name: "NOW",
    signature: "NOW()",
    summaryVi: "Trả về ngày và giờ hiện tại.",
    example: "=NOW()",
    params: [],
  },
  DATE: {
    name: "DATE",
    signature: "DATE(năm, tháng, ngày)",
    summaryVi:
      "Tạo ngày từ năm, tháng, ngày; tháng/ngày vượt quá tự chuyển sang kỳ sau.",
    example: "=DATE(2026, 12, 31)",
    params: [
      { name: "năm", description: "Năm, vd 2026" },
      { name: "tháng", description: "Tháng 1–12 (13 là tháng 1 năm sau)" },
      { name: "ngày", description: "Ngày trong tháng" },
    ],
  },
  YEAR: {
    name: "YEAR",
    signature: "YEAR([ngày])",
    summaryVi: "Lấy năm của một ngày.",
    example: "=YEAR(A2)",
    params: [DATE_PARAM],
  },
  MONTH: {
    name: "MONTH",
    signature: "MONTH([ngày])",
    summaryVi: "Lấy tháng (1–12) của một ngày.",
    example: "=MONTH(A2)",
    params: [DATE_PARAM],
  },
  DAY: {
    name: "DAY",
    signature: "DAY([ngày])",
    summaryVi: "Lấy ngày trong tháng (1–31) của một ngày.",
    example: "=DAY(A2)",
    params: [DATE_PARAM],
  },
  EDATE: {
    name: "EDATE",
    signature: "EDATE(ngày_bắt_đầu, số_tháng)",
    summaryVi:
      "Ngày sau (hoặc trước) một số tháng, giữ ngày trong tháng nếu có.",
    example: "=EDATE(A2, 3)",
    params: [
      { name: "ngày_bắt_đầu", description: "Ngày gốc" },
      { name: "số_tháng", description: "Số tháng cộng thêm; số âm để lùi" },
    ],
  },
  EOMONTH: {
    name: "EOMONTH",
    signature: "EOMONTH(ngày_bắt_đầu, số_tháng)",
    summaryVi: "Ngày cuối tháng, sau (hoặc trước) một số tháng.",
    example: "=EOMONTH(A2, 0)",
    params: [
      { name: "ngày_bắt_đầu", description: "Ngày gốc" },
      {
        name: "số_tháng",
        description: "0 là cuối tháng hiện tại; 1 là cuối tháng sau",
      },
    ],
  },
  WEEKDAY: {
    name: "WEEKDAY",
    signature: "WEEKDAY(ngày, [kiểu])",
    summaryVi: "Thứ trong tuần của một ngày, dạng số.",
    example: "=WEEKDAY(A2, 2)",
    params: [
      { name: "ngày", description: "Ngày cần xem thứ" },
      {
        name: "kiểu",
        optional: true,
        description:
          "1 (mặc định): CN = 1…T7 = 7; 2: T2 = 1…CN = 7; 3: T2 = 0…CN = 6",
      },
    ],
  },
};
