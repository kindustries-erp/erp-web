import { FORMULA_CATALOG_DATE } from "./formula-catalog-date";
import { FORMULA_CATALOG_LOOKUP_TEXT } from "./formula-catalog-extra";
import type { FormulaDocEntry } from "./formula-catalog.type";

export type { FormulaDocEntry, FormulaParamDoc } from "./formula-catalog.type";

const BASE_FORMULA_CATALOG: Record<string, FormulaDocEntry> = {
  SUM: {
    name: "SUM",
    signature: "SUM(giá_trị_1, [giá_trị_2], ...)",
    summaryVi: "Tính tổng các số hoặc vùng ô.",
    example: "=SUM(A1:A10)",
    params: [
      {
        name: "giá_trị_1",
        description: "Ô, vùng ô (vd A1:A10) hoặc số cần cộng",
      },
      {
        name: "giá_trị_2",
        optional: true,
        description: "Ô hoặc vùng ô bổ sung",
      },
    ],
  },
  SUMIF: {
    name: "SUMIF",
    signature: "SUMIF(vùng_điều_kiện, điều_kiện, [vùng_tính_tổng])",
    summaryVi: "Tính tổng các ô thỏa mãn một điều kiện.",
    example: '=SUMIF(A1:A10, ">100", B1:B10)',
    params: [
      { name: "vùng_điều_kiện", description: "Vùng ô để kiểm tra điều kiện" },
      {
        name: "điều_kiện",
        description: 'Điều kiện lọc, vd ">100" hoặc "Xăng"',
      },
      {
        name: "vùng_tính_tổng",
        optional: true,
        description: "Vùng cộng (mặc định dùng vùng_điều_kiện)",
      },
    ],
  },
  SUMIFS: {
    name: "SUMIFS",
    signature: "SUMIFS(vùng_tổng, vùng_đk_1, đk_1, ...)",
    summaryVi: "Tính tổng theo nhiều điều kiện đồng thời.",
    example: '=SUMIFS(C1:C10, A1:A10, "Thu", B1:B10, ">0")',
    params: [
      { name: "vùng_tổng", description: "Vùng chứa các giá trị cần tính tổng" },
      { name: "vùng_đk_1", description: "Vùng kiểm tra điều kiện 1" },
      { name: "đk_1", description: "Giá trị hoặc biểu thức điều kiện 1" },
    ],
  },
  AVERAGE: {
    name: "AVERAGE",
    signature: "AVERAGE(giá_trị_1, [giá_trị_2], ...)",
    summaryVi: "Tính trung bình cộng các số.",
    example: "=AVERAGE(B2:B10)",
    params: [
      { name: "giá_trị_1", description: "Ô, vùng ô hoặc số thứ nhất" },
      { name: "giá_trị_2", optional: true, description: "Các giá trị bổ sung" },
    ],
  },
  AVERAGEIF: {
    name: "AVERAGEIF",
    signature: "AVERAGEIF(vùng_đk, điều_kiện, [vùng_tb])",
    summaryVi: "Tính trung bình cộng các ô thỏa điều kiện.",
    example: '=AVERAGEIF(A1:A10, ">0", B1:B10)',
    params: [
      { name: "vùng_đk", description: "Vùng kiểm tra điều kiện" },
      { name: "điều_kiện", description: "Điều kiện lọc" },
      {
        name: "vùng_tb",
        optional: true,
        description: "Vùng lấy giá trị tính trung bình",
      },
    ],
  },
  COUNT: {
    name: "COUNT",
    signature: "COUNT(vùng_1, [vùng_2], ...)",
    summaryVi: "Đếm số ô có chứa giá trị số.",
    example: "=COUNT(A1:A20)",
    params: [{ name: "vùng_1", description: "Vùng ô cần đếm số" }],
  },
  COUNTA: {
    name: "COUNTA",
    signature: "COUNTA(vùng_1, [vùng_2], ...)",
    summaryVi: "Đếm số ô không trống (cả chữ và số).",
    example: "=COUNTA(A1:A20)",
    params: [{ name: "vùng_1", description: "Vùng ô cần đếm ô có dữ liệu" }],
  },
  COUNTIF: {
    name: "COUNTIF",
    signature: "COUNTIF(vùng, điều_kiện)",
    summaryVi: "Đếm số ô trong vùng thỏa mãn điều kiện.",
    example: '=COUNTIF(A1:A10, ">=50")',
    params: [
      { name: "vùng", description: "Vùng ô cần kiểm tra" },
      {
        name: "điều_kiện",
        description: 'Điều kiện đếm, vd "Đã thu" hoặc ">0"',
      },
    ],
  },
  MIN: {
    name: "MIN",
    signature: "MIN(giá_trị_1, [giá_trị_2], ...)",
    summaryVi: "Tìm giá trị nhỏ nhất.",
    example: "=MIN(A1:A10)",
    params: [{ name: "giá_trị_1", description: "Ô hoặc vùng số" }],
  },
  MAX: {
    name: "MAX",
    signature: "MAX(giá_trị_1, [giá_trị_2], ...)",
    summaryVi: "Tìm giá trị lớn nhất.",
    example: "=MAX(A1:A10)",
    params: [{ name: "giá_trị_1", description: "Ô hoặc vùng số" }],
  },
  ROUND: {
    name: "ROUND",
    signature: "ROUND(số, số_chữ_số_lẻ)",
    summaryVi: "Làm tròn số đến số chữ số thập phân chỉ định.",
    example: "=ROUND(A1, 2)",
    params: [
      { name: "số", description: "Giá trị số hoặc ô cần làm tròn" },
      {
        name: "số_chữ_số_lẻ",
        description: "Số chữ số sau dấu thập phân (0 = số nguyên)",
      },
    ],
  },
  ROUNDUP: {
    name: "ROUNDUP",
    signature: "ROUNDUP(số, số_lẻ)",
    summaryVi: "Làm tròn lên xa 0.",
    example: "=ROUNDUP(A1, 0)",
    params: [
      { name: "số", description: "Số cần làm tròn lên" },
      { name: "số_lẻ", description: "Số chữ số thập phân" },
    ],
  },
  ROUNDDOWN: {
    name: "ROUNDDOWN",
    signature: "ROUNDDOWN(số, số_lẻ)",
    summaryVi: "Làm tròn xuống gần 0.",
    example: "=ROUNDDOWN(A1, 0)",
    params: [
      { name: "số", description: "Số cần làm tròn xuống" },
      { name: "số_lẻ", description: "Số chữ số thập phân" },
    ],
  },
  ABS: {
    name: "ABS",
    signature: "ABS(số)",
    summaryVi: "Lấy giá trị tuyệt đối của một số.",
    example: "=ABS(A1-B1)",
    params: [{ name: "số", description: "Số hoặc biểu thức" }],
  },
  INT: {
    name: "INT",
    signature: "INT(số)",
    summaryVi: "Làm tròn xuống thành số nguyên gần nhất.",
    example: "=INT(A1)",
    params: [{ name: "số", description: "Số thực cần lấy phần nguyên" }],
  },
  MOD: {
    name: "MOD",
    signature: "MOD(số_bị_chia, số_chia)",
    summaryVi: "Lấy phần dư của phép chia.",
    example: "=MOD(A1, 2)",
    params: [
      { name: "số_bị_chia", description: "Số bị chia" },
      { name: "số_chia", description: "Số chia (khác 0)" },
    ],
  },
  POWER: {
    name: "POWER",
    signature: "POWER(cơ_số, số_mũ)",
    summaryVi: "Tính lũy thừa cơ_số ^ số_mũ.",
    example: "=POWER(1+0.08, 5)",
    params: [
      { name: "cơ_số", description: "Số gốc" },
      { name: "số_mũ", description: "Số mũ" },
    ],
  },
  SQRT: {
    name: "SQRT",
    signature: "SQRT(số)",
    summaryVi: "Tính căn bậc hai của số không âm.",
    example: "=SQRT(A1)",
    params: [{ name: "số", description: "Số >= 0" }],
  },
  IF: {
    name: "IF",
    signature: "IF(điều_kiện, giá_trị_nếu_đúng, [giá_trị_nếu_sai])",
    summaryVi: "Kiểm tra điều kiện và trả về kết quả tương ứng.",
    example: '=IF(A1>1000, "Đạt", "Chưa đạt")',
    params: [
      { name: "điều_kiện", description: "Biểu thức so sánh (vd A1>100)" },
      { name: "giá_trị_nếu_đúng", description: "Kết quả khi điều kiện đúng" },
      {
        name: "giá_trị_nếu_sai",
        optional: true,
        description: "Kết quả khi điều kiện sai",
      },
    ],
  },
  IFS: {
    name: "IFS",
    signature: "IFS(đk_1, kq_1, đk_2, kq_2, ...)",
    summaryVi: "Kiểm tra nhiều điều kiện theo thứ tự.",
    example: '=IFS(A1>=8, "Giỏi", A1>=5, "Đạt", TRUE, "Trượt")',
    params: [
      { name: "đk_1", description: "Điều kiện 1" },
      { name: "kq_1", description: "Kết quả nếu đk_1 đúng" },
    ],
  },
  IFERROR: {
    name: "IFERROR",
    signature: "IFERROR(biểu_thức, giá_trị_khi_lỗi)",
    summaryVi: "Trả về giá trị thay thế nếu công thức bị lỗi (#DIV/0!, ...).",
    example: "=IFERROR(A1/B1, 0)",
    params: [
      { name: "biểu_thức", description: "Công thức cần kiểm tra lỗi" },
      {
        name: "giá_trị_khi_lỗi",
        description: 'Giá trị trả về khi có lỗi (vd 0 hoặc "")',
      },
    ],
  },
  AND: {
    name: "AND",
    signature: "AND(đk_1, [đk_2], ...)",
    summaryVi: "Trả về TRUE nếu tất cả điều kiện đều đúng.",
    example: "=AND(A1>0, B1<100)",
    params: [{ name: "đk_1", description: "Biểu thức logic cần kiểm tra" }],
  },
  OR: {
    name: "OR",
    signature: "OR(đk_1, [đk_2], ...)",
    summaryVi: "Trả về TRUE nếu có ít nhất một điều kiện đúng.",
    example: '=OR(A1="A", A1="B")',
    params: [{ name: "đk_1", description: "Biểu thức logic cần kiểm tra" }],
  },
  NOT: {
    name: "NOT",
    signature: "NOT(điều_kiện)",
    summaryVi: "Đảo ngược giá trị logic TRUE/FALSE.",
    example: "=NOT(ISBLANK(A1))",
    params: [{ name: "điều_kiện", description: "Giá trị logic cần đảo" }],
  },
  ISBLANK: {
    name: "ISBLANK",
    signature: "ISBLANK(ô)",
    summaryVi: "Kiểm tra ô có đang trống hay không.",
    example: "=ISBLANK(A1)",
    params: [{ name: "ô", description: "Địa chỉ ô cần kiểm tra" }],
  },
  ISNUMBER: {
    name: "ISNUMBER",
    signature: "ISNUMBER(giá_trị)",
    summaryVi: "Kiểm tra giá trị có phải là số hay không.",
    example: "=ISNUMBER(A1)",
    params: [{ name: "giá_trị", description: "Ô hoặc giá trị cần kiểm tra" }],
  },
  CONCAT: {
    name: "CONCAT",
    signature: "CONCAT(chuỗi_1, [chuỗi_2], ...)",
    summaryVi: "Nối nhiều chuỗi hoặc ô thành một chuỗi.",
    example: '=CONCAT(A1, " - ", B1)',
    params: [{ name: "chuỗi_1", description: "Chuỗi hoặc ô thứ nhất" }],
  },
  CONCATENATE: {
    name: "CONCATENATE",
    signature: "CONCATENATE(chuỗi_1, [chuỗi_2], ...)",
    summaryVi: "Nối nhiều chuỗi văn bản (tương tự CONCAT).",
    example: "=CONCATENATE(A1, B1)",
    params: [{ name: "chuỗi_1", description: "Chuỗi hoặc ô thứ nhất" }],
  },
  LEN: {
    name: "LEN",
    signature: "LEN(chuỗi)",
    summaryVi: "Đếm số ký tự của chuỗi.",
    example: "=LEN(A1)",
    params: [{ name: "chuỗi", description: "Ô hoặc chuỗi văn bản" }],
  },
  LEFT: {
    name: "LEFT",
    signature: "LEFT(chuỗi, [số_ký_tự])",
    summaryVi: "Lấy N ký tự từ bên trái chuỗi.",
    example: "=LEFT(A1, 3)",
    params: [
      { name: "chuỗi", description: "Chuỗi gốc" },
      {
        name: "số_ký_tự",
        optional: true,
        description: "Số ký tự muốn cắt (mặc định 1)",
      },
    ],
  },
  RIGHT: {
    name: "RIGHT",
    signature: "RIGHT(chuỗi, [số_ký_tự])",
    summaryVi: "Lấy N ký tự từ bên phải chuỗi.",
    example: "=RIGHT(A1, 4)",
    params: [
      { name: "chuỗi", description: "Chuỗi gốc" },
      {
        name: "số_ký_tự",
        optional: true,
        description: "Số ký tự muốn cắt (mặc định 1)",
      },
    ],
  },
  MID: {
    name: "MID",
    signature: "MID(chuỗi, vị_trí_bắt_đầu, số_ký_tự)",
    summaryVi: "Cắt chuỗi từ vị trí chỉ định (bắt đầu từ 1).",
    example: "=MID(A1, 2, 3)",
    params: [
      { name: "chuỗi", description: "Chuỗi gốc" },
      { name: "vị_trí_bắt_đầu", description: "Vị trí ký tự đầu tiên (>= 1)" },
      { name: "số_ký_tự", description: "Độ dài cần cắt" },
    ],
  },
  TRIM: {
    name: "TRIM",
    signature: "TRIM(chuỗi)",
    summaryVi: "Xóa khoảng trắng thừa đầu/cuối và giữa các từ.",
    example: "=TRIM(A1)",
    params: [{ name: "chuỗi", description: "Chuỗi cần làm sạch" }],
  },
  UPPER: {
    name: "UPPER",
    signature: "UPPER(chuỗi)",
    summaryVi: "Chuyển toàn bộ chữ thành IN HOA.",
    example: "=UPPER(A1)",
    params: [{ name: "chuỗi", description: "Chuỗi cần chuyển" }],
  },
  LOWER: {
    name: "LOWER",
    signature: "LOWER(chuỗi)",
    summaryVi: "Chuyển toàn bộ chữ thành chữ thường.",
    example: "=LOWER(A1)",
    params: [{ name: "chuỗi", description: "Chuỗi cần chuyển" }],
  },
  PMT: {
    name: "PMT",
    signature: "PMT(lãi_suất_kỳ, số_kỳ, số_tiền_vay, [giá_trị_cuối])",
    summaryVi: "Tính số tiền trả đều hàng kỳ cho khoản vay.",
    example: "=PMT(0.08/12, 60, 500000000)",
    params: [
      { name: "lãi_suất_kỳ", description: "Lãi suất mỗi kỳ (vd lãi năm / 12)" },
      { name: "số_kỳ", description: "Tổng số kỳ thanh toán (vd 60 tháng)" },
      { name: "số_tiền_vay", description: "Tổng nợ gốc ban đầu" },
      {
        name: "giá_trị_cuối",
        optional: true,
        description: "Số dư còn lại cuối kỳ (mặc định 0)",
      },
    ],
  },
  FV: {
    name: "FV",
    signature: "FV(lãi_suất_kỳ, số_kỳ, đóng_góp_kỳ, [vốn_ban_đầu])",
    summaryVi: "Tính giá trị tương lai của khoản đầu tư/tiết kiệm.",
    example: "=FV(0.06/12, 12, -5000000)",
    params: [
      { name: "lãi_suất_kỳ", description: "Lãi suất mỗi kỳ" },
      { name: "số_kỳ", description: "Số kỳ" },
      { name: "đóng_góp_kỳ", description: "Số tiền nộp thêm mỗi kỳ" },
      {
        name: "vốn_ban_đầu",
        optional: true,
        description: "Số tiền gốc ban đầu",
      },
    ],
  },
  PV: {
    name: "PV",
    signature: "PV(lãi_suất_kỳ, số_kỳ, dòng_tiền_kỳ, [giá_trị_cuối])",
    summaryVi: "Tính giá trị hiện tại của dòng tiền tương lai.",
    example: "=PV(0.08/12, 24, -10000000)",
    params: [
      { name: "lãi_suất_kỳ", description: "Lãi suất chiết khấu mỗi kỳ" },
      { name: "số_kỳ", description: "Số kỳ" },
      { name: "dòng_tiền_kỳ", description: "Số tiền mỗi kỳ" },
      { name: "giá_trị_cuối", optional: true, description: "Giá trị cuối kỳ" },
    ],
  },
};

