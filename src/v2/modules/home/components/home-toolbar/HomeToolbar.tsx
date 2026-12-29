import * as React from "react";
import { Download, Workflow } from "lucide-react";
import { V2Button, V2SearchInput, V2Text } from "@/v2/shared/components";
import {
  V2TabBar,
  V2TabBarVariant,
  type V2TabItemData,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { HOME_FLOWS } from "../../data/homeFlows.data";

export interface HomeToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  activeFlowId: string | null;
  onSelectFlow: (flowId: string | null) => void;
  pdfBusy: boolean;
  onDownloadPdf: () => void;
  /** Mở trang Quy trình (sơ đồ toàn công ty). */
  onOpenWorkflow?: () => void;
}

const FLOW_DOT_COLOR: Record<string, V2TabItemData["dotColor"]> = {
  sales: "emerald",
  purchasing: "amber",
  manufacturing: "amber",
  garage: "rose",
  finance: "primary",
};

export const HomeToolbar: React.FC<HomeToolbarProps> = ({
  search,
  onSearchChange,
  activeFlowId,
  onSelectFlow,
  pdfBusy,
  onDownloadPdf,
  onOpenWorkflow,
}) => {
  const { t } = useV2Translation();
  const activeFlow = HOME_FLOWS.find((f) => f.id === activeFlowId);

  const tabs = React.useMemo<V2TabItemData[]>(
    () => [
      {
        key: "all",
        label: t("v2.home.allFlows", "Tất cả phân hệ"),
      },
      ...HOME_FLOWS.map((flow) => ({
        key: flow.id,
        label: t(flow.title.key, flow.title.fallback),
        dot: true,
        dotColor: FLOW_DOT_COLOR[flow.id] ?? "emerald",
      })),
    ],
    [t],
  );

  const activeKey = activeFlowId ?? "all";

  const handleTabSelect = (key: string) => {
    if (key === "all") {
      onSelectFlow(null);
      return;
    }
    onSelectFlow(activeFlowId === key ? null : key);
  };

  return (
    <div className="flex flex-col gap-2">
      <V2TabBar
        variant={V2TabBarVariant.HEADER}
        transparent
        className="px-0 sm:px-0 md:px-0"
        tabs={tabs}
        activeTabKey={activeKey}
        onTabSelect={handleTabSelect}
        ariaLabel={t("v2.home.flowsLabel", "Luồng:")}
        extra={
          <div className="flex items-center gap-2.5">
            <div className="min-w-[220px]">
              <V2SearchInput
                value={search}
                onChange={onSearchChange}
                placeholder={t("v2.home.search", "Tìm trang")}
                showTooltip={false}
                inputClassName="h-8 text-xs"
              />
            </div>
            {onOpenWorkflow && (
              <V2Button
                variant="outline"
                size="sm"
                className="h-8 shrink-0 px-3 text-xs"
                leftIcon={<Workflow className="h-3.5 w-3.5" />}
                onClick={onOpenWorkflow}
              >
                {t("v2.home.openWorkflow", "Xem quy trình")}
              </V2Button>
            )}
            <V2Button
              variant="outline"
              size="sm"
              className="h-8 shrink-0 px-3 text-xs"
              leftIcon={<Download className="h-3.5 w-3.5" />}
              isLoading={pdfBusy}
              disabled={pdfBusy}
              onClick={onDownloadPdf}
            >
              {t("v2.home.guide.downloadPdf", "Tải PDF")}
            </V2Button>
          </div>
        }
      />

      {activeFlow && (
        <V2Text as="p" variant="caption" color="muted" className="pl-1">
          {t(activeFlow.description.key, activeFlow.description.fallback)}
        </V2Text>
      )}
    </div>
  );
};
