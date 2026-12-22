import * as React from "react";
import { Info, Lightbulb } from "lucide-react";
import {
  V2AlertBanner,
  V2AlertBannerTone,
  V2Badge,
  V2InfoHint,
  V2Text,
} from "@/v2/shared/components";
import "../../../reconciliation.locale";
import type { ReconciliationReviewMessage } from "../../../domain/types/reconciliationReview.types";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import type { ReconciliationReviewMessagesProps } from "./ReconciliationReviewMessages.type";

const COLOR = {
  ERROR: "destructive",
  WARNING: "warning",
  INFO: "muted",
} as const;

const Hint: React.FC<{ hint: string }> = ({ hint }) => {
  const text = useReconciliationText();
  return (
    <div className="flex items-start gap-1.5 pl-1">
      <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-fg" />
      <V2Text variant="caption" color="muted">
        {text("review.hint")}: {hint}
      </V2Text>
    </div>
  );
};

const FullMessage: React.FC<{ message: ReconciliationReviewMessage }> = ({
  message,
}) => (
  <div className="flex flex-col gap-1">
    {message.level === "INFO" ? (
      <div className="flex items-start gap-1.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted-fg" />
        <V2Text variant="body-sm">{message.text}</V2Text>
      </div>
    ) : (
      <V2AlertBanner
        className="p-3"
        tone={
          message.level === "ERROR"
            ? V2AlertBannerTone.DESTRUCTIVE
            : V2AlertBannerTone.WARNING
        }
      >
        {message.text}
      </V2AlertBanner>
    )}
    {message.hint && <Hint hint={message.hint} />}
  </div>
);

/** Lỗi, cảnh báo, thông tin của một dòng file, kèm gợi ý sửa. */
export const ReconciliationReviewMessages: React.FC<
  ReconciliationReviewMessagesProps
> = ({ messages, compact }) => {
  const text = useReconciliationText();
  if (!messages.length) return null;
  if (!compact) {
    return (
      <div className="flex flex-col gap-2">
        {messages.map((m, i) => (
          <FullMessage key={i} message={m} />
        ))}
      </div>
    );
  }
  const [first] = messages;
  return (
    <div className="flex min-w-0 items-center gap-1">
      <V2Text variant="body-sm" color={COLOR[first.level]} truncate>
        {first.text}
      </V2Text>
      {first.hint && (
        <V2InfoHint
          content={first.hint}
          ariaLabel={text("review.hintAria")}
          title={text("review.hint")}
        />
      )}
      {messages.length > 1 && (
        <V2Badge size="xs" variant="outline">
          {text("review.more", { count: messages.length - 1 })}
        </V2Badge>
      )}
    </div>
  );
};
