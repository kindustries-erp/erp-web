import * as React from "react";
import { Scale } from "lucide-react";
import { monthLabel } from "@/v2/core/attendance";
import { V2Text, V2Textarea } from "@/v2/shared/components/atoms";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { V2MonthPicker } from "@/v2/shared/components/molecules/v2-month-picker";
import { V2StandardDrawer } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { payrollApi } from "../api/payrollApi";
import { usePayrollAction } from "../api/payrollQueries";
import { SettingFields } from "../components/organisms/setting-panel/SettingFields";
import { SettingView } from "../components/organisms/setting-panel/SettingView";
import { bracketsOk } from "../domain/payroll.rules";
import type { PayrollSetting, StatutoryRules } from "../domain/payroll.types";
import { usePayrollText } from "../hooks/usePayrollText";

const NOTE_MAX = 1000;

export interface PayrollSettingDrawerProps {
  /** Bộ mức đang mở; khi thêm mới là bộ gần nhất để chép số. */
  row: PayrollSetting;
  isNew: boolean;
  period: string;
  canUpdate: boolean;
  onClose: () => void;
}

/** Một bộ mức pháp định: tỷ lệ bảo hiểm, trần sàn, thuế và tăng ca. */
export function PayrollSettingDrawer({
  row,
  isNew,
  period,
  canUpdate,
  onClose,
}: PayrollSettingDrawerProps) {
  const p = usePayrollText();
  const { t } = useV2Translation();
  const [month, setMonth] = React.useState(isNew ? period : row.effectiveFrom);
  const [rules, setRules] = React.useState<StatutoryRules>(row.rules);
  const [note, setNote] = React.useState(isNew ? "" : (row.note ?? ""));
  const [dirty, setDirty] = React.useState(false);
  const save = usePayrollAction(payrollApi.saveSetting, "setting", onClose);
  const change = (patch: Partial<StatutoryRules>) => {
    setDirty(true);
    setRules((prev) => ({ ...prev, ...patch }));
  };
  const valid = bracketsOk(rules.brackets);

  return (
    <V2StandardDrawer
      id="payroll-setting"
      open
      mode={canUpdate ? "edit" : "view"}
      confirmOnClose={dirty}
      onClose={onClose}
      icon={<Scale className="h-4 w-4" />}
      title={
        isNew
          ? p("settings.newTitle")
          : p("settings.title", { month: monthLabel(month) })
      }
      subtitle={canUpdate ? p("settings.saveHint") : undefined}
      layout="1-column"
      size="md"
      actions={[
        {
          label: t("v2.common.close", "Đóng"),
          variant: "outline",
          onClick: onClose,
        },
        ...(canUpdate
          ? [
              {
                label: t("v2.common.save", "Lưu"),
                primary: true,
                disabled: !valid || !(dirty || isNew) || save.isPending,
                loading: save.isPending,
                onClick: () =>
                  save.mutate({
                    effectiveFrom: month,
                    rules,
                    note: note.trim() || null,
                  }),
              },
            ]
          : []),
      ]}
    >
      {isNew && (
        <DrawerSection title={p("fields.effectiveFrom")}>
          <V2MonthPicker
            aria-label={p("fields.effectiveFrom")}
            value={month}
            onValueChange={setMonth}
          />
        </DrawerSection>
      )}
      {canUpdate ? (
        <SettingFields rules={rules} onChange={change} />
      ) : (
        <SettingView rules={rules} />
      )}
      <DrawerSection title={p("fields.note")}>
        {canUpdate ? (
          <V2Textarea
            aria-label={p("fields.note")}
            rows={3}
            maxLength={NOTE_MAX}
            value={note}
            onChange={(event) => {
              setDirty(true);
              setNote(event.target.value);
            }}
          />
        ) : (
          <V2Text as="p" variant="body-sm">
            {note || "—"}
          </V2Text>
        )}
      </DrawerSection>
    </V2StandardDrawer>
  );
}
