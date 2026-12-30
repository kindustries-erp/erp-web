import * as React from "react";
import { MessageCircleQuestion } from "lucide-react";
import { V2ChatBubble, V2TypingIndicator } from "@/v2/shared/components/atoms";
import { V2ChatComposer } from "@/v2/shared/components/molecules/v2-chat-composer";
import { V2FloatingChat } from "@/v2/shared/components/organisms/v2-floating-chat";
import type { V2QuestionChatProps } from "./V2QuestionChat.type";

/** Chat nổi dạng hỏi đáp: lời chào, câu hỏi, thẻ trả lời, lỗi và ô soạn. */
export function V2QuestionChat<TAnswer>({
  entries,
  busy,
  onAsk,
  renderAnswer,
  greeting,
  placeholder,
  sendLabel,
  busyLabel,
  launcherIcon = <MessageCircleQuestion className="h-5 w-5" />,
  ...chat
}: V2QuestionChatProps<TAnswer>) {
  const answered = entries.filter((e) => e.answer || e.error).length;
  return (
    <V2FloatingChat
      {...chat}
      launcherIcon={launcherIcon}
      scrollKey={entries.length + answered}
      footer={
        <V2ChatComposer
          onSend={(text) => onAsk(text)}
          disabled={busy}
          placeholder={placeholder}
          attachLabel=""
          sendLabel={sendLabel}
        />
      }
    >
      <V2ChatBubble>{greeting}</V2ChatBubble>
      {entries.map((entry) => (
        <React.Fragment key={entry.id}>
          <V2ChatBubble role="user">{entry.question}</V2ChatBubble>
          {entry.answer && renderAnswer(entry.answer, entry)}
          {entry.error && (
            <V2ChatBubble
              aria-live="assertive"
              className="border-destructive text-destructive"
            >
              {entry.error}
            </V2ChatBubble>
          )}
        </React.Fragment>
      ))}
      {busy && <V2TypingIndicator label={busyLabel} />}
    </V2FloatingChat>
  );
}
V2QuestionChat.displayName = "V2QuestionChat";
