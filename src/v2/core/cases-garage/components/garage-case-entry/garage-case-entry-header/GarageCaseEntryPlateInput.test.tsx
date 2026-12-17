import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { GarageCasePlateSuggestion } from "../../../cases";
import { GarageCaseEntryPlateInput } from "./GarageCaseEntryPlateInput";

const suggestion: GarageCasePlateSuggestion = {
  caseId: "c1",
  caseCode: "GN-PDV-0028",
  licensePlate: "51L-906.83",
  customerName: "Công ty An",
  customerPhone: null,
  customerCode: "KHA-1",
  vehicleBrandName: "Omoda",
  vehicleModelName: "C5",
  issuedAt: null,
};

function Harness({
  lookup,
  initial = "",
}: {
  lookup: {
    suggest: ReturnType<typeof vi.fn>;
    pick: ReturnType<typeof vi.fn>;
    [key: string]: unknown;
  };
  initial?: string;
}) {
  const [value, setValue] = React.useState(initial);
  return (
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <GarageCaseEntryPlateInput
        value={value}
        label="Biển số xe"
        error={false}
        lookup={lookup as never}
        onChange={setValue}
      />
    </QueryClientProvider>
  );
}

const input = () => screen.getByRole("combobox", { name: "Biển số xe" });

describe("GarageCaseEntryPlateInput", () => {
  it("gõ biển số thì gợi ý biển đã làm; chọn thì gọi pick", async () => {
    const lookup = {
      suggest: vi.fn().mockResolvedValue([suggestion]),
      pick: vi.fn(),
    };
    render(<Harness lookup={lookup} />);
    fireEvent.focus(input());
    fireEvent.change(input(), { target: { value: "51l906" } });
    const option = await screen.findByText("51L-906.83 · Công ty An");
    expect(screen.getByText(/GN-PDV-0028 · Omoda C5/)).toBeTruthy();
    fireEvent.click(option);
    expect(lookup.suggest).toHaveBeenCalledWith("51l906");
    expect(lookup.pick).toHaveBeenCalledWith(suggestion);
  });

  it("đang có ghi chú lần trước thì gõ lại biển số gọi clearPreviousNote", () => {
    const lookup = {
      suggest: vi.fn().mockResolvedValue([]),
      pick: vi.fn(),
      previousNote: {
        note: "Lần sau thay má phanh",
        caseId: "c0",
        caseCode: "GN-PDV-0010",
        completedAt: null,
      },
      clearPreviousNote: vi.fn(),
    };
    render(<Harness lookup={lookup} />);
    fireEvent.change(input(), { target: { value: "51l9" } });
    expect(lookup.clearPreviousNote).toHaveBeenCalledTimes(1);
  });

  it("không gọi API khi chưa gõ hoặc dưới 2 ký tự chữ/số", async () => {
    const lookup = { suggest: vi.fn().mockResolvedValue([]), pick: vi.fn() };
    render(<Harness lookup={lookup} initial="51A-123" />);
    fireEvent.change(input(), { target: { value: "5-" } });
    await new Promise((r) => setTimeout(r, 350));
    expect(lookup.suggest).not.toHaveBeenCalled();
  });
});
