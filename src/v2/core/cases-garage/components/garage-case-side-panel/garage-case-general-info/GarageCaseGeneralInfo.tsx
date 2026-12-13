import type * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseListItem } from "../../../cases";
import {
  buildGarageCaseGeneralRows,
  type GarageCaseGeneralHeaderEdit,
} from "./GarageCaseGeneralInfo.rows";

/** Thông tin chung và ghi chú ERP của phiếu, kèm ô đổi trạng thái & sửa 9 field chung trong edit mode. */
export function GarageCaseGeneralInfo({
  record,
  notesField,
  statusSlot,
  compact = false,
  headerEdit,
  hideCustomer = false,
  hideVehicle = false,
}: {
  record: GarageCaseListItem;
  /** Chế độ sửa: ô ghi chú thay cho dòng ghi chú chỉ xem. */
  notesField?: React.ReactNode;
  /** Ô đổi trạng thái thay cho text chỉ xem ở dòng Trạng thái. */
  statusSlot?: React.ReactNode;
  /** Ẩn các trường trùng lặp với Thông tin phiếu (tùy chọn). */
  compact?: boolean;
  /** Khi đang sửa trên drawer chi tiết: cho sửa luôn các field cố vấn/ngày/chẩn đoán ngay trong section này. */
  headerEdit?: GarageCaseGeneralHeaderEdit;
  /** Ẩn các field khách hàng đã gom sang section Thông tin khách hàng ở tab Chi tiết. */
  hideCustomer?: boolean;
  /** Ẩn các field xe đã gom sang section Thông tin xe ở tab Chi tiết. */
  hideVehicle?: boolean;
}) {
  const { t } = useV2Translation();
  const hasSource = Boolean(
    record.customerSourceName || record.customerSourceCode,
  );
  return (
    <DrawerSection
      title={t("v2.garageCaseSidePanel.general.title", "Thông tin chung")}
    >
      <V2DrawerRowList
        rows={buildGarageCaseGeneralRows(
          t,
          record,
          statusSlot,
          compact,
          headerEdit,
          hideCustomer,
          hideVehicle,
        ).filter((row) => !notesField || row.key !== "internalNotes")}
      />
      {hasSource && (
        <V2Text variant="caption" color="muted">
          {t(
            "v2.garageCaseSidePanel.general.sourceHint",
            "Đồng bộ từ KGara, không sửa được",
          )}
        </V2Text>
      )}
      {notesField}
    </DrawerSection>
  );
}
