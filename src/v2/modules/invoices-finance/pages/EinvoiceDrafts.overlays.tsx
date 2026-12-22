import type * as React from "react";
import { FilePlus2 } from "lucide-react";
import { V2Button, V2Dropdown } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { EinvoiceDraftFormModal } from "../components/organisms/einvoice-draft-form-modal";
import type { GarageEinvoiceOverlayProps } from "../domain/einvoiceDraft.type";
import type { EinvoiceDraftsTabState } from "./useEinvoiceDraftsTab";

export type GarageEinvoiceComponent =
  React.ComponentType<GarageEinvoiceOverlayProps>;

/** Nút "Tạo hóa đơn nháp": nhập tay hoặc chọn phiếu garage; ẩn khi không có quyền nào. */
export function EinvoiceDraftCreateButton({
  drafts: { openManual, openGarage },
}: {
  drafts: EinvoiceDraftsTabState;
}) {
  const { t } = useV2Translation();
  if (!openManual && !openGarage) return null;
  return (
    <V2Dropdown
      align="end"
      items={[
        {
          key: "manual",
          label: t("v2.einvoiceDrafts.createManual"),
          onClick: openManual,
          hidden: !openManual,
        },
        {
          key: "garage",
          label: t("v2.einvoiceDrafts.createFromGarage"),
          onClick: openGarage,
          hidden: !openGarage,
        },
      ]}
      trigger={
        <V2Button
          size="sm"
          variant="outline"
          leftIcon={<FilePlus2 className="h-4 w-4" />}
          data-testid="einvoice-draft-create"
        >
          {t("v2.einvoiceDrafts.create")}
        </V2Button>
      }
    />
  );
}

/** Hộp của tab Hóa đơn nháp; hộp phiếu garage do tầng app ghép vào. */
export function EinvoiceDraftOverlays({
  drafts: { overlay, closeOverlay },
  GarageEinvoice,
}: {
  drafts: EinvoiceDraftsTabState;
  GarageEinvoice?: GarageEinvoiceComponent;
}) {
  if (overlay?.kind === "form")
    return (
      <EinvoiceDraftFormModal draft={overlay.draft} onClose={closeOverlay} />
    );
  if (overlay?.kind === "garage" && GarageEinvoice)
    return <GarageEinvoice target={overlay.target} onClose={closeOverlay} />;
  return null;
}
