import type { Meta, StoryObj } from "@storybook/react";
import "../../../garageCases.locale";
import { GarageQuoteLetterhead } from "../garage-quote-letterhead";
import { caseDetail, caseLine } from "../mocks/garageQuote.fixture";
import { GarageQuoteDocument } from "./GarageQuoteDocument";

const meta: Meta<typeof GarageQuoteDocument> = {
  title: "Core/CasesGarage/GarageQuoteDocument",
  component: GarageQuoteDocument,
};

export default meta;

type Story = StoryObj<typeof GarageQuoteDocument>;

export const WithLetterhead: Story = {
  args: {
    record: caseDetail({
      services: [caseLine(), caseLine({ id: "2", productTypeCode: "DV" })],
    }),
    letterhead: (
      <GarageQuoteLetterhead
        companyName="Công ty mẫu"
        taxCode="0300000000"
        address="1 Đường Mẫu"
        phone="0900000000"
      />
    ),
  },
};
export const ManualCase: Story = {
  args: { record: caseDetail({ quoteDetail: null }) },
};
