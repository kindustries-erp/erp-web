import type * as React from "react";
import { V2Button, V2ChatBubble, V2Text } from "@/v2/shared/components/atoms";
import type { V2ChatChoicesProps } from "./V2ChatChoices.type";

/** Danh sách lựa chọn trong khung chat: câu dẫn và mỗi lựa chọn một nút. */
export const V2ChatChoices: React.FC<V2ChatChoicesProps> = ({
  message,
  choices,
  disabled,
}) => (
  <>
    <V2ChatBubble>{message}</V2ChatBubble>
    <V2ChatBubble plain>
      <div className="flex flex-col gap-2">
        {choices.map((c) => (
          <V2Button
            key={c.key}
            variant="outline"
            fullWidth
            disabled={disabled}
            data-testid="v2-chat-choice"
            onClick={c.onSelect}
            className="h-auto min-h-11 justify-start py-2 text-left whitespace-normal"
          >
            <span className="flex min-w-0 flex-col">
              <V2Text as="span" className="text-sm font-medium tabular-nums">
                {c.label}
              </V2Text>
              {c.description && (
                <V2Text as="span" className="text-xs break-words text-muted-fg">
                  {c.description}
                </V2Text>
              )}
            </span>
          </V2Button>
        ))}
      </div>
    </V2ChatBubble>
  </>
);
V2ChatChoices.displayName = "V2ChatChoices";
