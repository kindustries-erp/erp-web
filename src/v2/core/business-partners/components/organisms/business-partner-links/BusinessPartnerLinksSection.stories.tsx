import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BusinessPartnerLinksSection } from "./BusinessPartnerLinksSection";

const links = [
  {
    id: "l1",
    linkType: "SAME_ENTITY",
    createdAt: "2026-12-24T00:00:00Z",
    partner: {
      id: "p2",
      code: "NCC-0002",
      name: "Công ty B",
      taxCode: "0312345678",
      partnerType: "VENDOR",
    },
  },
];

/** Nạp sẵn dữ liệu vào cache để story không gọi API. */
const seededClient = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: Infinity } },
  });
  client.setQueryData(["v2-business-partner-links", "p1"], links);
  return client;
};

const meta: Meta<typeof BusinessPartnerLinksSection> = {
  title: "V2/Core/BusinessPartners/BusinessPartnerLinksSection",
  component: BusinessPartnerLinksSection,
  args: { partnerId: "p1" },
  decorators: [
    (Story) => (
      <QueryClientProvider client={seededClient()}>
        <Story />
      </QueryClientProvider>
    ),
  ],
};
export default meta;

type Story = StoryObj<typeof BusinessPartnerLinksSection>;

export const CanUpdate: Story = { args: { canUpdate: true } };

export const ReadOnly: Story = { args: { canUpdate: false } };
