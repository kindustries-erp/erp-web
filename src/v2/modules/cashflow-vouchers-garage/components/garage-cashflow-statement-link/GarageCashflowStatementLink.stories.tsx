import type { Meta, StoryObj } from "@storybook/react";
import { garageCashflowKeys, type GarageStatementLinkDto } from "../../api";
import {
  storyVoucher,
  withSeededQueries,
} from "../../test/garageCashflow.story";
import {
  statementCandidates,
  statementLine,
  statementLink,
} from "../../test/statementLink.fixture";
import { GarageCashflowStatementLink } from "./GarageCashflowStatementLink";

const seeded = (link: GarageStatementLinkDto) => [
  withSeededQueries((client) => {
    client.setQueryData(
      garageCashflowKeys.statementLink(storyVoucher.id),
      link,
    );
    client.setQueryData(
      garageCashflowKeys.statementCandidates(storyVoucher.id, {
        search: "",
        page: 1,
        pageSize: 10,
      }),
      {
        items: statementCandidates,
        pagination: { page: 1, pageSize: 10, total: 3, totalPages: 1 },
      },
    );
  }),
];

const meta: Meta<typeof GarageCashflowStatementLink> = {
  title: "Modules/GarageCashflow/GarageCashflowStatementLink",
  component: GarageCashflowStatementLink,
  args: { voucher: storyVoucher, canUpdate: true },
};

export default meta;
type Story = StoryObj<typeof GarageCashflowStatementLink>;

export const NotLinked: Story = { decorators: seeded(statementLink()) };

export const Linked: Story = {
  decorators: seeded(statementLink({ linked: true, line: statementLine() })),
};

export const PurchaseOrderPayment: Story = {
  decorators: seeded(statementLink({ affectsPosting: true })),
};

export const ReadOnly: Story = {
  args: { canUpdate: false },
  decorators: seeded(statementLink()),
};
