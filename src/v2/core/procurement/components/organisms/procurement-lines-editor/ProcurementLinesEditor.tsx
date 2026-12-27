import * as React from "react";
import { Plus } from "lucide-react";
import {
  V2Button,
  V2Text,
  DrawerSection,
  V2DrawerLinesTable,
  type V2DrawerLinesColumn,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  emptyProcurementLine,
  type ProcurementLineFormValue,
} from "../../../form/procurementLine.form";
import {
  getProcurementLineColumns,
  type ProcurementLineColumn,
  type ProcurementLineColumnContext,
} from "./ProcurementLinesEditor.columns";
import {
  emptyAssetLine,
  type ProcurementAssetCategoryOption,
} from "../../../form/procurementLine.asset";
import { withAssetColumns } from "./ProcurementLinesEditor.columns.asset";
import {
  buildFooterCells,
  withReceivedColumns,
} from "./ProcurementLinesEditor.helper";

export interface ProcurementLinesEditorProps {
  lines: ProcurementLineFormValue[];
  onChange: (lines: ProcurementLineFormValue[]) => void;
  viewing: boolean;
  priceLabel: string;
  errorText?: string;
  title?: React.ReactNode;
  addButtonLabel?: string;
  /** Khóa thêm/xóa dòng (dòng do đề nghị mua điền sẵn). Vẫn sửa được nội dung dòng. */
  lockLines?: boolean;
  /** Đánh dấu cột Mã là bắt buộc (đơn mua Garage) */
  itemCodeRequired?: boolean;
  /** Thêm cột Đã nhận / Còn lại (đơn đã phát hành, chỉ xem) để theo dõi nhập nhiều đợt */
  showReceived?: boolean;
  /** Khóa mục lục của drawer (`DrawerSection.sectionKey`) */
  sectionKey?: string;
  /** Dòng hàng tùy chọn: xóa được cả dòng cuối */
  allowEmpty?: boolean;
  /** Có thì bảng dùng loại dòng tài sản và cột nhóm (đơn mua chung) */
  assetCategories?: ProcurementAssetCategoryOption[];
}

/** Bảng dòng chứng từ PR/PO chuẩn V2: dùng V2DrawerLinesTable (table-fixed, cuộn, header không xuống dòng). */
export function ProcurementLinesEditor({
  lines,
  onChange,
  viewing,
  priceLabel,
  errorText,
  title,
  addButtonLabel,
  lockLines = false,
  itemCodeRequired = false,
  showReceived = false,
  sectionKey,
  allowEmpty = false,
  assetCategories,
}: ProcurementLinesEditorProps) {
  const { t } = useV2Translation();
  const patch = (key: string, ch: Partial<ProcurementLineFormValue>) =>
    onChange(lines.map((l) => (l.key === key ? { ...l, ...ch } : l)));

  const typeOptions = [
    { value: "GOODS", label: t("v2.procurement.lines.goods", "Nhập kho") },
    { value: "SERVICE", label: t("v2.procurement.lines.service", "Dịch vụ") },
    { value: "EXPENSE", label: t("v2.procurement.lines.expense", "Dùng ngay") },
  ];
  const columns: ProcurementLineColumn[] = React.useMemo(
    () =>
      withAssetColumns(
        getProcurementLineColumns(priceLabel),
        assetCategories,
        viewing,
      ),
    [priceLabel, assetCategories, viewing],
  );

  const hideNote =
    viewing &&
    Boolean(assetCategories) &&
    !lines.some((l) => l.description.trim());
  const visibleColumns = React.useMemo(
    () =>
      withReceivedColumns(
        columns.filter(
          (col) =>
            (!viewing || !col.hideWhenViewing) &&
            // Đơn có cột nhóm tài sản đã rộng: khi xem, không dòng nào có ghi chú thì bỏ cột
            !(hideNote && col.id === "note") &&
            !(lockLines && col.id === "actions"),
        ),
        showReceived,
      ),
    [columns, viewing, lockLines, showReceived, hideNote],
  );
  const canEditLines = !viewing && !lockLines;

  const layoutColumns: V2DrawerLinesColumn[] = React.useMemo(
    () =>
      visibleColumns.map((col) => ({
        id: col.id,
        header: col.headerKey
          ? t(col.headerKey, col.defaultHeader)
          : col.defaultHeader,
        ...col.layout,
      })),
    [visibleColumns, t],
  );

  const footerCells = React.useMemo(
    () => buildFooterCells(lines, showReceived),
    [lines, showReceived],
  );

  const renderCell = (
    column: V2DrawerLinesColumn,
    line: ProcurementLineFormValue,
    index: number,
  ) => {
    const def = visibleColumns.find((col) => col.id === column.id);
    if (!def) return null;
    const context: ProcurementLineColumnContext = {
      line,
      index,
      viewing,
      priceLabel,
      canRemove: allowEmpty || lines.length > 1,
      typeOptions,
      onPatch: (ch) => patch(line.key, ch),
      onRemove: () => onChange(lines.filter((l) => l.key !== line.key)),
      t,
    };
    return def.renderCell(context);
  };

  return (
    <DrawerSection
      title={title ?? t("v2.procurement.sections.lines", "Dòng hàng")}
      count={lines.length}
      sectionKey={sectionKey}
      titleExtra={
        canEditLines && (
          <V2Button
            variant="outline"
            size="sm"
            onClick={() =>
              onChange([
                ...lines,
                assetCategories ? emptyAssetLine() : emptyProcurementLine(),
              ])
            }
          >
            <Plus className="w-3.5 h-3.5 mr-1" />
            {addButtonLabel ?? t("v2.procurement.lines.add", "Thêm dòng")}
          </V2Button>
        )
      }
    >
      <V2DrawerLinesTable<ProcurementLineFormValue>
        ariaLabel={t("v2.procurement.sections.lines", "Dòng hàng")}
        columns={layoutColumns.map((col) =>
          col.id === "itemCode" && itemCodeRequired && !viewing
            ? {
                ...col,
                header: (
                  <>
                    {col.header}
                    <V2Text as="span" className="text-destructive">
                      {" "}
                      *
                    </V2Text>
                  </>
                ),
              }
            : col,
        )}
        rows={lines}
        getRowKey={(line) => line.key}
        renderCell={renderCell}
        footerLabel={t("v2.common.total", "Tổng cộng") + ":"}
        footerCells={footerCells}
        emptyLabel={t(
          "v2.procurement.lines.empty",
          "Chưa có dòng hàng nào trong chứng từ",
        )}
      />

      {errorText && (
        <V2Text as="p" variant="body-sm" className="mt-2 text-destructive">
          {errorText}
        </V2Text>
      )}
    </DrawerSection>
  );
}
