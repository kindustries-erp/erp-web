import * as React from "react";
import {
  Check,
  ChevronDown,
  V2Button,
  V2Icon,
  V2Input,
  V2Text,
  V2Tooltip,
} from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2PopoverAlign, V2PopoverSide } from "@/v2/shared/types";
import { Popover, PopoverContent, PopoverTrigger } from "@/v2/shared/ui";
import type {
  V2FilterOperator,
  V2OperatorFilter,
} from "@/v2/shared/types/v2-table";
import { cn } from "@/v2/shared/utils/cn";
import { V2OperatorGuidePopover } from "./V2ColumnHeaderFilter.guide";
import {
  buildOperatorFilter,
  getDefaultOperator,
  getOperators,
  operatorNeedsRange,
  operatorNeedsValue,
  type V2OperatorGroup,
} from "./V2ColumnHeaderFilter.operators";

interface Props {
  group: V2OperatorGroup;
  /** Giá trị đang chờ áp dụng; null khi chưa có toán tử hiệu lực */
  value?: V2OperatorFilter | null;
  onChange: (filter: V2OperatorFilter | null) => void;
  /** Bỏ dòng tiêu đề, toán tử và giá trị nằm chung một hàng (drawer lọc) */
  inline?: boolean;
}

export const V2OperatorFilterField: React.FC<Props> = ({
  group,
  value,
  onChange,
  inline = false,
}) => {
  const { t } = useV2Translation();
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const [operator, setOperator] = React.useState<V2FilterOperator>(
    value?.operator ?? getDefaultOperator(group),
  );
  const [first, setFirst] = React.useState(value?.value ?? "");
  const [second, setSecond] = React.useState(value?.valueTo ?? "");
  const hadValue = React.useRef(Boolean(value));

  React.useEffect(() => {
    if (value) {
      setOperator(value.operator);
      setFirst(value.value);
      setSecond(value.valueTo ?? "");
    } else if (hadValue.current) {
      setOperator(getDefaultOperator(group));
      setFirst("");
      setSecond("");
    }
    hadValue.current = Boolean(value);
  }, [value, group]);

  const label = (op: V2FilterOperator) =>
    t(`v2.table.operators.${group}.${op}`, op);
  const hint = (op: V2FilterOperator) =>
    t(`v2.table.operatorHints.${group}.${op}`, "");
  const commit = (op = operator, a = first, b = second) =>
    onChange(buildOperatorFilter(op, a, b));
  const inputMode = group === "number" ? "decimal" : undefined;
  const operators = getOperators(group);

  return (
    <div
      className={
        inline
          ? "grid grid-cols-1 gap-1.5 sm:grid-cols-2"
          : "flex flex-col gap-1.5"
      }
    >
      {!inline && (
        <div className="flex items-center justify-between gap-1">
          <V2Text
            variant="caption"
            className="text-[10px] font-semibold uppercase tracking-wide"
          >
            {t("v2.table.advancedFilter", "Bộ lọc nâng cao")}
          </V2Text>
          <V2OperatorGuidePopover
            group={group}
            operators={operators}
            label={label}
            hint={hint}
          />
        </div>
      )}
      <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
        <PopoverTrigger asChild>
          <V2Button
            variant="outline"
            size="sm"
            className="w-full justify-between font-normal"
            rightIcon={<V2Icon icon={ChevronDown} size={14} />}
          >
            <V2Text variant="body-sm">{label(operator)}</V2Text>
          </V2Button>
        </PopoverTrigger>
        <PopoverContent
          align={V2PopoverAlign.START}
          className="z-[440] w-[var(--radix-popover-trigger-width)] overflow-hidden rounded-lg p-0"
        >
          {operators.map((op) => (
            <V2Tooltip
              key={op}
              content={hint(op)}
              side={V2PopoverSide.RIGHT}
              delayDuration={150}
              className="z-[470] max-w-xs"
            >
              <V2Button
                variant="ghost"
                className={cn(
                  "h-auto w-full justify-between rounded-none px-3 py-1.5 text-xs font-normal",
                  op === operator && "bg-primary/5 font-semibold text-primary",
                )}
                onClick={() => {
                  setOperator(op);
                  commit(op);
                  setPickerOpen(false);
                }}
              >
                <V2Text variant="body-sm">{label(op)}</V2Text>
                {op === operator && <V2Icon icon={Check} size={12} />}
              </V2Button>
            </V2Tooltip>
          ))}
        </PopoverContent>
      </Popover>
      {operatorNeedsValue(operator) && (
        <div className="flex items-center gap-1.5">
          <V2Input
            sizeVariant="sm"
            type="text"
            inputMode={inputMode}
            aria-label={t("v2.table.valueLabel", "Giá trị")}
            value={first}
            onChange={(e) => {
              setFirst(e.target.value);
              commit(operator, e.target.value, second);
            }}
          />
          {operatorNeedsRange(operator) && (
            <V2Input
              sizeVariant="sm"
              type="text"
              inputMode={inputMode}
              aria-label={t("v2.table.to", "Đến")}
              value={second}
              onChange={(e) => {
                setSecond(e.target.value);
                commit(operator, first, e.target.value);
              }}
            />
          )}
        </div>
      )}
    </div>
  );
};
