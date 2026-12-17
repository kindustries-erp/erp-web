import * as React from "react";
import { ChevronDown, Plus, Square, CheckSquare } from "lucide-react";
import {
  V2Badge,
  V2Button,
  V2Dropdown,
  V2Icon,
  V2Stack,
  V2Text,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { GarageCaseListItem } from "../../../cases";
import type { GarageCaseColumnContext } from "../GarageCaseColumns.type";
import { isCaseDebtRuleLocked } from "../garageCaseClassification.helper";

export interface GarageCaseExclusionCellProps {
  item: GarageCaseListItem;
  canUpdate: boolean;
  saving?: boolean;
  onChange: GarageCaseColumnContext["onChangeConfig"];
}

type RuleKey = "excludeFromReports" | "excludeFromDebt";

/** Hai quy tắc loại trừ (báo cáo, công nợ), bật tắt ngay trên dòng. */
export function GarageCaseExclusionCell({
  item,
  canUpdate,
  saving,
  onChange,
}: GarageCaseExclusionCellProps) {
  const { t } = useV2Translation();
  const [activated, setActivated] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const debtLocked = isCaseDebtRuleLocked(item);
  const rules: { key: RuleKey; short: string; label: string }[] = [
    {
      key: "excludeFromReports",
      short: t("v2.garageCases.exclusion.reportsShort", "Báo cáo"),
      label: t("v2.garageCases.exclusion.reports", "Không tính vào báo cáo"),
    },
    {
      key: "excludeFromDebt",
      short: t("v2.garageCases.exclusion.debtShort", "Công nợ"),
      label: t("v2.garageCases.exclusion.debt", "Không theo dõi công nợ"),
    },
  ];
  const active = rules.filter((rule) => item[rule.key]);
  const title = active.map((rule) => rule.label).join(", ") || undefined;

  const trigger = (
    <V2Button
      type="button"
      variant="outline"
      size="xs"
      title={title}
      aria-label={t(
        "v2.garageCases.columns.exclusionRules",
        "Quy tắc loại trừ",
      )}
      disabled={!canUpdate}
      isLoading={saving}
      className={cn(
        "max-w-full gap-1",
        !active.length && "border-dashed text-muted-fg",
      )}
      onClick={(event) => {
        event.stopPropagation();
        if (!activated) {
          setActivated(true);
          setOpen(true);
        }
      }}
    >
      {active.length ? (
        active.map((rule) => (
          <V2Badge key={rule.key} variant="warning" size="xs">
            {rule.short}
          </V2Badge>
        ))
      ) : (
        <V2Stack className="flex-row items-center gap-1">
          <V2Icon icon={Plus} size={10} />
          <V2Text as="span" variant="caption" color="inherit">
            {t("v2.garageCases.exclusion.empty", "Quy tắc")}
          </V2Text>
        </V2Stack>
      )}
      {canUpdate && <V2Icon icon={ChevronDown} size={10} />}
    </V2Button>
  );
  if (!canUpdate || !activated) return trigger;

  return (
    <V2Dropdown
      align="center"
      open={open}
      onOpenChange={setOpen}
      title={t("v2.garageCases.columns.exclusionRules", "Quy tắc loại trừ")}
      trigger={trigger}
      items={rules.map((rule) => {
        const locked = rule.key === "excludeFromDebt" && debtLocked;
        return {
          key: rule.key,
          label: rule.label,
          icon: (
            <V2Icon icon={item[rule.key] ? CheckSquare : Square} size={14} />
          ),
          disabled: locked || saving,
          disabledReason: locked
            ? t(
                "v2.garageCases.exclusion.ojDebtLocked",
                "Xe ngoài theo hóa đơn đầu ra",
              )
            : undefined,
          onClick: () => onChange(item, { [rule.key]: !item[rule.key] }),
        };
      })}
    />
  );
}
