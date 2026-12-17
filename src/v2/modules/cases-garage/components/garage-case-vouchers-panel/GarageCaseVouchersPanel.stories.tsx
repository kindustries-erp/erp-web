import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type {
  CaseVoucherListResponse,
  CaseVoucherRow,
} from "../../domain/caseVoucher.type";
import { casesKeys } from "../../api/queries/casesKeys";
import { GarageCaseVouchersPanel } from "./GarageCaseVouchersPanel";

const CASE_ID = "case-1";

const row = (patch: Partial<CaseVoucherRow>): CaseVoucherRow => ({
  id: "v-1",
  branchExternalId: null,
  voucherCode: "PT-GARA-261202-001",
  voucherType: "RECEIPT",
  status: "PAID",
  transDate: "2026-12-02",
  amount: 5_000_000,
  caseId: CASE_ID,
  licensePlate: "30A-123.45",
  paymentMethod: "Chuyển khoản",
  paymentContent: "1. KH thanh toán",
  partnerName: "Anh Minh",
  payerType: "KH",
  note: null,
  source: "MANUAL",
  createdBy: null,
  isAutoExpected: false,
  createdAt: "2026-12-02T08:00:00.000Z",
  ...patch,
});

/** Nạp sẵn phiếu thu chi của phiếu dịch vụ vào cache để story không gọi API. */
const seeded = (items: CaseVoucherRow[]) => {
  const client = new QueryClient();
  const data: CaseVoucherListResponse = {
    items,
    pagination: { page: 1, pageSize: 200, total: items.length, totalPages: 1 },
  };
  client.setQueryData(casesKeys.detailResource(CASE_ID, "vouchers"), data);
  return client;
};

const meta: Meta<typeof GarageCaseVouchersPanel> = {
  title: "Modules/CasesGarage/GarageCaseVouchersPanel",
  component: GarageCaseVouchersPanel,
  args: {
    caseId: CASE_ID,
    context: {
      caseCode: "GR-PDV2612-0001",
      licensePlate: "30A-123.45",
      customerName: "Anh Minh",
      outstanding: 2_500_000,
    },
  },
};

export default meta;
type Story = StoryObj<typeof GarageCaseVouchersPanel>;

export const WithVouchers: Story = {
  decorators: [
    (Story) => (
      <QueryClientProvider
        client={seeded([
          row({}),
          row({
            id: "v-2",
            voucherCode: "PC-GARA-261202-001",
            voucherType: "PAYMENT",
            status: "PENDING",
            amount: 1_200_000,
            partnerName: "NCC Phụ tùng",
            paymentContent: "5. Chi mua phụ tùng",
          }),
        ])}
      >
        <div className="w-[560px] p-4">
          <Story />
        </div>
      </QueryClientProvider>
    ),
  ],
};

export const Empty: Story = {
  decorators: [
    (Story) => (
      <QueryClientProvider client={seeded([])}>
        <div className="w-[560px] p-4">
          <Story />
        </div>
      </QueryClientProvider>
    ),
  ],
};

export const Mobile: Story = {
  ...WithVouchers,
  parameters: { viewport: { defaultViewport: "mobile1" } },
};
