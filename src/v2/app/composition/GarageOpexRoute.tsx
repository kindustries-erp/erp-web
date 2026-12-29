import * as React from "react";
import { OpexGarageListPage } from "@/v2/modules/operating-expenses-garage";
import { OPEX_GARAGE_EMBEDDED_TAB } from "@/v2/modules/operating-expenses-garage";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";

/** Nơi chi phí vận hành Garage đang ở: tab của trang Thu chi & công nợ. */
export const GARAGE_OPEX_TAB_PATH = `/cashflow-garage?tab=${OPEX_GARAGE_EMBEDDED_TAB}`;

export interface GarageOpexRouteProps {
  /** Chuyển hướng trong app, do `App` truyền vào (tầng V2 không import store của shell). */
  redirect: (path: string) => void;
}

/**
 * URL cũ `/garage-opex`. Chi phí vận hành đã là tab của Thu chi & công nợ nên người có quyền đọc
 * thu chi Garage được chuyển sang tab đó. Người chỉ có quyền Garage (không mở được trang Kế toán
 * Garage) vẫn dùng trang riêng như trước, để không ai mất lối vào.
 */
export function GarageOpexRoute({ redirect }: GarageOpexRouteProps) {
  const canOpenAccounting = useV2HasPermission({
    collection: V2ErpResource.GARAGE_CASHFLOW,
    action: V2ErpAction.READ,
  });
  React.useEffect(() => {
    if (canOpenAccounting) redirect(GARAGE_OPEX_TAB_PATH);
  }, [canOpenAccounting, redirect]);
  return canOpenAccounting ? null : <OpexGarageListPage />;
}
