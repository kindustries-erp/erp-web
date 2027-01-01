import type { Meta, StoryObj } from "@storybook/react";
import { V2ChatBubble } from "@/v2/shared/components/atoms";
import { V2QuestionChat } from "./V2QuestionChat";
import type { V2QuestionChatProps } from "./V2QuestionChat.type";

const meta: Meta<V2QuestionChatProps<string>> = {
  title: "V2/Templates/V2QuestionChat",
  component: V2QuestionChat<string>,
  args: {
    open: true,
    onOpenChange: () => {},
    title: "Hỏi đáp",
    launcherLabel: "Mở hỏi đáp",
    greeting: "Gõ câu hỏi của bạn.",
    placeholder: "Câu hỏi",
    sendLabel: "Gửi",
    busyLabel: "Đang tra",
    busy: false,
    onAsk: () => {},
    renderAnswer: (answer) => <V2ChatBubble>{answer}</V2ChatBubble>,
    entries: [
      { id: 0, question: "Câu một", query: "Câu một", answer: "Trả lời một" },
      { id: 1, question: "Câu hai", query: "Câu hai", error: "Chưa tra được" },
    ],
  },
};
export default meta;
type Story = StoryObj<V2QuestionChatProps<string>>;

export const Default: Story = {};
export const Busy: Story = {
  args: {
    busy: true,
    entries: [{ id: 0, question: "Câu một", query: "Câu một" }],
  },
};
export const English: Story = {
  args: {
    title: "Ask",
    greeting: "Type your question.",
    placeholder: "Question",
    sendLabel: "Send",
    entries: [],
  },
};
