import * as React from "react";
import { Eye, PanelRightOpen } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2CopyButton } from "@/v2/shared/components/atoms/v2-copy-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  AppTooltip,
  useEllipsisTooltip,
} from "@/v2/shared/components/atoms/v2-tooltip";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";

export interface V2TableTextProps {
  text: string;
  /** Hiện nút sao chép */
  enableCopy?: boolean;
  /** Cắt chữ dài và hiện tooltip đầy đủ */
  tooltip?: boolean;
  /** Bấm vào chính text (hiển thị dạng link) để mở chi tiết; icon vẫn hiện bình thường */
  onTextClick?: (event: React.MouseEvent) => void;
  /** Bản ghi chính: hiện icon con mắt để mở chi tiết */
  onDetailClick?: (event: React.MouseEvent) => void;
  /** Dữ liệu liên kết: hiện icon ngăn kéo để mở bản ghi liên quan */
  onDrawerClick?: (event: React.MouseEvent) => void;
  className?: string;
  /** Class màu/kiểu áp dụng trực tiếp lên chữ hiển thị (kể cả khi `onTextClick` render link). */
  textClassName?: string;
}

const ICON_BUTTON =
  "h-5 w-5 shrink-0 rounded text-muted-fg opacity-0 transition-opacity hover:bg-transparent hover:text-foreground focus-visible:opacity-100 group-hover/text:opacity-100";

export const V2TableText = React.memo(function V2TableText({
  text,
  enableCopy = false,
  tooltip = true,
  onTextClick,
  onDetailClick,
  onDrawerClick,
  className,
  textClassName,
}: V2TableTextProps) {
  const { t } = useV2Translation();
  const ellipsis = useEllipsisTooltip<HTMLElement>();

  const iconButton = (
    label: string,
    icon: React.ReactNode,
    onClick: (event: React.MouseEvent) => void,
  ) => (
    <V2Button
      variant="ghost"
      size="icon-xs"
      aria-label={label}
      title={label}
      className={ICON_BUTTON}
      onClick={(event) => {
        event.stopPropagation();
        onClick(event);
      }}
    >
      {icon}
    </V2Button>
  );

  return (
    <div
      className={cn(
        "group/text flex w-full min-w-0 items-center gap-1",
        className,
      )}
    >
      <AppTooltip
        content={text}
        side="bottom"
        disabled={!tooltip}
        open={ellipsis.open}
        onOpenChange={ellipsis.onOpenChange}
      >
        {onTextClick ? (
          <V2Button
            variant="link"
            size="xs"
            data-ellipsis-tooltip="true"
            className={cn(
              "h-auto min-w-0 justify-start overflow-hidden px-0 py-0.5 text-left font-medium no-underline hover:no-underline",
              textClassName,
            )}
            onClick={(event) => {
              event.stopPropagation();
              onTextClick(event);
            }}
          >
            <V2Text
              ref={ellipsis.targetRef}
              as="span"
              color="inherit"
              truncate
              className="min-w-0 text-[length:inherit] leading-[inherit] decoration-[1.5px] underline-offset-2 group-hover/text:underline hover:underline"
            >
              {text}
            </V2Text>
          </V2Button>
        ) : (
          <V2Text
            ref={ellipsis.targetRef}
            as="span"
            color="inherit"
            truncate
            data-ellipsis-tooltip="true"
            className={cn(
              "min-w-0 text-[length:inherit] leading-[inherit]",
              textClassName,
            )}
          >
            {text}
          </V2Text>
        )}
      </AppTooltip>
      {onDetailClick &&
        iconButton(
          t("v2.table.viewDetail", "Xem chi tiết"),
          <Eye className="h-3.5 w-3.5" />,
          onDetailClick,
        )}
      {onDrawerClick &&
        iconButton(
          t("v2.table.openDrawer", "Mở bản ghi liên kết"),
          <PanelRightOpen className="h-3.5 w-3.5" />,
          onDrawerClick,
        )}
      {enableCopy && (
        <V2CopyButton
          value={text}
          label={t("v2.table.copy", "Sao chép")}
          className={ICON_BUTTON}
        />
      )}
    </div>
  );
});
