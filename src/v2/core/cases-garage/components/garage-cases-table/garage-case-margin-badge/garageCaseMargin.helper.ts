/** 6 dải màu trùng bảng kê phiếu dịch vụ xuất Excel: <0, <20, <40, <60, <80, còn lại. */
const BANDS: readonly [number, string][] = [
  [
    0,
    "border-rose-200 bg-rose-100 text-rose-800 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300",
  ],
  [
    20,
    "border-amber-200 bg-amber-100 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  ],
  [
    40,
    "border-sky-200 bg-sky-100 text-sky-800 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-300",
  ],
  [
    60,
    "border-emerald-200 bg-emerald-100 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  ],
  [
    80,
    "border-teal-200 bg-teal-100 text-teal-800 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-300",
  ],
];
const TOP_BAND =
  "border-purple-200 bg-purple-100 text-purple-800 dark:border-purple-900 dark:bg-purple-950 dark:text-purple-300";

export const marginBandClass = (margin: number): string =>
  BANDS.find(([below]) => margin < below)?.[1] ?? TOP_BAND;

export const formatMargin = (margin: number): string =>
  `${margin > 0 ? "+" : ""}${margin.toFixed(1)}%`;
