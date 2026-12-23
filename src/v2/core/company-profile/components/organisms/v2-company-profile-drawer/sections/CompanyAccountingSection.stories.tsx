import * as React from "react";
import type { Meta, StoryObj } from "@storybook/react";
import "../../../../companyProfile.locale";
import type { V2AccountingRegime } from "../../../../domain/entities/company-profile.entity";
import { CompanyAccountingSection } from "./CompanyAccountingSection";

function SectionStory({ editing }: { editing: boolean }) {
  const [value, setValue] = React.useState<V2AccountingRegime>("TT133");
  return (
    <CompanyAccountingSection
      value={value}
      editing={editing}
      onChange={(_, next) => setValue(next)}
    />
  );
}

const meta: Meta<typeof SectionStory> = {
  title: "V2/Core/CompanyProfile/CompanyAccountingSection",
  component: SectionStory,
};
export default meta;

type Story = StoryObj<typeof SectionStory>;

/** Đang sửa: chọn TT133 (mặc định) hoặc TT200. */
export const Editing: Story = { args: { editing: true } };

/** Đang xem: hiện chế độ đã chọn dạng dòng thông tin. */
export const Viewing: Story = { args: { editing: false } };
