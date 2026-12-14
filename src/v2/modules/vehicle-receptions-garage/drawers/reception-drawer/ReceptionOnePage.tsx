import * as React from "react";
import type {
  CheckTemplate,
  ReceptionStatus,
} from "@/v2/core/vehicle-receptions";
import { V2SectionNav } from "@/v2/shared/components/molecules/v2-section-nav";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import type { ReceptionChecksController } from "./ReceptionChecks.hook";
import { ReceptionChecksTab } from "./ReceptionChecksTab";
import type { ReceptionDrawerController } from "./ReceptionDrawer.hook";
import { ReceptionInfoFields } from "./ReceptionInfoFields";
import type { ReceptionPhotosController } from "./ReceptionPhotos.hook";
import { ReceptionPhotosTab } from "./ReceptionPhotosTab";
import {
  ReceptionSectionKey,
  type ReceptionSectionNavState,
} from "./ReceptionSectionNav.hook";

interface Props {
  ctl: ReceptionDrawerController;
  checks: ReceptionChecksController;
  photos: ReceptionPhotosController;
  angles: CheckTemplate[];
  status: ReceptionStatus;
  /** Thanh tiến độ dính đầu trang; không truyền khi thanh đã nằm trên header drawer (desktop). */
  bodyNav?: ReceptionSectionNavState;
}

/**
 * Phiếu trên một trang (nhập và xem): thông tin → kiểm tra lúc nhận → ảnh xe.
 * Kiểm tra lúc giao nằm ở tab riêng của drawer. Mỗi phần có `data-section-key` làm đích cho `V2SectionNav`.
 */
export const ReceptionOnePage: React.FC<Props> = ({
  ctl,
  checks,
  photos,
  angles,
  status,
  bodyNav,
}) => {
  const d = (key: string) => ctl.t(`v2.receptionsGarage.drawer.${key}`);
  const heading = (text: string) => (
    <V2Text as="h3" className="text-sm font-bold uppercase tracking-wide">
      {text}
    </V2Text>
  );

  return (
    <div className="flex flex-col gap-4" data-testid="reception-one-page">
      {bodyNav && (
        <V2SectionNav items={bodyNav.items} ariaLabel={bodyNav.ariaLabel} />
      )}
      <section
        data-section-key={ReceptionSectionKey.INFO}
        className="scroll-mt-14"
      >
        <ReceptionInfoFields ctl={ctl} />
      </section>
      <section
        data-section-key={ReceptionSectionKey.CHECKS}
        className="flex scroll-mt-14 flex-col gap-2"
      >
        {heading(d("sectionChecks"))}
        <ReceptionChecksTab checks={checks} photos={photos} columns={2} />
      </section>
      <section
        data-section-key={ReceptionSectionKey.PHOTOS}
        className="flex scroll-mt-14 flex-col gap-2"
      >
        {heading(d("sectionPhotos"))}
        <ReceptionPhotosTab photos={photos} angles={angles} status={status} />
      </section>
    </div>
  );
};
ReceptionOnePage.displayName = "ReceptionOnePage";
