import * as React from "react";
import type { GarageCaseListItem } from "@/v2/core/cases-garage";
import {
  GarageCaseEinvoiceModal,
  type GarageCaseEinvoiceTarget,
} from "../components/garage-case-einvoice-panel";

/** Hộp hóa đơn nháp Viettel mở từ menu dòng: hàm mở theo phiếu và overlay để ghép vào trang. */
export function useGarageCaseEinvoiceModal() {
  const [target, setTarget] = React.useState<GarageCaseEinvoiceTarget | null>(
    null,
  );
  const onOpenEinvoice = React.useCallback(
    (item: GarageCaseListItem) =>
      setTarget({
        caseId: item.id,
        caseCode: item.caseCode,
        licensePlate: item.licensePlate,
      }),
    [],
  );
  const overlay = target ? (
    <GarageCaseEinvoiceModal target={target} onClose={() => setTarget(null)} />
  ) : null;
  return { onOpenEinvoice, overlay };
}
