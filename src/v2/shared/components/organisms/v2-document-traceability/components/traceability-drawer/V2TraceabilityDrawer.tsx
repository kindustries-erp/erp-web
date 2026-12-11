import * as React from "react";
import {
  V2DrawerLayout,
  V2DrawerMode,
  V2DrawerSize,
  V2StandardDrawer,
  V2_ABOVE_V1_DRAWER_Z_INDEX,
} from "@/v2/shared/components/organisms/v2-standard-drawer";
import { Badge } from "@/v2/shared/ui";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { MiniViewDrawerConfig } from "@/v2/shared/stores/useV2MiniViewStore";

export const TraceabilityDrawerContext = React.createContext<{
  fullscreenZIndex?: number;
}>({});

export const useTraceabilityDrawerContext = () =>
  React.useContext(TraceabilityDrawerContext);

export interface V2TraceabilityDrawerProps {
  open: boolean;
  onClose: () => void;
  /** Mã chứng từ gốc hiển thị trên tiêu đề drawer (vd: GR-PDV2610-0001). */
  docCode?: string | null;
  /** Số lượng chứng từ liên kết hiển thị ở badge tiêu đề. */
  count?: number;
  /** Bật khi mở chồng lên drawer V1 (DrawerModal z-index 400). */
  aboveV1Drawer?: boolean;
  /** Cấu hình thu gọn sang Mini View (ví dụ Mini Canvas) */
  miniView?: MiniViewDrawerConfig;
  children: React.ReactNode;
}

/** Drawer riêng hiển thị sơ đồ & danh sách chứng từ liên kết, dùng chung cho Garage V1 và V2. */
export function V2TraceabilityDrawer({
  open,
  onClose,
  docCode,
  count,
  aboveV1Drawer,
  miniView,
  children,
}: V2TraceabilityDrawerProps) {
  const { t } = useV2Translation();
  const baseTitle = t("v2.traceability.drawerTitle", "Chứng từ liên kết");
  const title = docCode ? `${baseTitle}: ${docCode}` : baseTitle;

  return (
    <V2StandardDrawer
      id="traceability-drawer"
      open={open}
      onClose={onClose}
      mode={V2DrawerMode.VIEW}
      size={V2DrawerSize.XL}
      layout={V2DrawerLayout.ONE_COLUMN}
      fillHeight
      miniView={miniView}
      baseZIndex={aboveV1Drawer ? V2_ABOVE_V1_DRAWER_Z_INDEX : undefined}
      title={title}
      titleExtra={
        typeof count === "number" && count > 0 ? (
          <Badge variant="secondary" className="tabular-nums">
            {count}
          </Badge>
        ) : undefined
      }
      actions={[
        {
          label: t("v2.common.close", "Đóng"),
          variant: "outline",
          onClick: onClose,
        },
      ]}
    >
      <TraceabilityDrawerContext.Provider
        value={{ fullscreenZIndex: aboveV1Drawer ? 605 : 65 }}
      >
        <div className="min-h-0 flex-1 flex flex-col">{children}</div>
      </TraceabilityDrawerContext.Provider>
    </V2StandardDrawer>
  );
}
