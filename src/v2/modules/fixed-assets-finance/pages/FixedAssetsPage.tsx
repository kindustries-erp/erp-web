import { Armchair, FileSpreadsheet, Plus } from "lucide-react";
import type { FixedAsset } from "@/v2/core/fixed-assets";
import {
  V2Dropdown,
  V2ModulePage,
  V2PermissionGate,
  V2SplitButton,
} from "@/v2/shared/components";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useFixedAssetsPage } from "./FixedAssetsPage.hook";
import { FixedAssetsOverlays } from "./FixedAssetsPage.overlays";
import { buildFixedAssetsTabs } from "./FixedAssetsPage.tabs";

function FixedAssetsContent() {
  const state = useFixedAssetsPage();
  const { a, can, drawers } = state;
  return (
    <V2ModulePage<FixedAsset>
      title={a("title")}
      description={a("description")}
      icon={<Armchair className="h-4 w-4" />}
      tabs={buildFixedAssetsTabs(state)}
      actions={
        can.create && (
          <V2SplitButton
            label={a("actions.opening")}
            icon={<Plus className="h-4 w-4" />}
            onClick={() => drawers.setDrawer({ kind: "opening" })}
            renderMenu={(trigger) => (
              <V2Dropdown
                align="end"
                trigger={trigger}
                items={[
                  {
                    label: a("actions.openingImport"),
                    icon: <FileSpreadsheet className="h-3.5 w-3.5" />,
                    onClick: () => drawers.setDrawer({ kind: "import" }),
                  },
                ]}
              />
            )}
          />
        )
      }
      overlays={<FixedAssetsOverlays state={state} />}
    />
  );
}

/** Tài sản cố định và công cụ dụng cụ: sổ, tính hằng tháng, biến động, kiểm kê, báo cáo. */
export function FixedAssetsPage() {
  return (
    <V2PermissionGate
      permission={{
        collection: V2ErpResource.FIXED_ASSETS,
        action: V2ErpAction.READ,
      }}
    >
      <FixedAssetsContent />
    </V2PermissionGate>
  );
}
