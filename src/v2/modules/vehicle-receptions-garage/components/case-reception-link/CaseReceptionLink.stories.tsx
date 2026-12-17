import type { Meta, StoryObj } from "@storybook/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReceptionListItem } from "@/v2/core/vehicle-receptions";
import { receptionDetail } from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import { receptionKeys } from "../../api/queries/useVehicleReceptionQueries";
import { CaseReceptionLink } from "./CaseReceptionLink";

const CASE_ID = "case-1";

/** Nạp sẵn cache để story không gọi API. */
const clientWith = (items: ReceptionListItem[]) => {
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Infinity } },
  });
  client.setQueryData(receptionKeys.list({ caseId: CASE_ID }), items);
  return client;
};

interface DemoProps {
  items: ReceptionListItem[];
  editing?: boolean;
}

const Demo = ({ items, editing }: DemoProps) => (
  <QueryClientProvider client={clientWith(items)}>
    <CaseReceptionLink caseId={CASE_ID} editing={editing} />
  </QueryClientProvider>
);

const meta: Meta<typeof Demo> = {
  title: "Modules/VehicleReceptionsGarage/CaseReceptionLink",
  component: Demo,
  args: { items: [receptionDetail({ caseId: CASE_ID })] },
};

export default meta;
type Story = StoryObj<typeof Demo>;

export const Linked: Story = {};

export const Editing: Story = { args: { editing: true } };

export const NotLinked: Story = { args: { items: [] } };
