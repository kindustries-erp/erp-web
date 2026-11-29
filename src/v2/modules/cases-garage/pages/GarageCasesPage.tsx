import * as React from "react";
import { Car, Network } from "lucide-react";
import type { GarageCaseListItem } from "@/v2/core/cases-garage";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2ModulePage } from "@/v2/shared/components/templates/v2-module-page";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { CasesDashboardGaragePage } from "./CasesDashboardGaragePage";
import { useGarageCasesListTab } from "./useGarageCasesListTab";

export interface GarageCasesPageProps {
  /** Drawer hướng dẫn quy trình thuộc module khác nên tầng app ghép vào. */
  WorkflowGuide?: React.ComponentType<{ open: boolean; onClose: () => void }>;
}

/** Trang `/garage-cases-v2?tab=overview|cases`. */
export function GarageCasesPage({ WorkflowGuide }: GarageCasesPageProps) {
  const { t } = useV2Translation();
  const casesTab = useGarageCasesListTab();
  const [guideOpen, setGuideOpen] = React.useState(false);

  return (
    <V2ModulePage<GarageCaseListItem>
      title={t("v2.garageCasesPage.title", "Hoạt động garage")}
      icon={<Car className="h-4 w-4" />}
      actions={
        WorkflowGuide ? (
          <V2Button
            variant="outline"
            size="sm"
            onClick={() => setGuideOpen(true)}
          >
            <Network className="mr-1.5 h-4 w-4" />
            {t("v2.garageCasesPage.workflowGuide", "Sơ đồ quy trình")}
          </V2Button>
        ) : undefined
      }
      overlays={
        WorkflowGuide && guideOpen ? (
          <WorkflowGuide open onClose={() => setGuideOpen(false)} />
        ) : undefined
      }
      tabs={[
        {
          key: "overview",
          label: t("v2.garageCasesPage.tabs.overview", "Tổng quan"),
          kind: "dashboard",
          content: (
            <V2Stack className="min-h-0 flex-1 overflow-y-auto">
              <CasesDashboardGaragePage embedded />
            </V2Stack>
          ),
        },
        casesTab,
      ]}
    />
  );
}
