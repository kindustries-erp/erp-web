import type { Meta, StoryObj } from "@storybook/react";
import { garageCashflowKeys } from "../../api";
import "../../garageCashflow.locale";
import { storyCases, withSeededQueries } from "../../test/garageCashflow.story";
import { GarageCashflowCasePicker } from "./GarageCashflowCasePicker";

/** Nạp sẵn kết quả tìm rỗng (danh sách gợi ý đầu tiên); gõ từ khóa mới sẽ gọi API thật. */
const meta: Meta<typeof GarageCashflowCasePicker> = {
  title: "Modules/GarageCashflow/GarageCashflowCasePicker",
  component: GarageCashflowCasePicker,
  decorators: [
    withSeededQueries((client) =>
      client.setQueryData(
        [...garageCashflowKeys.all, "case-lookup", ""],
        storyCases,
      ),
    ),
  ],
  args: { value: null, onChange: () => undefined },
};

export default meta;
type Story = StoryObj<typeof GarageCashflowCasePicker>;

export const Empty: Story = {};

export const Selected: Story = { args: { value: storyCases[0] } };

export const Disabled: Story = {
  args: { value: storyCases[0], disabled: true },
};
