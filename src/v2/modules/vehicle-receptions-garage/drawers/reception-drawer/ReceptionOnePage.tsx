import * as React from "react";
import { Camera, ClipboardCheck, FileText } from "lucide-react";
import {
  checklistStats,
  type CheckTemplate,
  type ReceptionStatus,
} from "@/v2/core/vehicle-receptions";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import type { ReceptionChecksController } from "./ReceptionChecks.hook";
import { ReceptionChecksTab } from "./ReceptionChecksTab";
import type { ReceptionDrawerController } from "./ReceptionDrawer.hook";
import { ReceptionInfoFields } from "./ReceptionInfoFields";
import type { ReceptionPhotosController } from "./ReceptionPhotos.hook";
import { ReceptionPhotosTab } from "./ReceptionPhotosTab";

type SectionKey = "info" | "checks" | "photos";

interface Props {
  ctl: ReceptionDrawerController;
  checks: ReceptionChecksController;
  photos: ReceptionPhotosController;
  angles: CheckTemplate[];
  status: ReceptionStatus;
}

/**
 * Phiếu trên một trang (nhập và xem): thông tin → kiểm tra lúc nhận → ảnh xe.
 * Kiểm tra lúc giao nằm ở tab riêng của drawer.
 * Thanh chip dính trên cùng, bấm để cuộn tới từng phần.
 */
export const ReceptionOnePage: React.FC<Props> = ({
  ctl,
  checks,
  photos,
  angles,
  status,
}) => {
  const d = (key: string, o?: Record<string, unknown>) =>
    ctl.t(`v2.receptionsGarage.drawer.${key}`, o);
  const refs: Record<SectionKey, React.RefObject<HTMLElement>> = {
    info: React.useRef<HTMLElement>(null),
    checks: React.useRef<HTMLElement>(null),
    photos: React.useRef<HTMLElement>(null),
  };
  const stats = checklistStats(checks.sections, checks.draft);
  const go = (key: SectionKey) =>
    refs[key].current?.scrollIntoView({ behavior: "smooth", block: "start" });
  const problems = (count: number) =>
    count ? d("navProblems", { count }) : null;
  const nav = [
    { key: "info" as const, icon: FileText, label: d("navInfo"), extra: null },
    {
      key: "checks" as const,
      icon: ClipboardCheck,
      label: d("navChecks", { done: stats.done, total: stats.total }),
      extra: problems(stats.problems),
    },
    {
      key: "photos" as const,
      icon: Camera,
      label: d("navPhotos", { count: photos.photos.length }),
      extra: null,
    },
  ];
  const heading = (text: string) => (
    <V2Text as="h3" className="text-sm font-bold uppercase tracking-wide">
      {text}
    </V2Text>
  );

  return (
    <div className="flex flex-col gap-4" data-testid="reception-one-page">
      <nav
        aria-label={d("navInfo")}
        className="sticky -top-3 z-10 -mx-3 -mt-3 flex flex-wrap gap-1.5 border-b border-border bg-background px-3 pb-2 pt-3 shadow-sm sm:-top-4 sm:-mx-4 sm:-mt-4 sm:px-4 sm:pt-4 md:-top-[18px] md:-mx-[18px] md:-mt-[18px] md:px-[18px] md:pt-[18px]"
      >
        {nav.map(({ key, icon: Icon, label, extra }) => (
          <V2Button
            key={key}
            type="button"
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 rounded-full"
            onClick={() => go(key)}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
            {extra && (
              <V2Badge variant="destructive" size="xs">
                {extra}
              </V2Badge>
            )}
          </V2Button>
        ))}
      </nav>
      <section ref={refs.info} className="scroll-mt-16">
        <ReceptionInfoFields ctl={ctl} />
      </section>
      <section ref={refs.checks} className="flex scroll-mt-16 flex-col gap-2">
        {heading(d("sectionChecks"))}
        <ReceptionChecksTab checks={checks} photos={photos} columns={2} />
      </section>
      <section ref={refs.photos} className="flex scroll-mt-16 flex-col gap-2">
        {heading(d("sectionPhotos"))}
        <ReceptionPhotosTab
          photos={photos}
          angles={angles}
          status={status}
          layout="grid"
        />
      </section>
    </div>
  );
};
ReceptionOnePage.displayName = "ReceptionOnePage";
