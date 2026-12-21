import type { GarageCaseEinvoicePdf } from "@/v2/core/cases-garage";

/** Mở tab trống ngay lúc bấm (tránh chặn popup) để sau khi tải xong gán PDF vào. */
export const openPendingPdfTab = (): Window | null =>
  window.open("about:blank", "_blank");

/** Hiện PDF base64 ở tab đã mở; không mở được tab thì tải file về. */
export function showEinvoicePdf(
  tab: Window | null,
  { fileName, base64 }: GarageCaseEinvoicePdf,
): void {
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const url = URL.createObjectURL(
    new Blob([bytes], { type: "application/pdf" }),
  );
  if (tab && !tab.closed) {
    tab.location.href = url;
    return;
  }
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName || "hoa-don-nhap.pdf";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
