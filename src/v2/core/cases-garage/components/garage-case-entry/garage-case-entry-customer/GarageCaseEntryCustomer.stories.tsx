import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  caseDetail,
  quoteDetail,
} from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseHeaderDraft } from "../garageCaseEntryHeader.helper";
import { createGarageCaseQuoteDraft } from "../garageCaseEntryQuote.helper";
import { GarageCaseEntryCustomer } from "./GarageCaseEntryCustomer";

const sample = caseDetail({
  origin: "NATIVE",
  customerName: "Công ty A",
  customerPhone: "84901234567",
  customerCode: "KH01",
  voucherCustomerName: "Công ty TNHH A",
  payerName: "Bảo hiểm ABC",
  requestDescription: "Kiểm tra phanh trước và thay dầu động cơ",
  quoteDetail: quoteDetail({
    customerAddress: "123 Lê Lợi, Q1",
    taxCode: "0312345678",
    driverName: "Anh Nam",
  }),
});

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const meta: Meta<typeof GarageCaseEntryCustomer> = {
  title: "Core/CasesGarage/GarageCaseEntryCustomer",
  component: GarageCaseEntryCustomer,
  decorators: [
    (Story) => (
      <QueryClientProvider client={queryClient}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};

export default meta;

type Story = StoryObj<typeof GarageCaseEntryCustomer>;

export const ViewMode: Story = {
  args: {
    record: sample,
  },
};

export const EditMode: Story = {
  args: {
    record: sample,
    headerDraft: createGarageCaseHeaderDraft(sample),
    quoteDraft: createGarageCaseQuoteDraft(sample),
    onHeaderChange: () => undefined,
    onQuoteChange: () => undefined,
  },
};
