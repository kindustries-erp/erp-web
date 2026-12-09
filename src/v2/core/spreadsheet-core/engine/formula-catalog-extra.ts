import type { FormulaDocEntry } from "./formula-catalog.type";

/** Hàm tra cứu, điều kiện nhiều vế và văn bản (bổ sung vào FORMULA_CATALOG). */
export const FORMULA_CATALOG_LOOKUP_TEXT: Record<string, FormulaDocEntry> = {
  VLOOKUP: {
    name: "VLOOKUP",
    signature: "VLOOKUP(giá_trị_tìm, bảng, cột_trả_về, [dò_gần_đúng])",
    summaryVi:
      "Tìm theo cột đầu của bảng, trả giá trị ở cột chỉ định cùng dòng.",
    example: '=VLOOKUP("SP02", A2:C20, 3, FALSE)',
    params: [
      {
        name: "giá_trị_tìm",
        description: "Giá trị cần tìm ở cột đầu của bảng",
      },
      { name: "bảng", description: "Vùng dữ liệu, vd A2:C20" },
      { name: "cột_trả_về", description: "Số thứ tự cột trả về, tính từ 1" },
      {
        name: "dò_gần_đúng",
        optional: true,
        description:
          "FALSE: khớp chính xác; TRUE (mặc định): cột đầu đã sắp xếp tăng",
      },
    ],
  },
  XLOOKUP: {
    name: "XLOOKUP",
    signature:
      "XLOOKUP(giá_trị_tìm, vùng_tìm, vùng_trả_về, [nếu_không_thấy], [kiểu_khớp], [chiều_tìm])",
    summaryVi:
      "Tìm trong một vùng và trả giá trị ở vị trí tương ứng của vùng khác.",
    example: '=XLOOKUP("SP02", A2:A20, C2:C20, "Không có")',
    params: [
      { name: "giá_trị_tìm", description: "Giá trị cần tìm" },
      { name: "vùng_tìm", description: "Một cột hoặc một dòng để tìm" },
      {
        name: "vùng_trả_về",
        description: "Vùng cùng kích thước để lấy kết quả",
      },
      {
        name: "nếu_không_thấy",
        optional: true,
        description: "Giá trị trả về khi không tìm thấy (mặc định #N/A)",
      },
      {
        name: "kiểu_khớp",
        optional: true,
        description:
          "0 chính xác; -1 hoặc nhỏ hơn kế tiếp; 1 hoặc lớn hơn kế tiếp",
      },
      {
        name: "chiều_tìm",
        optional: true,
        description: "1 từ đầu (mặc định); -1 từ cuối lên",
      },
    ],
  },
  INDEX: {
    name: "INDEX",
    signature: "INDEX(vùng, số_dòng, [số_cột])",
    summaryVi: "Lấy giá trị tại giao của dòng và cột trong vùng.",
    example: "=INDEX(A2:C20, 5, 2)",
    params: [
      { name: "vùng", description: "Vùng dữ liệu" },
      { name: "số_dòng", description: "Dòng thứ mấy trong vùng, tính từ 1" },
      {
        name: "số_cột",
        optional: true,
        description: "Cột thứ mấy (mặc định 1)",
      },
    ],
  },
  MATCH: {
    name: "MATCH",
    signature: "MATCH(giá_trị_tìm, vùng_tìm, [kiểu_khớp])",
    summaryVi: "Trả vị trí (từ 1) của giá trị trong một cột hoặc một dòng.",
    example: '=MATCH("SP02", A2:A20, 0)',
    params: [
      { name: "giá_trị_tìm", description: "Giá trị cần tìm" },
      { name: "vùng_tìm", description: "Một cột hoặc một dòng" },
      {
        name: "kiểu_khớp",
        optional: true,
        description: "0 chính xác; 1 (mặc định) lớn nhất ≤; -1 nhỏ nhất ≥",
      },
    ],
  },
  COUNTIFS: {
    name: "COUNTIFS",
    signature: "COUNTIFS(vùng_đk_1, đk_1, [vùng_đk_2, đk_2], ...)",
    summaryVi: "Đếm số dòng thỏa mọi điều kiện.",
    example: '=COUNTIFS(A2:A20, "Thu", B2:B20, ">0")',
    params: [
      { name: "vùng_đk_1", description: "Vùng kiểm tra điều kiện 1" },
      { name: "đk_1", description: 'Điều kiện 1, vd ">0" hoặc "Thu"' },
    ],
  },
  AVERAGEIFS: {
    name: "AVERAGEIFS",
    signature: "AVERAGEIFS(vùng_tb, vùng_đk_1, đk_1, ...)",
    summaryVi: "Trung bình cộng các ô thỏa mọi điều kiện.",
    example: '=AVERAGEIFS(C2:C20, A2:A20, "Thu")',
    params: [
      { name: "vùng_tb", description: "Vùng chứa số cần tính trung bình" },
      { name: "vùng_đk_1", description: "Vùng kiểm tra điều kiện 1" },
      { name: "đk_1", description: "Điều kiện 1" },
    ],
  },
  MAXIFS: {
    name: "MAXIFS",
    signature: "MAXIFS(vùng_lấy_max, vùng_đk_1, đk_1, ...)",
    summaryVi: "Giá trị lớn nhất trong các ô thỏa mọi điều kiện.",
    example: '=MAXIFS(C2:C20, A2:A20, "Thu")',
    params: [
      { name: "vùng_lấy_max", description: "Vùng chứa số" },
      { name: "vùng_đk_1", description: "Vùng kiểm tra điều kiện 1" },
      { name: "đk_1", description: "Điều kiện 1" },
    ],
  },
  MINIFS: {
    name: "MINIFS",
    signature: "MINIFS(vùng_lấy_min, vùng_đk_1, đk_1, ...)",
    summaryVi: "Giá trị nhỏ nhất trong các ô thỏa mọi điều kiện.",
    example: '=MINIFS(C2:C20, A2:A20, "Thu")',
    params: [
      { name: "vùng_lấy_min", description: "Vùng chứa số" },
      { name: "vùng_đk_1", description: "Vùng kiểm tra điều kiện 1" },
      { name: "đk_1", description: "Điều kiện 1" },
    ],
  },
  SUBTOTAL: {
    name: "SUBTOTAL",
    signature: "SUBTOTAL(mã_hàm, vùng_1, [vùng_2], ...)",
    summaryVi:
      "Tính tổng con theo mã hàm, bỏ các dòng đang bị lọc ẩn và các ô SUBTOTAL khác trong vùng.",
    example: "=SUBTOTAL(9, B2:B20)",
    params: [
      {
        name: "mã_hàm",
        description:
          "1 AVERAGE, 2 COUNT, 3 COUNTA, 4 MAX, 5 MIN, 6 PRODUCT, 7 STDEV, 8 STDEVP, 9 SUM, 10 VAR, 11 VARP (101–111 tương tự)",
      },
      { name: "vùng_1", description: "Vùng cần tính, vd B2:B20" },
      { name: "vùng_2", optional: true, description: "Vùng bổ sung" },
    ],
  },
  SUMPRODUCT: {
    name: "SUMPRODUCT",
    signature: "SUMPRODUCT(vùng_1, [vùng_2], ...)",
    summaryVi:
      "Nhân từng cặp phần tử của các vùng cùng kích thước rồi cộng lại.",
    example: "=SUMPRODUCT(B2:B10, C2:C10)",
    params: [
      { name: "vùng_1", description: "Vùng số thứ nhất, vd số lượng" },
      {
        name: "vùng_2",
        optional: true,
        description: "Vùng cùng kích thước, vd đơn giá",
      },
    ],
  },
  TEXT: {
    name: "TEXT",
    signature: "TEXT(giá_trị, định_dạng)",
    summaryVi: "Đổi số hoặc ngày thành chữ theo mẫu định dạng.",
    example: '=TEXT(B2, "#,##0") hoặc =TEXT(A2, "dd/mm/yyyy")',
    params: [
      { name: "giá_trị", description: "Số hoặc ngày" },
      {
        name: "định_dạng",
        description: 'Mẫu như "#,##0.00", "0%", "dd/mm/yyyy", "mm/yyyy"',
      },
    ],
  },
  SUBSTITUTE: {
    name: "SUBSTITUTE",
    signature: "SUBSTITUTE(văn_bản, chữ_cũ, chữ_mới, [lần_thứ])",
    summaryVi: "Thay chữ cũ bằng chữ mới trong văn bản.",
    example: '=SUBSTITUTE(A2, "-", "/")',
    params: [
      { name: "văn_bản", description: "Văn bản gốc" },
      { name: "chữ_cũ", description: "Đoạn cần thay" },
      { name: "chữ_mới", description: "Đoạn thay vào" },
      {
        name: "lần_thứ",
        optional: true,
        description: "Chỉ thay lần xuất hiện thứ mấy (mặc định thay tất cả)",
      },
    ],
  },
  FIND: {
    name: "FIND",
    signature: "FIND(chữ_cần_tìm, văn_bản, [vị_trí_bắt_đầu])",
    summaryVi:
      "Vị trí (từ 1) của chữ cần tìm trong văn bản, phân biệt hoa thường.",
    example: '=FIND("-", A2)',
    params: [
      { name: "chữ_cần_tìm", description: "Đoạn chữ cần tìm" },
      { name: "văn_bản", description: "Văn bản để tìm trong đó" },
      {
        name: "vị_trí_bắt_đầu",
        optional: true,
        description: "Bắt đầu tìm từ ký tự thứ mấy (mặc định 1)",
      },
    ],
  },
};
