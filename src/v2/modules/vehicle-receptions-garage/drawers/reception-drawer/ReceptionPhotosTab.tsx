import * as React from "react";
import {
  ReceptionPhotoPanel,
  ReceptionStage,
  ReceptionStatus,
  type CheckTemplate,
} from "@/v2/core/vehicle-receptions";
import { V2Image } from "@/v2/shared/components/atoms/v2-image";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import {
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ReceptionPhotosController } from "./ReceptionPhotos.hook";

interface Props {
  photos: ReceptionPhotosController;
  angles: CheckTemplate[];
  status: ReceptionStatus;
  layout?: "list" | "grid";
}

/** Ảnh xe theo lần kiểm (nhận/giao), xem lớn và xóa có xác nhận. */
export const ReceptionPhotosTab: React.FC<Props> = ({
  photos,
  angles,
  status,
  layout = "list",
}) => {
  const { t } = useV2Translation();
  const stages =
    status === ReceptionStatus.DRAFT
      ? [ReceptionStage.RECEPTION]
      : [ReceptionStage.RECEPTION, ReceptionStage.DELIVERY];
  const preview = photos.preview;

  return (
    <div className="flex flex-col gap-3">
      {stages.length > 1 && (
        <V2TabBar
          variant={V2TabBarVariant.SUB}
          aria-label={t("v2.receptionsGarage.drawer.photoStage")}
          tabs={stages.map((s) => ({
            key: s,
            label: t(`v2.vehicleReceptions.stage.${s}`),
          }))}
          activeTabKey={photos.stage}
          onTabChange={(k) => photos.setStage(k as ReceptionStage)}
        />
      )}
      <ReceptionPhotoPanel
        angles={angles}
        photos={photos.photos}
        photoSrcs={photos.srcs}
        itemNames={photos.itemNames}
        editable={photos.editable}
        uploadingAngle={photos.uploadingAngle}
        onUpload={(angle, files) => void photos.upload(angle, files)}
        onDelete={photos.setDeleteTarget}
        onPreview={photos.setPreview}
        layout={layout}
      />
      <V2Modal
        open={!!preview}
        onOpenChange={(o) => !o && photos.setPreview(null)}
        size="xl"
        title={preview?.angleName ?? preview?.angle}
        description={preview?.note ?? undefined}
      >
        {preview && (
          <V2Image
            src={photos.srcs[preview.id]}
            alt={preview.angleName ?? preview.angle}
            className="max-h-[75vh] w-full object-contain"
          />
        )}
      </V2Modal>
      <V2ConfirmModal
        open={!!photos.deleteTarget}
        variant="danger"
        title={t("v2.vehicleReceptions.photos.delete")}
        message={
          photos.deleteTarget?.angleName ?? photos.deleteTarget?.angle ?? ""
        }
        confirmLabel={t("v2.receptionsGarage.actions.delete")}
        cancelLabel={t("v2.receptionsGarage.actions.close")}
        isLoading={photos.deleting}
        onConfirm={() => void photos.confirmDelete()}
        onCancel={() => photos.setDeleteTarget(null)}
        onOpenChange={(o) => !o && photos.setDeleteTarget(null)}
      />
    </div>
  );
};
ReceptionPhotosTab.displayName = "ReceptionPhotosTab";
