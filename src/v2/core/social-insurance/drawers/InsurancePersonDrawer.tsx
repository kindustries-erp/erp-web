import * as React from "react";
import { ShieldCheck } from "lucide-react";
import type { SheetKey } from "@/v2/core/attendance";
import { payMoney } from "@/v2/core/payroll";
import {
  V2Badge,
  V2Button,
  V2Input,
  V2Text,
  V2Textarea,
} from "@/v2/shared/components/atoms";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { V2DrawerLinesTable } from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import { V2StandardDrawer } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { insuranceApi } from "../api/insuranceApi";
import { useInsuranceAction } from "../api/insuranceQueries";
import type { InsuranceRow } from "../domain/insurance.types";
import { useInsuranceText } from "../hooks/useInsuranceText";

const NOTE_MAX = 500;
const CODE = /^\d{10}$/;

export interface InsurancePersonDrawerProps {
  sheet: SheetKey;
  row: InsuranceRow;
  hasC12: boolean;
  canUpdate: boolean;
  onClose: () => void;
}

/** Một người: số ERP cạnh số C12, mã số BHXH và ghi chú xử lý. */
export function InsurancePersonDrawer({
  sheet,
  row,
  hasC12,
  canUpdate,
  onClose,
}: InsurancePersonDrawerProps) {
  const s = useInsuranceText();
  const { t } = useV2Translation();
  const [code, setCode] = React.useState(row.code ?? "");
  const [note, setNote] = React.useState(row.note ?? "");
  const saveCode = useInsuranceAction(
    () => insuranceApi.saveCode(sheet, row.employeeId!, code.trim()),
    "code",
  );
  const saveNote = useInsuranceAction(
    () => insuranceApi.saveNote(sheet, row.key, note.trim() || null),
    "note",
    onClose,
  );
  const badCode = code.trim() !== "" && !CODE.test(code.trim());
  const editCode = canUpdate && row.employeeId !== null;
  const editNote = canUpdate && hasC12;
  const money = (value: number | null) =>
    value === null ? "—" : payMoney(value);
  return (
    <V2StandardDrawer
      id="insurance-person"
      open
      mode={canUpdate ? "edit" : "view"}
      confirmOnClose={editNote && note !== (row.note ?? "")}
      onClose={onClose}
      icon={<ShieldCheck className="h-4 w-4" />}
      title={row.fullName}
      subtitle={row.employeeCode ?? undefined}
      layout="1-column"
      size="md"
      actions={[
        {
          label: t("v2.common.close", "Đóng"),
          variant: "outline",
          onClick: onClose,
        },
        ...(editNote
          ? [
              {
                label: t("v2.common.save", "Lưu"),
                primary: true,
                disabled: note === (row.note ?? "") || saveNote.isPending,
                loading: saveNote.isPending,
                onClick: () => saveNote.mutate(undefined),
              },
            ]
          : []),
      ]}
    >
      <DrawerSection title={s("person.compare")}>
        {row.status && (
          <V2Badge
            className="mb-2"
            variant={row.status === "MATCH" ? "success" : "destructive"}
          >
            {s(`status.${row.status}`)}
          </V2Badge>
        )}
        <V2DrawerLinesTable
          ariaLabel={s("person.compare")}
          columns={[
            { id: "label", header: s("person.line"), grow: true, wrap: true },
            { id: "erp", header: s("person.erp"), width: 96, align: "right" },
            { id: "c12", header: s("fields.c12"), width: 96, align: "right" },
          ]}
          rows={[
            { id: "base", erp: row.base, c12: row.c12Base },
            { id: "employeePart", erp: row.employee, c12: null },
            { id: "employer", erp: row.employer, c12: null },
            { id: "total", erp: row.total, c12: row.c12Amount },
          ]}
          getRowKey={(line) => line.id}
          renderCell={(column, line) =>
            column.id === "label"
              ? s(`fields.${line.id}`)
              : money(column.id === "erp" ? line.erp : line.c12)
          }
        />
      </DrawerSection>
      <DrawerSection title={s("fields.code")}>
        {editCode ? (
          <div className="space-y-1">
            <div className="flex gap-2">
              <V2Input
                aria-label={s("fields.code")}
                inputMode="numeric"
                maxLength={10}
                value={code}
                onChange={(event) => setCode(event.target.value)}
              />
              <V2Button
                size="sm"
                variant="outline"
                disabled={badCode || code.trim() === (row.code ?? "")}
                isLoading={saveCode.isPending}
                onClick={() => saveCode.mutate(undefined)}
              >
                {s("person.saveCode")}
              </V2Button>
            </div>
            <V2Text
              as="p"
              variant="helper"
              color={badCode ? "destructive" : "muted"}
            >
              {s(badCode ? "person.codeError" : "person.codeHint")}
            </V2Text>
          </div>
        ) : (
          <V2Text as="p" variant="body-sm">
            {row.code ?? "—"}
          </V2Text>
        )}
      </DrawerSection>
      {hasC12 && (
        <DrawerSection title={s("fields.note")}>
          {editNote ? (
            <V2Textarea
              aria-label={s("fields.note")}
              placeholder={s("person.noteHint")}
              rows={3}
              maxLength={NOTE_MAX}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          ) : (
            <V2Text as="p" variant="body-sm">
              {row.note ?? "—"}
            </V2Text>
          )}
        </DrawerSection>
      )}
    </V2StandardDrawer>
  );
}
