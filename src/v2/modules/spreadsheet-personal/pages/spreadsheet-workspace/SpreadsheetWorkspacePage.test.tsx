import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { spreadsheetPersonalApi } from "../../api/spreadsheetPersonalApi";
import {
  createDefaultSheet,
  updateCellInSheet,
} from "@/v2/core/spreadsheet-core";
import { SpreadsheetWorkspacePage } from "./SpreadsheetWorkspacePage";

vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (
    selector: (s: { impersonation?: { active: boolean } }) => unknown,
  ) => selector({ impersonation: { active: false } }),
}));

function renderPage() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <SpreadsheetWorkspacePage />
    </QueryClientProvider>,
  );
}

const formulaInput = () =>
  screen.getByPlaceholderText(/Nhập giá trị hoặc công thức/i);

describe("SpreadsheetWorkspacePage", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    window.history.replaceState(null, "", "/spreadsheet-personal");
  });

  it("evaluates formula via FormulaBar and displays calculated result", () => {
    renderPage();
    fireEvent.change(formulaInput(), { target: { value: "1.234,5" } });
    fireEvent.keyDown(formulaInput(), { key: "Enter" });

    fireEvent.mouseDown(
      document.querySelector('[data-cell="A2"]') as HTMLElement,
    );
    fireEvent.change(formulaInput(), { target: { value: "=A1*2" } });
    fireEvent.keyDown(formulaInput(), { key: "Enter" });

    expect(screen.getByText("2469")).toBeInTheDocument();
  });

  it("auto-closes missing parentheses when a formula is committed", () => {
    renderPage();
    fireEvent.change(formulaInput(), { target: { value: "5" } });
    fireEvent.keyDown(formulaInput(), { key: "Enter" });
    fireEvent.change(formulaInput(), { target: { value: "7" } });
    fireEvent.keyDown(formulaInput(), { key: "Enter" });
    fireEvent.change(formulaInput(), { target: { value: "=SUM(A1:A2" } });
    fireEvent.keyDown(formulaInput(), { key: "Enter" });

    const a3 = document.querySelector('[data-cell="A3"]') as HTMLElement;
    expect(a3).toHaveTextContent("12");
    fireEvent.mouseDown(a3);
    expect(formulaInput()).toHaveValue("=SUM(A1:A2)");
  });

  it("keeps unsaved values after the page unmounts and mounts again (ERP tab switch)", () => {
    const first = renderPage();
    fireEvent.change(formulaInput(), { target: { value: "777" } });
    fireEvent.keyDown(formulaInput(), { key: "Enter" });
    // Ô đang gõ dở lúc rời tab cũng phải còn.
    fireEvent.mouseDown(
      document.querySelector('[data-cell="B1"]') as HTMLElement,
    );
    fireEvent.change(formulaInput(), { target: { value: "dang go" } });
    first.unmount();

    renderPage();
    expect(screen.getByText("777")).toBeInTheDocument();
    expect(screen.getByText("dang go")).toBeInTheDocument();
  });

  it("reloads a saved workbook from ?id= when there is no draft", async () => {
    const sheet = updateCellInSheet(createDefaultSheet(1), "A1", "4321");
    const spy = vi.spyOn(spreadsheetPersonalApi, "getById").mockResolvedValue({
      id: "wb-9",
      title: "Đã lưu",
      sheets: [sheet],
      activeSheetId: sheet.id,
    } as Awaited<ReturnType<typeof spreadsheetPersonalApi.getById>>);
    window.history.replaceState(null, "", "/spreadsheet-personal?id=wb-9");

    renderPage();

    await waitFor(() => expect(screen.getByText("4321")).toBeInTheDocument());
    expect(spy).toHaveBeenCalledWith("wb-9");
    spy.mockRestore();
  });
});
