import "../garageCaseSync.locale";
import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { KGARA_SYNC_UI_ACCOUNTS } from "@/v2/shared/constants";
import { caseSyncApi } from "../api/caseSyncApi";
import { caseSyncStatusKey } from "../api/queries/useCaseSyncQueries";
import { GarageCaseSyncDrawer } from "../drawers/GarageCaseSyncDrawer";
import type { GarageCasesToolbarSync } from "./garageCasesTab.actions";

/**
 * Nút "Đồng bộ phiếu OJ từ KGara" của tab Phiếu dịch vụ OJ (KINDU-5733). Chỉ hiện khi có quyền tạo phiếu garage
 * và API báo TK2 (`OJ`) đang bật trong `enabledAccounts`; API vẫn là nơi chặn thật (410).
 */
export function useOjSyncAction(): {
  sync?: GarageCasesToolbarSync;
  overlay: React.ReactNode;
} {
  const { t } = useV2Translation();
  const canSync = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.CREATE,
  });
  const status = useQuery({
    queryKey: caseSyncStatusKey,
    queryFn: caseSyncApi.status,
    enabled: canSync,
    staleTime: 60_000,
  });
  const [open, setOpen] = React.useState(false);
  const enabled = status.data?.enabledAccounts ?? [];
  const available =
    canSync && KGARA_SYNC_UI_ACCOUNTS.some((acc) => enabled.includes(acc));

  const sync = React.useMemo<GarageCasesToolbarSync | undefined>(
    () =>
      available
        ? {
            label: t(
              "v2.garageCaseSync.oj.button",
              "Đồng bộ phiếu OJ từ KGara",
            ),
            onClick: () => setOpen(true),
          }
        : undefined,
    [available, t],
  );

  return {
    sync,
    overlay: open ? (
      <GarageCaseSyncDrawer
        accountKeys={[...KGARA_SYNC_UI_ACCOUNTS]}
        onClose={() => setOpen(false)}
      />
    ) : null,
  };
}
