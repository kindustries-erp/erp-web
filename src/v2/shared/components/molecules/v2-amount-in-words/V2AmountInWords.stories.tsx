import type { Meta, StoryObj } from "@storybook/react";
import { V2AmountInWords } from "./V2AmountInWords";

const meta: Meta<typeof V2AmountInWords> = {
  title: "Components/Molecules/V2AmountInWords",
  component: V2AmountInWords,
  tags: ["autodocs"],
  args: { value: 15000000 },
};

export default meta;
type Story = StoryObj<typeof V2AmountInWords>;

/** Số tiền ngắn: một dòng, nhãn "Bằng chữ:" in đậm. Chữ theo locale đang chọn (vi/en). */
export const Default: Story = {};

/** Số tiền dài xuống nhiều dòng (khoảng dòng `leading-snug`). */
export const LongAmount: Story = { args: { value: 8273625 } };

/** Số tiền nhập dạng chuỗi từ ô nhập. */
export const StringValue: Story = { args: { value: "120000" } };

/** 0 hoặc rỗng: không hiện gì. */
export const Empty: Story = { args: { value: 0 } };
