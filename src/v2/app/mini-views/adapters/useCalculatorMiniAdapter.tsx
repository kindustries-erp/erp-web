import * as React from "react";
import { Calculator } from "lucide-react";
import { V2Icon } from "@/v2/shared/components/atoms";
import type { MiniViewAdapterHook } from "@/v2/shared/components/molecules/v2-mini-view-card";
import { V2Fx570CalculatorPanel } from "@/v2/shared/components/organisms/v2-fx570-calculator";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2FloatingCalculatorStore } from "@/v2/shared/stores/useV2FloatingCalculatorStore";

export const useCalculatorMiniAdapter: MiniViewAdapterHook = (entry) => {
  const { t } = useV2Translation();
  const angleMode = useV2FloatingCalculatorStore((s) => s.angleMode);
  const historyCount = useV2FloatingCalculatorStore((s) => s.history.length);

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
    renderStats: () => <V2Fx570CalculatorPanel />,
  };
};
