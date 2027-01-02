import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ROWS, sheetOf } from "../../../engine/pivot/pivot.fixtures";
import "../../../spreadsheet.locale";
import * as files from "../../../utils/export";
import { SpreadsheetDownloadMenu } from "./SpreadsheetDownloadMenu";
import type { SpreadsheetDownloadMenuProps } from "./SpreadsheetDownloadMenu.type";

vi.mock("../../../utils/export", async (original) => ({
  ...(await original<typeof files>()),
  saveBlob: vi.fn(),
  buildSheetsPdf: vi.fn(async () => new Blob(["pdf"])),
}));

const exportExcel = vi.fn(async () => new Blob(["x"]));
const setup = (props: Partial<SpreadsheetDownloadMenuProps> = {}) =>
  render(
    <SpreadsheetDownloadMenu
      title="Chi phí: tháng 9"
      activeSheetName="Data"
      getSource={() => ({
        sheets: [sheetOf("Data", ROWS), sheetOf("Khác", [["A"], ["1"]])],
        activeSheetId: "Data",
      })}
      exportExcel={exportExcel}
      {...props}
    />,
  );
const pick = (name: string) => {
  fireEvent.click(screen.getByRole("button", { name: "Tải xuống" }));
  fireEvent.click(screen.getByText(name));
};
const saved = () => vi.mocked(files.saveBlob).mock.lastCall;

describe("SpreadsheetDownloadMenu", () => {
  beforeEach(() => vi.clearAllMocks());

  it("Excel: gửi mọi sheet cho máy chủ, đóng hộp khi xong", async () => {
    setup();
    pick("Excel (.xlsx)");
    fireEvent.click(screen.getByRole("button", { name: "Tải Excel" }));
    await waitFor(() => expect(saved()?.[1]).toBe("Chi phí_ tháng 9.xlsx"));
    expect(exportExcel.mock.lastCall?.[1 as never]).toHaveLength(2);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("Excel: hàng bị bộ lọc giấu gửi kèm là hàng ẩn, vẫn giữ điều kiện lọc", async () => {
    const sheet = {
      ...sheetOf("Data", [["Loại"], ["A"], ["B"], ["A"]]),
      filterRow: 0,
      filterRowEnd: 3,
      columnFilters: { 0: ["A"] },
    };
    setup({ getSource: () => ({ sheets: [sheet], activeSheetId: "Data" }) });
    pick("Excel (.xlsx)");
    fireEvent.click(screen.getByRole("button", { name: "Tải Excel" }));
    await waitFor(() => expect(exportExcel).toHaveBeenCalled());
    const [, sent] = exportExcel.mock.lastCall as unknown as [
      string,
      (typeof sheet & { hiddenRows: number[] })[],
    ];
    expect(sent[0]).toMatchObject({
      hiddenRows: [2],
      columnFilters: { 0: ["A"] },
    });
  });

  it("CSV: sheet đang mở, đổi được dấu ngăn cột", async () => {
    setup();
    pick("CSV (.csv)");
    fireEvent.click(screen.getByRole("radio", { name: /Dấu phẩy/ }));
    fireEvent.click(screen.getByRole("button", { name: "Tải CSV" }));
    await waitFor(() =>
      expect(saved()?.[1]).toBe("Chi phí_ tháng 9 - Data.csv"),
    );
    const size = (saved()?.[0] as Blob).size;
    expect(size).toBeGreaterThan(200);
  });

  it("PDF: cả file, khổ dọc; Hủy lúc đang vẽ thì không tải gì", async () => {
    setup();
    pick("PDF (.pdf)");
    fireEvent.click(screen.getByRole("radio", { name: /Cả file/ }));
    fireEvent.click(screen.getByRole("radio", { name: "A4 dọc" }));
    fireEvent.click(screen.getByRole("button", { name: "Tải PDF" }));
    await waitFor(() => expect(saved()?.[1]).toBe("Chi phí_ tháng 9.pdf"));
    const options = vi.mocked(files.buildSheetsPdf).mock.lastCall?.[0];
    expect(options?.views.map((v) => v.name)).toEqual(["Data", "Khác"]);
    expect(options?.orientation).toBe("portrait");

    vi.mocked(files.saveBlob).mockClear();
    let finish: (blob: Blob) => void = () => undefined;
    vi.mocked(files.buildSheetsPdf).mockImplementationOnce(
      () => new Promise((done) => (finish = done)),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    pick("PDF (.pdf)");
    fireEvent.click(screen.getByRole("button", { name: "Tải PDF" }));
    expect(await screen.findByText("Đang tạo file PDF")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Hủy" }));
    finish(new Blob(["muộn"]));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(files.saveBlob).not.toHaveBeenCalled();
  });

  it("sheet trống thì báo, không tải file rỗng", async () => {
    setup({
      getSource: () => ({
        sheets: [sheetOf("Data", [])],
        activeSheetId: "Data",
      }),
    });
    pick("CSV (.csv)");
    fireEvent.click(screen.getByRole("button", { name: "Tải CSV" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(files.saveBlob).not.toHaveBeenCalled();
  });
});
