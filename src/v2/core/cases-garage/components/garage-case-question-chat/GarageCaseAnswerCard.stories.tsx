import type { Meta, StoryObj } from "@storybook/react";
import "../../garageCases.locale";
import { GarageCaseAnswerCard } from "./GarageCaseAnswerCard";
import { answerCase } from "./garageCaseQuestion.fixtures";

const meta: Meta<typeof GarageCaseAnswerCard> = {
  title: "Core/CasesGarage/GarageCaseAnswerCard",
  component: GarageCaseAnswerCard,
  args: { item: answerCase(), onOpenCase: () => {} },
};
export default meta;
type Story = StoryObj<typeof GarageCaseAnswerCard>;

export const Default: Story = {};
export const Insured: Story = {
  args: {
    item: answerCase({
      status: "COMPLETED",
      statusName: "Kết thúc",
      completedAt: "2026-12-20T03:00:00.000Z",
      insurerName: "Bảo hiểm mẫu",
      customerAmount: 2_500_000,
      insurerAmount: 10_000_000,
      outstandingAmount: 10_500_000,
    }),
  },
};
