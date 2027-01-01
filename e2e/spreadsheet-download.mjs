// Tải file ở nút "Tải xuống" (Bảng tính cá nhân và trang đối soát) rồi đọc lại để so.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

/** `open`: mở hộp chọn; `save`: bấm Tải rồi trả về đường dẫn, tên file. */
export function downloader(page) {
  const box = page.locator("[data-download-kind]");
  const button = page.getByRole("button", { name: "Tải xuống", exact: true });
  return {
    button,
    box,
    confirm: page.getByRole("button", { name: /^Tải (Excel|CSV|PDF)$/ }),
    open: async (kind) => {
      await button.click();
      await page
        .locator("[data-v2-dropdown-panel]")
        .getByRole("button", { name: new RegExp(`^${kind}`) })
        .click();
      await box.waitFor();
    },
    save: async (timeout = 30000) => {
      const [file] = await Promise.all([
        page.waitForEvent("download", { timeout }),
        page.getByRole("button", { name: /^Tải (Excel|CSV|PDF)$/ }).click(),
      ]);
      const path = await file.path();
      await box.waitFor({ state: "hidden" });
      return { path, name: file.suggestedFilename() };
    },
  };
}

/** Chữ trong PDF, giữ bố cục dòng. Cần `pdftotext` trên máy chạy kiểm tra. */
export const pdfText = (path) =>
  execFileSync("pdftotext", ["-layout", path, "-"], {
    maxBuffer: 1 << 28,
  }).toString();

export const pdfPages = (path) =>
  Number(
    /Pages:\s+(\d+)/.exec(execFileSync("pdfinfo", [path]).toString())?.[1],
  );

/** CSV dấu chấm phẩy, bỏ BOM. */
export const csvRows = (path) =>
  readFileSync(path, "utf8")
    .replace(/^\uFEFF/, "")
    .split("\r\n")
    .map((line) => line.split(";"));
