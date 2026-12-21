import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { InvoiceExcludedNote } from "./InvoiceExcludedNote";

it("ghi rõ số lượng và số tiền đã loại", () => {
  render(
    <InvoiceExcludedNote excluded={{ count: 4, totalAmount: 61911200 }} />,
  );
  expect(screen.getByText(/loại 4 HĐ.*61\.911\.200/)).toBeInTheDocument();
});
