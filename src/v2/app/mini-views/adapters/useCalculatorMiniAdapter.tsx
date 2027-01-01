import * as React from "react";
import { Calculator } from "lucide-react";
import { V2Icon } from "@/v2/shared/components/atoms";
import type { MiniViewAdapterHook } from "@/v2/shared/components/molecules/v2-mini-view-card";
import { V2Fx570CalculatorPanel } from "@/v2/shared/components/organisms/v2-fx570-calculator";
import { Fx570SlotProvider } from "@/v2/shared/context/Fx570SlotContext";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { getFx570Store } from "@/v2/shared/stores/useV2FloatingCalculatorStore";
import { getFx570SlotOfRecord } from "@/v2/shared/utils/fx570Launcher";

export const useCalculatorMiniAdapter: MiniViewAdapterHook = (entry) => {
  const { t } = useV2Translation();
  const slot = getFx570SlotOfRecord(entry.recordId);
  const useStore = getFx570Store(slot);
  const angleMode = useStore((s) => s.angleMode);
  const historyCount = useStore((s) => s.history.length);

  return {
    loading: false,
    title: entry.title || t("v2.fx570Calculator.title", "CASIO fx-570ES"),
    subtitle: t("v2.fx570Calculator.subtitle", {
      defaultValue: "{{mode}} • {{count}} dòng",
      mode: angleMode,
      count: historyCount,
    }),
    icon: <V2Icon icon={Calculator} size={14} />,
    summaryFields: [],
    hideQuickPopover: true,
    renderStats: () => (
      <Fx570SlotProvider value={slot}>
        <V2Fx570CalculatorPanel />
      </Fx570SlotProvider>
    ),
  };
};
