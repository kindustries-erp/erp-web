import type * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseListItem } from "../../../cases";
import { buildGarageCaseGeneralRows } from "./GarageCaseGeneralInfo.rows";

/** Thông tin chung và ghi chú ERP của phiếu, chỉ xem. */
export function GarageCaseGeneralInfo({
  record,
  notesField,
}: {
  record: GarageCaseListItem;
  /** Chế độ sửa: ô ghi chú thay cho dòng ghi chú chỉ xem. */
  notesField?: React.ReactNode;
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
        rows={buildGarageCaseGeneralRows(t, record).filter(
          (row) => !notesField || row.key !== "internalNotes",
        )}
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
