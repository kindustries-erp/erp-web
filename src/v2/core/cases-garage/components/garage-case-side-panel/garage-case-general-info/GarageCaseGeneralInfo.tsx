import type * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseListItem } from "../../../cases";
import type { GarageCaseHeaderKey } from "../../garage-case-entry/garageCaseEntryHeader.helper";
import { withEditLayout } from "./GarageCaseGeneralInfo.dates";
import {
  buildGarageCaseGeneralRows,
  type GarageCaseGeneralHeaderEdit,
} from "./GarageCaseGeneralInfo.rows";
import "../../garage-case-completion-note/garageCaseCompletionNote.locale";

/** Các field đã hiển thị trong Thông tin chung: ẩn khỏi section Thông tin xe trên drawer chi tiết để không trùng. */
export const GARAGE_CASE_GENERAL_HEADER_KEYS: ReadonlySet<GarageCaseHeaderKey> =
  new Set([
    "advisorName",
    "issuedAt",
    "receivedAt",
    "startedAt",
    "expectedCompletionAt",
    "completedAt",
    "deliveredAt",
  ]);

/** Thông tin chung và ghi chú ERP của phiếu, kèm ô đổi trạng thái & sửa 9 field chung trong edit mode. */
export function GarageCaseGeneralInfo({
  record,
  editing = false,
  notesField,
  completionNoteField,
  caseCodeField,
  branchField,
  statusSlot,
  receptionSlot,
  compact = false,
  headerEdit,
  hideCustomer = false,
  hideVehicle = false,
  hideAdvisor = false,
}: {
  record: GarageCaseListItem;
  /** Chế độ sửa: căn đều chiều rộng các ô nhập liệu và căn phải. */
  editing?: boolean;
  /** Chế độ sửa: ô ghi chú thay cho dòng ghi chú chỉ xem. */
  notesField?: React.ReactNode;
  /** Chế độ sửa: ô ghi chú sửa chữa (in ở báo giá) thay cho dòng chỉ xem. */
  completionNoteField?: React.ReactNode;
  /** Chế độ tạo mới: ô nhập Số chứng từ thay cho text chỉ xem. */
  caseCodeField?: React.ReactNode;
  /** Chế độ tạo mới: ô chọn chi nhánh thay cho tên chi nhánh chỉ xem, ngay dưới Số chứng từ. */
  branchField?: React.ReactNode;
  /** Ô đổi trạng thái thay cho text chỉ xem ở dòng Trạng thái. */
  statusSlot?: React.ReactNode;
  /** Phiếu tiếp nhận đã gắn, hiện ngay dưới Số chứng từ; nơi dùng ghép vào, bỏ trống thì không có dòng này. */
  receptionSlot?: React.ReactNode;
  /** Ẩn các trường trùng lặp với Thông tin phiếu (tùy chọn). */
  compact?: boolean;
  /** Khi đang sửa trên drawer chi tiết: cho sửa luôn các field cố vấn/ngày/chẩn đoán ngay trong section này. */
  headerEdit?: GarageCaseGeneralHeaderEdit;
  /** Ẩn các field khách hàng đã gom sang section Thông tin khách hàng ở tab Chi tiết. */
  hideCustomer?: boolean;
  /** Ẩn các field xe đã gom sang section Thông tin xe ở tab Chi tiết. */
  hideVehicle?: boolean;
  /** Ẩn Cố vấn dịch vụ khi đã có ở cột Thông tin báo giá. */
  hideAdvisor?: boolean;
}) {
  const { t } = useV2Translation();
  const hasSource = Boolean(
    record.customerSourceName || record.customerSourceCode,
  );
  const rows = buildGarageCaseGeneralRows(
    t,
    record,
    statusSlot,
    compact,
    headerEdit,
    hideCustomer,
    hideVehicle,
    editing,
    notesField,
    caseCodeField,
  ).flatMap((row) =>
    hideAdvisor && row.key === "advisorName"
      ? []
      : // Form tạo phiếu chỉ có ô ghi chú nội bộ: chưa hoàn thành nên không hiện dòng ghi chú sửa chữa.
        row.key === "internalNotes" && (completionNoteField || !notesField)
        ? [
            row,
            withEditLayout(
              {
                key: "completionNote",
                label: t(
                  "v2.garageCaseCompletionNote.label",
                  "Ghi chú sửa chữa",
                ),
                value: completionNoteField ?? (record.completionNote || "—"),
                multiline: 3,
              },
              Boolean(completionNoteField),
            ),
          ]
        : row.key === "caseCode"
          ? [
              row,
              withEditLayout(
                {
                  key: "branch",
                  label: t(
                    "v2.garageCaseSidePanel.general.branch",
                    "Chi nhánh",
                  ),
                  value: branchField ?? (record.branchName || "—"),
                },
                Boolean(branchField),
              ),
              ...(receptionSlot
                ? [
                    {
                      key: "reception",
                      label: t(
                        "v2.garageCaseSidePanel.general.reception",
                        "Phiếu tiếp nhận",
                      ),
                      value: receptionSlot,
                    },
                  ]
                : []),
            ]
          : [row],
  );
  return (
    <DrawerSection
      title={t("v2.garageCaseSidePanel.general.title", "Thông tin chung")}
    >
      <V2DrawerRowList rows={rows} />
      {hasSource && (
        <V2Text variant="caption" color="muted">
          {t(
            "v2.garageCaseSidePanel.general.sourceHint",
            "Đồng bộ từ KGara, không sửa được",
          )}
        </V2Text>
      )}
    </DrawerSection>
  );
}
