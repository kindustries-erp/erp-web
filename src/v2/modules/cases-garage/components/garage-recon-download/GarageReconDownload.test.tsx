import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { garageReconWorkbookApi } from "../../api/garageReconWorkbookApi";
import { GarageReconDownload } from "./GarageReconDownload";

describe("GarageReconDownload", () => {
  it("ghi rõ số hàng đang hiện; file Excel không kèm dòng tổng", async () => {
    URL.createObjectURL = vi.fn(() => "blob:x");
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockReturnValue();
    const exportExcel = vi
      .spyOn(garageReconWorkbookApi, "exportExcel")
      .mockResolvedValue(new Blob(["x"]));
    render(
      <GarageReconDownload
        title="Đối soát ví dụ"
        activeKey="work"
        activeLabel="Đối soát"
        rowCount={1200}
        columnCount={2}
        getSheets={() => [
          {
            key: "work",
            label: "Đối soát",
            columns: [{ key: "a", header: "Mã", width: 100, format: "text" }],
            rows: [{ id: "1", cells: { a: "x" } }],
            totals: [{ label: "Tổng", cells: {} }],
          },
        ]}
        k={(key, vars) => `${key} ${JSON.stringify(vars)}`}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Tải xuống" }));
    fireEvent.click(screen.getByText("Excel (.xlsx)"));
    expect(screen.getByText(/"rows":"1.200"/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Tải Excel" }));
    await waitFor(() => expect(exportExcel).toHaveBeenCalledTimes(1));
    const [, sheets] = exportExcel.mock.calls[0];
    expect(Object.keys(sheets[0].cells)).toEqual(["A1", "A2"]);
  });
});
