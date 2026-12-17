/**
 * Số tiền bằng chữ cho ô nhập tiền V2 (vi/en). Chỉ phần nguyên, số âm hoặc không hợp lệ trả về "".
 * Không import từ V1 (`src/modules/finance`): V2 giữ bản riêng.
 */

const VI_DIGITS = [
  "không",
  "một",
  "hai",
  "ba",
  "bốn",
  "năm",
  "sáu",
  "bảy",
  "tám",
  "chín",
];
const VI_SCALES = ["", "nghìn", "triệu", "tỷ", "nghìn tỷ", "triệu tỷ"];

/** Đọc nhóm 3 chữ số (0 < n < 1000). `inner`: không phải nhóm cao nhất, nên nhóm có hàng trăm bằng 0 vẫn đọc "không trăm". */
function viGroup(n: number, inner: boolean): string[] {
  const h = Math.floor(n / 100);
  const t = Math.floor((n % 100) / 10);
  const u = n % 10;
  const out: string[] = [];
  if (h > 0) out.push(VI_DIGITS[h], "trăm");
  else if (inner) out.push("không", "trăm");

  if (t === 0) {
    if (u > 0) {
      if (h > 0 || inner) out.push("lẻ");
      out.push(u === 5 && (h > 0 || inner) ? "năm" : VI_DIGITS[u]);
    }
    return out;
  }
  if (t === 1) out.push("mười");
  else out.push(VI_DIGITS[t], "mươi");
  if (u === 0) return out;
  if (u === 1 && t > 1) out.push("mốt");
  else if (u === 5 && t > 0) out.push("lăm");
  else out.push(VI_DIGITS[u]);
  return out;
}

function toVietnamese(amount: number): string {
  if (amount === 0) return "không";
  const groups: number[] = [];
  let rest = amount;
  while (rest > 0) {
    groups.push(rest % 1000);
    rest = Math.floor(rest / 1000);
  }
  const words: string[] = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const g = groups[i];
    if (!g) continue;
    words.push(...viGroup(g, i < groups.length - 1));
    if (VI_SCALES[i]) words.push(VI_SCALES[i]);
  }
  return words.join(" ");
}

const EN_ONES = [
  "zero",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
];
const EN_TENS = [
  "",
  "",
  "twenty",
  "thirty",
  "forty",
  "fifty",
  "sixty",
  "seventy",
  "eighty",
  "ninety",
];
const EN_SCALES = ["", "thousand", "million", "billion", "trillion"];

function enGroup(n: number): string[] {
  const out: string[] = [];
  const h = Math.floor(n / 100);
  const rest = n % 100;
  if (h > 0) out.push(EN_ONES[h], "hundred");
  if (rest === 0) return out;
  if (rest < 20) out.push(EN_ONES[rest]);
  else {
    const t = Math.floor(rest / 10);
    const u = rest % 10;
    out.push(u ? `${EN_TENS[t]}-${EN_ONES[u]}` : EN_TENS[t]);
  }
  return out;
}

function toEnglish(amount: number): string {
  if (amount === 0) return "zero";
  const groups: number[] = [];
  let rest = amount;
  while (rest > 0) {
    groups.push(rest % 1000);
    rest = Math.floor(rest / 1000);
  }
  const words: string[] = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const g = groups[i];
    if (!g) continue;
    words.push(...enGroup(g));
    if (EN_SCALES[i]) words.push(EN_SCALES[i]);
  }
  return words.join(" ");
}

/** Số tiền (VND, phần nguyên) thành chữ, ví dụ 100000 → "Một trăm nghìn đồng". Không hợp lệ hoặc bằng 0 → "". */
export function moneyToWords(value: number | string, locale: "vi" | "en") {
  const amount = Math.floor(Number(value));
  if (!Number.isFinite(amount) || amount <= 0) return "";
  if (locale === "en") {
    const text = toEnglish(amount);
    return `${text.charAt(0).toUpperCase()}${text.slice(1)} dong`;
  }
  const text = toVietnamese(amount);
  return `${text.charAt(0).toUpperCase()}${text.slice(1)} đồng`;
}
