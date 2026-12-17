import * as React from "react";
import {
  AlertCircle,
  V2Button,
  V2Icon,
  V2Text,
} from "@/v2/shared/components/atoms";
import { V2Popover } from "@/v2/shared/components/molecules/v2-popover";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2PopoverAlign, V2PopoverSide } from "@/v2/shared/types";
import type { V2FilterOperator } from "@/v2/shared/types/v2-table";
import type { V2OperatorGroup } from "./V2ColumnHeaderFilter.operators";

interface Props {
  group: V2OperatorGroup;
  operators: V2FilterOperator[];
  label: (op: V2FilterOperator) => string;
  hint: (op: V2FilterOperator) => string;
}

/** Popover hướng dẫn cách dùng và toàn bộ toán tử của Bộ lọc nâng cao. */
export const V2OperatorGuidePopover: React.FC<Props> = ({
  operators,
  label,
  hint,
}) => {
  const { t } = useV2Translation();

  const content = (
    <div className="flex flex-col gap-2.5 text-xs leading-relaxed text-foreground">
      <div className="flex flex-col gap-1">
        <V2Text variant="caption" weight="semibold" color="muted">
          {t("v2.table.advancedFilterGuide.howToTitle", "Cách sử dụng")}
        </V2Text>
        <ol className="list-decimal space-y-1 pl-4 text-xs text-foreground">
          <li>{t("v2.table.advancedFilterGuide.step1")}</li>
          <li>{t("v2.table.advancedFilterGuide.step2")}</li>
          <li>{t("v2.table.advancedFilterGuide.step3")}</li>
        </ol>
      </div>
      <div className="flex flex-col gap-1 border-t border-border-light pt-2">
        <V2Text variant="caption" weight="semibold" color="muted">
          {t("v2.table.advancedFilterGuide.examplesTitle", "Ví dụ minh họa")}
        </V2Text>
        <ul className="list-disc space-y-1 pl-4 text-xs text-muted-fg">
          {operators.map((op) => (
            <li key={op}>
              <V2Text as="span" variant="body-sm" weight="medium">
                {label(op)}:
              </V2Text>{" "}
              {hint(op)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  return (
    <V2Popover
      glass
      side={V2PopoverSide.RIGHT}
      align={V2PopoverAlign.END}
      className="z-[460] max-h-80 w-80 overflow-y-auto p-3"
      title={t("v2.table.advancedFilterHintTitle", "Hướng dẫn bộ lọc nâng cao")}
      content={content}
      trigger={
        <V2Button
          type="button"
          variant="ghost"
          aria-label={t(
            "v2.table.advancedFilterHintTitle",
            "Hướng dẫn bộ lọc nâng cao",
          )}
          className="h-5 w-5 shrink-0 rounded-full p-0 text-muted-fg hover:text-foreground"
        >
          <V2Icon icon={AlertCircle} size={13} aria-hidden />
        </V2Button>
      }
    />
  );
};
