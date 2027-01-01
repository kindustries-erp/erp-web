import { formatDisplayDate } from "@/v2/shared/components";
import type { GarageReconWebView } from "../../domain/garageReconWeb.type";

/** Tên trang theo kỳ hoặc theo một phiếu, và giờ lấy số liệu. */
export function sheetTitle(
  view: GarageReconWebView,
  k: (key: string, vars?: Record<string, unknown>) => string,
) {
  const period = view.dateFrom
    ? `${formatDisplayDate(view.dateFrom)} - ${formatDisplayDate(view.dateTo)}`
    : "";
  const caseCode = view.sheets.find((s) => s.key === "info")?.rows[0]?.caseCode;
  const title = period
    ? k("page.title")
    : `${k("page.titleCase")} ${caseCode ?? ""}`;
  const time = new Date(view.snapshotAt).toLocaleString("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  });
  return {
    title,
    subtitle: [period, k("page.snapshotAt", { time })]
      .filter(Boolean)
      .join(" · "),
    /** Tên dùng cho file và bảng tính chép ra. */
    fileTitle: [title, period].filter(Boolean).join(" "),
  };
}
