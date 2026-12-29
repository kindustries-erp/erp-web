import { Plus, Trash2 } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2NumberInput } from "@/v2/shared/components/atoms/v2-number-input";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import {
  V2DrawerLinesTable,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components/organisms/v2-drawer-lines-table";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import {
  V2_FIELD_ICON_BUTTON_CLASS,
  V2_FIELD_SIZE_CLASS,
} from "@/v2/shared/utils/v2FieldSize";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import "./V2PostingLinesEditor.locale";
import {
  addPostingLine,
  removePostingLine,
  totalsOf,
  updatePostingLine,
} from "./postingLines.helper";
import type { V2PostingLinesEditorProps } from "./V2PostingLinesEditor.type";

/** Bảng nhập bút toán Nợ/Có: chọn tài khoản, nhập Nợ hoặc Có cho từng dòng, và tổng cân bằng */
export function V2PostingLinesEditor({
  lines,
  accounts,
  onChange,
  disabled = false,
  autoBalance = false,
  extraColumn,
  className,
}: V2PostingLinesEditorProps) {
  const { t } = useV2Translation();
  const totals = totalsOf(lines);
  const labels = {
    account: t("v2.postingLines.account", "Tài khoản"),
    debit: t("v2.postingLines.debit", "Nợ"),
    credit: t("v2.postingLines.credit", "Có"),
    description: t("v2.postingLines.description", "Diễn giải dòng"),
  };
  const columns: V2DrawerLinesColumn[] = [
    { id: "index", header: "#", width: 36, align: "center" },
    { id: "account", header: labels.account, grow: true, minWidth: 220 },
    { id: "debit", header: labels.debit, width: 130, align: "right" },
    { id: "credit", header: labels.credit, width: 130, align: "right" },
    ...(extraColumn
      ? [{ id: "extra", header: extraColumn.header, width: 110 }]
      : []),
    {
      id: "description",
      header: labels.description,
      grow: true,
      minWidth: 180,
    },
    { id: "remove", header: "", width: 52, align: "center" },
  ];
  const patch = (id: string, value: Parameters<typeof updatePostingLine>[2]) =>
    onChange(updatePostingLine(lines, id, value));

  return (
    <div className={cn("space-y-2", className)}>
      <V2DrawerLinesTable
        ariaLabel={t("v2.postingLines.title", "Dòng hạch toán")}
        columns={columns}
        rows={lines}
        getRowKey={(line) => line.id}
        emptyLabel={t("v2.postingLines.empty", "Chưa có dòng hạch toán")}
        renderCell={(column, line, index) => {
          switch (column.id) {
            case "index":
              return index + 1;
            case "account":
              return (
                <V2Combobox
                  aria-label={labels.account}
                  options={accounts}
                  value={line.accountId || null}
                  placeholder={t(
                    "v2.postingLines.accountPlaceholder",
                    "Chọn tài khoản",
                  )}
                  onValueChange={(value) =>
                    patch(line.id, { accountId: value ?? "" })
                  }
                  disabled={disabled}
                />
              );
            case "debit":
            case "credit": {
              const side = column.id;
              return (
                <V2NumberInput
                  aria-label={labels[side]}
                  value={line[side] || null}
                  min={0}
                  disabled={disabled}
                  className={V2_FIELD_SIZE_CLASS}
                  onValueChange={(value) =>
                    patch(line.id, { [side]: value ?? 0 })
                  }
                />
              );
            }
            case "extra":
              return extraColumn?.render(line);
            case "description":
              return (
                <V2Input
                  aria-label={labels.description}
                  value={line.description}
                  disabled={disabled}
                  className={V2_FIELD_SIZE_CLASS}
                  onChange={(event) =>
                    patch(line.id, { description: event.target.value })
                  }
                />
              );
            default:
              return (
                <V2Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className={V2_FIELD_ICON_BUTTON_CLASS}
                  aria-label={t("v2.postingLines.removeLine", "Xóa dòng")}
                  disabled={disabled}
                  onClick={() => onChange(removePostingLine(lines, line.id))}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </V2Button>
              );
          }
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <V2Button
          type="button"
          variant="outline"
          size="xs"
          disabled={disabled}
          onClick={() => onChange(addPostingLine(lines, { autoBalance }))}
        >
          <Plus className="h-3.5 w-3.5" />
          {t("v2.postingLines.addLine", "Thêm dòng")}
        </V2Button>

        <div
          className={cn(
            "text-xs font-medium tabular-nums",
            totals.balanced ? "text-success" : "text-destructive",
          )}
        >
          {t("v2.postingLines.totalDebit", "Tổng Nợ")}:{" "}
          {formatAmount(totals.totalDebit)} ·{" "}
          {t("v2.postingLines.totalCredit", "Tổng Có")}:{" "}
          {formatAmount(totals.totalCredit)} ·{" "}
          {totals.balanced
            ? t("v2.postingLines.balanced", "Đã cân bằng")
            : t("v2.postingLines.unbalanced", "Chưa cân bằng")}
        </div>
      </div>
    </div>
  );
}
