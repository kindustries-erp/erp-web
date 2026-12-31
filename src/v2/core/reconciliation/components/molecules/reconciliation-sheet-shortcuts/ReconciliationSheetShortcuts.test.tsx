import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ReconciliationSheetShortcuts } from "./ReconciliationSheetShortcuts";

it("mở danh sách phím tắt, dòng nào cũng có chữ", async () => {
  render(<ReconciliationSheetShortcuts />);
  fireEvent.click(screen.getByRole("button", { name: "Phím tắt" }));
  expect(await screen.findByText("Hoàn tác, làm lại")).toBeInTheDocument();
  expect(screen.queryByText(/sheetGrid\./)).not.toBeInTheDocument();
});