export const FORMULA_CATALOG: Record<string, FormulaDocEntry> = {
  ...BASE_FORMULA_CATALOG,
  ...FORMULA_CATALOG_LOOKUP_TEXT,
  ...FORMULA_CATALOG_DATE,
};

export type ActiveFormulaContext =
  | { kind: "autocomplete"; prefix: string; matches: FormulaDocEntry[] }
  | { kind: "signature"; fn: FormulaDocEntry; paramIndex: number }
  | null;

export function getActiveFormulaContext(
  value: string,
  caretPos: number = value.length,
): ActiveFormulaContext {
  if (!value.startsWith("=")) return null;
  const beforeCaret = value.slice(
    0,
    Math.max(0, Math.min(caretPos, value.length)),
  );

  // 1. Check if typing a function name prefix right before caret (not yet followed by '(')
  const identMatch = /(?:^|[=(,+\-*/^<>&;\s])([A-Za-z]+)$/.exec(beforeCaret);
  if (identMatch) {
    const prefix = identMatch[1].toUpperCase();
    const matches = Object.values(FORMULA_CATALOG)
      .filter((item) => item.name.startsWith(prefix))
      .slice(0, 7);
    if (matches.length > 0) {
      return { kind: "autocomplete", prefix, matches };
    }
  }

  // 2. Otherwise walk backwards to find the innermost open function call `FN(`
  let depth = 0;
  let inQuotes = false;
  const commaAtDepthZero: number[] = [0];

  for (let i = 1; i < beforeCaret.length; i += 1) {
    const ch = beforeCaret[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (inQuotes) continue;
    if (ch === "(") {
      depth += 1;
      commaAtDepthZero[depth] = 0;
    } else if (ch === ")") {
      if (depth > 0) depth -= 1;
    } else if ((ch === "," || ch === ";") && depth > 0) {
      commaAtDepthZero[depth] = (commaAtDepthZero[depth] ?? 0) + 1;
    }
  }

  if (depth === 0) return null;

  // Find the '(' corresponding to current `depth`
  let curDepth = 0;
  inQuotes = false;
  let openParenIdx = -1;
  for (let i = 1; i < beforeCaret.length; i += 1) {
    const ch = beforeCaret[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (inQuotes) continue;
    if (ch === "(") {
      curDepth += 1;
      if (curDepth === depth) openParenIdx = i;
    } else if (ch === ")") {
      curDepth -= 1;
    }
  }

  if (openParenIdx < 1) return null;
  const fnMatch = /([A-Za-z_][A-Za-z0-9_.]*)\s*$/.exec(
    beforeCaret.slice(0, openParenIdx),
  );
  if (!fnMatch) return null;

  const fnDoc = FORMULA_CATALOG[fnMatch[1].toUpperCase()];
  if (!fnDoc) return null;

  const commaCount = commaAtDepthZero[depth] ?? 0;
  return {
    kind: "signature",
    fn: fnDoc,
    paramIndex: commaCount,
  };
}
