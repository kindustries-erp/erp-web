import * as React from "react";
import { useV2DockedDrawerSlots } from "@/v2/shared/hooks/useV2DockedDrawerSlots";
import type { GarageCaseDrawerTab } from "./useGarageCaseOpenParam";

export interface GarageCaseDetailSlotTarget {
  caseId: string;
  openTab: GarageCaseDrawerTab;
  openEdit: boolean;
  openProfit: boolean;
}

export interface GarageCaseCreateSlotTarget {
  fromReception: string | null;
  /** Phiếu dịch vụ được nhân bản (điền sẵn form tạo). */
  cloneFrom: string | null;
}

/** Giữ slot drawer chi tiết & tạo phiếu dịch vụ sống song song khi thu nhỏ/ghim. */
export function useGarageCaseDrawerSlots(params: {
  openId: string | null;
  openTab: GarageCaseDrawerTab;
  openEdit: boolean;
  openProfit: boolean;
  creating: boolean;
  fromReception: string | null;
  cloneFrom: string | null;
}) {
  const detailSlots = useV2DockedDrawerSlots<GarageCaseDetailSlotTarget>(
    (target) => `case:${target.caseId}`,
  );
  const createSlots = useV2DockedDrawerSlots<GarageCaseCreateSlotTarget>(
    () => null,
  );

  React.useEffect(() => {
    detailSlots.setDrawer(
      params.openId
        ? {
            caseId: params.openId,
            openTab: params.openTab,
            openEdit: params.openEdit,
            openProfit: params.openProfit,
          }
        : null,
    );
  }, [params.openId, params.openTab, params.openEdit, params.openProfit]);

  React.useEffect(() => {
    createSlots.setDrawer(
      params.creating
        ? { fromReception: params.fromReception, cloneFrom: params.cloneFrom }
        : null,
    );
  }, [params.creating, params.fromReception, params.cloneFrom]);

  return {
    renderDetailDrawers: detailSlots.renderSlots,
    renderCreateDrawers: createSlots.renderSlots,
  };
}
