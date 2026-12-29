import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { InvoiceDirectionBadge } from "./InvoiceDirectionBadge";

describe("InvoiceDirectionBadge", () => {
  it("đầu vào và đầu ra khác chữ, khác màu, khác mũi tên", () => {
    const { container } = render(
      <>
        <InvoiceDirectionBadge direction="IN" />
        <InvoiceDirectionBadge direction="OUT" />
      </>,
    );
    const incoming = screen.getByText("Đầu vào");
    const outgoing = screen.getByText("Đầu ra");
    expect(incoming.className).not.toBe(outgoing.className);
    expect(container.querySelector(".lucide-arrow-down-left")).toBeTruthy();
    expect(container.querySelector(".lucide-arrow-up-right")).toBeTruthy();
  });
});
