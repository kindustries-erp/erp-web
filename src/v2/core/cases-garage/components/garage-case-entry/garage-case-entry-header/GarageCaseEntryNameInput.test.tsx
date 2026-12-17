import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { GarageCustomerRecord } from "@/v2/core/garage-customers";
import { caseDetail } from "../../garage-case-quote/mocks/garageQuote.fixture";
import {
  createGarageCaseHeaderDraft,
  type GarageCaseHeaderDraft,
} from "../garageCaseEntryHeader.helper";
import { GarageCaseEntryNameInput } from "./GarageCaseEntryNameInput";

const an = {
  id: "g1",
  code: "KHG-0001",
  name: "Công ty An",
  phone: "84912345678",
} as GarageCustomerRecord;

const record = caseDetail({ origin: "NATIVE", customerName: "" });

function Harness({
  api,
  initial,
}: {
  api: { suggest: ReturnType<typeof vi.fn> };
  initial: GarageCaseHeaderDraft;
}) {
  const [draft, setDraft] = React.useState(initial);
  return (
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <GarageCaseEntryNameInput
        record={record}
        draft={draft}
        label="Khách hàng"
        error={false}
        onChange={setDraft}
        api={api as never}
      />
      <output data-testid="draft">{JSON.stringify(draft)}</output>
    </QueryClientProvider>
  );
}

const input = () => screen.getByRole("combobox", { name: "Khách hàng" });
const draft = () => JSON.parse(screen.getByTestId("draft").textContent ?? "{}");

describe("GarageCaseEntryNameInput", () => {
  it("không gọi API với tên có sẵn khi chưa gõ", async () => {
    const api = { suggest: vi.fn().mockResolvedValue([an]) };
    render(
      <Harness
        api={api}
        initial={{
          ...createGarageCaseHeaderDraft(record),
          customerName: "Công ty",
        }}
      />,
    );
    await new Promise((r) => setTimeout(r, 350));
    expect(api.suggest).not.toHaveBeenCalled();
  });

  it("gõ tên thì gợi ý; chọn gợi ý thì gắn khách, điền SĐT và mã", async () => {
    const api = { suggest: vi.fn().mockResolvedValue([an]) };
    render(<Harness api={api} initial={createGarageCaseHeaderDraft(record)} />);

    fireEvent.focus(input());
    fireEvent.change(input(), { target: { value: "công" } });
    fireEvent.click(await screen.findByText("Công ty An · +84 912 345 678"));

    expect(api.suggest).toHaveBeenCalledWith("công");
    expect(draft()).toMatchObject({
      customerId: "g1",
      customerName: "Công ty An",
      customerPhone: "912345678",
      customerCode: "KHG-0001",
    });
  });

  it("gõ đè tên khi đã gắn khách thì giữ khách đang gắn", () => {
    const api = { suggest: vi.fn().mockResolvedValue([]) };
    render(
      <Harness
        api={api}
        initial={{
          ...createGarageCaseHeaderDraft(record),
          customerId: "g1",
          customerCode: "KHG-0001",
          customerName: "Công ty An",
        }}
      />,
    );
    fireEvent.change(input(), { target: { value: "Anh An" } });
    expect(draft()).toMatchObject({
      customerId: "g1",
      customerCode: "KHG-0001",
      customerName: "Anh An",
    });
  });
});
