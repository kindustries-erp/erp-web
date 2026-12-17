import * as React from "react";
import {
  ReceptionChecklist,
  ReceptionStage,
  type ReceptionCheckItem,
} from "@/v2/core/vehicle-receptions";
import { V2CameraInput } from "@/v2/shared/components/atoms/v2-camera-input";
import {
  V2AlertBanner,
  V2AlertBannerTone,
} from "@/v2/shared/components/molecules/v2-alert-banner";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ReceptionChecksController } from "./ReceptionChecks.hook";
import type { ReceptionPhotosController } from "./ReceptionPhotos.hook";

interface Props {
  checks: ReceptionChecksController;
  photos: ReceptionPhotosController;
  /** 2: khối xếp 2 cột (màn hình nhập một trang) */
  columns?: 1 | 2;
}

/** Checklist của một lần kiểm; hạng mục NG cần ảnh thì mở camera chụp gắn vào hạng mục. */
export const ReceptionChecksTab: React.FC<Props> = ({
  checks,
  photos,
  columns = 1,
}) => {
  const { t } = useV2Translation();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const target = React.useRef<ReceptionCheckItem | null>(null);

  const addPhoto = (item: ReceptionCheckItem) => {
    target.current = item;
    inputRef.current?.click();
  };

  return (
    <div className="flex flex-col gap-3">
      {checks.dirty && (
        <V2AlertBanner tone={V2AlertBannerTone.WARNING} className="px-3 py-2">
          {t("v2.receptionsGarage.drawer.unsavedChecks")}
        </V2AlertBanner>
      )}
      <ReceptionChecklist
        sections={checks.sections}
        draft={checks.draft}
        onChange={checks.setDraft}
        editable={checks.editable}
        showSectionNotes={checks.stage === ReceptionStage.RECEPTION}
        columns={columns}
        onAddItemPhoto={checks.editable ? addPhoto : undefined}
      />
      <V2CameraInput
        ref={inputRef}
        data-testid="item-photo-input"
        onFiles={(files) => {
          if (target.current)
            void photos.uploadForItem(target.current, checks.stage, files);
        }}
      />
    </div>
  );
};
ReceptionChecksTab.displayName = "ReceptionChecksTab";
