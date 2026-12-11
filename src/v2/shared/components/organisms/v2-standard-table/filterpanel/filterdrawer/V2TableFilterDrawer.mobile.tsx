import * as React from "react";
import { Filter } from "lucide-react";
import { DrawerFooter } from "@/v2/shared/components/molecules/v2-drawer-footer";
import { V2BottomSheet } from "@/v2/shared/components/molecules/v2-bottom-sheet";
import {
  V2TabBar,
  V2TabBarVariant,
} from "@/v2/shared/components/molecules/v2-tab-bar";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2TableState } from "../../hooks/V2StandardTable.state.hook";
import {
  buildFilterDrawerActions,
  buildFilterDrawerTabs,
} from "./V2TableFilterDrawer.actions";
import { V2TableFilterDrawerBody } from "./V2TableFilterDrawer.body";
import type { V2TableFilterDrawerProps } from "./V2TableFilterDrawer.type";
import {
  V2FilterDrawerTab,
  useV2FilterDrawerTab,
} from "./V2TableFilterDrawer.ui.hook";

/** Bản mobile: bottom sheet cao 85dvh, footer nằm dưới cùng trong vùng an toàn */
export function V2TableFilterDrawerMobile<T>(
  props: V2TableFilterDrawerProps<T>,
) {
  const { t } = useV2Translation();
  const { panel, state, presets, columnToggle, requestedTab } = props;
  const hasColumnSettings = Boolean(columnToggle);
  const { activeTab, setTab } = useV2FilterDrawerTab(
    Boolean(presets),
    hasColumnSettings,
    requestedTab,
  );
  const tabs = buildFilterDrawerTabs(
    t,
    presets?.presets.length,
    hasColumnSettings,
  );
  const draftState = useV2TableState({ initialQuery: state.query });
  const wasOpenRef = React.useRef(false);
  React.useEffect(() => {
    if (panel.open && !wasOpenRef.current) {
      draftState.applyQuery(state.query);
    }
    wasOpenRef.current = panel.open;
  }, [panel.open, state.query, draftState]);
  const activeCount = draftState.activeFilterCount;

  return (
    <V2BottomSheet
      open={panel.open}
      onOpenChange={(open) => {
        if (!open) panel.close();
      }}
      title={t("v2.table.filterPanelTitle")}
      icon={<Filter className="h-4 w-4" />}
      closeAriaLabel={t("v2.table.closePanel")}
      maxHeightClass="h-[85dvh] max-h-[85dvh]"
      bodyClassName="flex min-h-0 flex-col p-0"
      footer={
        <div className="pb-[calc(env(safe-area-inset-bottom)+0.25rem)]">
          <DrawerFooter
            actions={buildFilterDrawerActions({
              tab: activeTab,
              activeCount,
              onReset: draftState.resetAll,
              onClose: panel.close,
              onApply: () => {
                state.applyQuery(draftState.query);
                panel.close();
              },
              onResetLayout: columnToggle?.onReset,
              isCustomized: columnToggle?.isCustomized,
              t,
            })}
          />
        </div>
      }
    >
      {tabs && (
        <V2TabBar
          variant={V2TabBarVariant.HEADER}
          tabs={tabs}
          activeTabKey={activeTab}
          onTabChange={(key) => setTab(key as V2FilterDrawerTab)}
        />
      )}
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        <V2TableFilterDrawerBody
          {...props}
          state={draftState}
          tab={activeTab}
        />
      </div>
    </V2BottomSheet>
  );
}
