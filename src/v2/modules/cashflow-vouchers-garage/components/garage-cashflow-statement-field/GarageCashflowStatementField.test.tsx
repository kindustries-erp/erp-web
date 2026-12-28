import * as React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError, type AxiosResponse } from "axios";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({ get: vi.fn(), candidates: vi.fn() }));
vi.mock("../../api/garageCashflowStatementApi", () => ({
  garageCashflowStatementApi: api,
}));

import type { CashflowVoucherQrFields } from "@/v2/core/cashflow-vouchers";
import {
  createGarageVoucherDraft,
  type GarageCaseVoucherDraft,
} from "@/v2/core/cases-garage";
import { statementLine, statementLink } from "../../test/statementLink.fixture";
import { GarageCashflowStatementField } from "./GarageCashflowStatementField";
import { useGarageCashflowStatementField } from "./GarageCashflowStatementField.hook";

const base = createGarageVoucherDraft(
  { caseCode: "" },
  "RECEIPT",
  "2026-12-20",
);

function Host({
  patch,
  voucherId,
}: {
  patch?: Partial<GarageCaseVoucherDraft>;
  voucherId?: string;
}) {
  const [draft, setDraft] = React.useState({ ...base, ...patch });
  const [qr, setQr] = React.useState<CashflowVoucherQrFields>({});
  const field = useGarageCashflowStatementField({
    draft,
    items: [],
    onDraftChange: setDraft,
    qr,
    qrUntouched: true,
    onQrChange: setQr,
    voucherId,
    enabled: true,
  });
  return (
    <>
      <GarageCashflowStatementField field={field} />
      <button onClick={() => setDraft({ ...draft, paymentMethod: "Tiền mặt" })}>
        cash
      </button>
      <output data-testid="out">
        {JSON.stringify({
          amount: draft.amount,
          account: qr.qrCompanyAccountId,
          payload: field.payload,
          over: field.over,
        })}
      </output>
    </>
  );
}
const setup = (props: React.ComponentProps<typeof Host> = {}) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Host {...props} />
    </QueryClientProvider>,
  );
const out = () => JSON.parse(screen.getByTestId("out").textContent ?? "{}");
const choose = async () => {
  await userEvent.click(screen.getByRole("button", { name: "Chọn dòng" }));
  const dialog = await screen.findByRole("dialog");
  await userEvent.click(
    await within(dialog).findByRole("radio", { name: /BNK-20261204-0001/ }),
  );
  await userEvent.click(
    within(dialog).getByRole("button", { name: "Gắn vào phiếu" }),
  );
};

describe("GarageCashflowStatementField", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.get.mockResolvedValue(statementLink());
    api.candidates.mockResolvedValue({
      items: [statementLine({ bankAccountId: "acc-1" })],
      pagination: { page: 1, pageSize: 10, total: 1, totalPages: 1 },
    });
  });

  it("chọn dòng: điền số tiền và tài khoản công ty, gửi id dòng; bỏ gắn thì không gửi", async () => {
    setup();
    await choose();
    expect(out()).toMatchObject({
      amount: 1_500_000,
      account: "acc-1",
      payload: { managementVoucherId: "m1" },
    });
    await userEvent.click(screen.getByRole("button", { name: "Bỏ gắn" }));
    expect(out().payload).toEqual({});
  });

  it("đã gõ số tiền: báo số dòng khớp; chọn dòng nhỏ hơn thì báo vượt", async () => {
    setup({ patch: { amount: 2_000_000 } });
    expect(
      await screen.findByText("Có 1 dòng khớp số tiền và ngày"),
    ).toBeInTheDocument();
    await choose();
    expect(out()).toMatchObject({ amount: 2_000_000, over: true });
    expect(screen.getByRole("alert")).toHaveTextContent("vượt phần chưa gắn");
  });

  it("đổi sang tiền mặt: ô ẩn và bỏ dòng vừa chọn", async () => {
    setup();
    await choose();
    await userEvent.click(screen.getByRole("button", { name: "cash" }));
    expect(screen.queryByTestId("garage-cashflow-statement-field")).toBeNull();
    expect(out().payload).toEqual({});
  });

  it("sửa phiếu đã gắn: hiện dòng đang gắn, bỏ gắn thì gửi null", async () => {
    api.get.mockResolvedValue(
      statementLink({ linked: true, line: statementLine() }),
    );
    setup({
      voucherId: "v1",
      patch: { amount: 100, paymentMethod: "Tiền mặt" },
    });
    expect(await screen.findByText(/BNK-20261204-0001/)).toBeInTheDocument();
    expect(out().payload).toEqual({});
    await userEvent.click(screen.getByRole("button", { name: "Bỏ gắn" }));
    expect(out().payload).toEqual({ managementVoucherId: null });
  });

  it("không có quyền nguồn nào thì ẩn ô", async () => {
    api.candidates.mockRejectedValue(
      new AxiosError("403", "403", undefined, undefined, {
        status: 403,
      } as AxiosResponse),
    );
    setup({ patch: { amount: 100 } });
    await vi.waitFor(() =>
      expect(
        screen.queryByTestId("garage-cashflow-statement-field"),
      ).toBeNull(),
    );
  });
});
