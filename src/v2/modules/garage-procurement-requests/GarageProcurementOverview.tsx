import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Clock, PackageOpen, Wallet } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2StatCard } from "@/v2/shared/components/molecules/v2-stat-card";
import { useV2PageTabs } from "@/v2/shared/components/molecules/v2-tab-panel";
import { createInitialQuery } from "@/v2/shared/components/organisms/v2-standard-table";
import { V2ErpAction } from "@/v2/shared/types";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ProcurementListConfig } from "@/v2/core/procurement";
import { garageProcurementOrdersConfig } from "../garage-procurement-orders/garageProcurementOrders.config";
import { garageProcurementRequestsConfig } from "./garageProcurementRequests.config";
import type { GarageProcurementRequestStats } from "./api/garageProcurementStats";

export const GARAGE_PROCUREMENT_OVERVIEW_TAB = "overview";

type CountSource = Pick<
  ProcurementListConfig<{ id: string }>,
  "api" | "queryKey" | "permissionCollection"
>;

/**
 * Đếm chứng từ ở một trạng thái bằng tổng của danh sách (trang 1 dòng), có thể kèm điều kiện cột.
 * Đếm từ danh sách nên luôn khớp với bảng người dùng mở ra sau đó.
 */
function useDocumentCount(
  config: CountSource,
  status: string,
  column?: string,
  values?: string[],
) {
  const enabled = useV2HasPermission({
    collection: config.permissionCollection,
    action: V2ErpAction.READ,
  });
  return useQuery({
    queryKey: [config.queryKey, "overview", status, column ?? ""],
    enabled,
    staleTime: 0,
    queryFn: async () =>
      (
        await config.api.list({
          ...createInitialQuery(
            column && values ? { columnFilters: { [column]: values } } : {},
          ),
          page: 1,
          pageSize: 1,
          status,
        })
      ).total,
  });
}

const REQUESTS = garageProcurementRequestsConfig as unknown as CountSource;
const ORDERS = garageProcurementOrdersConfig as unknown as CountSource;

export interface GarageProcurementOverviewProps {
  /** Số liệu chip của tab Đề nghị; chỉ dùng cho dòng "chờ tôi duyệt", thiếu thì bỏ dòng đó. */
  requestStats?: GarageProcurementRequestStats;
}

/**
 * Tab Tổng quan của Mua hàng Garage: ba việc còn dở của phòng mua hàng. Mỗi thẻ có nút sang
 * tab danh sách tương ứng. Khóa truy vấn nằm dưới khóa gốc của danh sách nên tạo, duyệt, nhận hàng là tự làm mới.
 */
export function GarageProcurementOverview({
  requestStats,
}: GarageProcurementOverviewProps) {
  const { t } = useV2Translation();
  const page = useV2PageTabs();
  const pending = useDocumentCount(REQUESTS, "PENDING_APPROVAL");
  const receiving = useDocumentCount(ORDERS, "ISSUED", "fulfillmentStatus", [
    "NONE",
    "PARTIAL",
  ]);
  const paying = useDocumentCount(ORDERS, "ISSUED", "paymentStatus", [
    "UNPAID",
    "PARTIAL",
  ]);
  const tr = (key: string, fallback: string) =>
    t(`v2.garageProcurementRequests.overview.${key}`, fallback);

  const cards = [
    {
      key: "pending",
      tab: "requests",
      label: tr("pending", "Đề nghị chờ duyệt"),
      value: pending.data ?? 0,
      loading: pending.isLoading,
      icon: <Clock className="h-4 w-4" />,
      note: requestStats
        ? tr("awaitingMe", "Trong đó chờ tôi duyệt: {{count}}").replace(
            "{{count}}",
            String(requestStats.awaitingMyApproval),
          )
        : undefined,
      action: tr("openRequests", "Mở Đề nghị mua hàng, dịch vụ"),
    },
    {
      key: "receiving",
      tab: "orders",
      label: tr("receiving", "Đơn đã phát hành, chưa nhận đủ hàng"),
      value: receiving.data ?? 0,
      loading: receiving.isLoading,
      icon: <PackageOpen className="h-4 w-4" />,
      action: tr("openOrders", "Mở Đơn mua hàng"),
    },
    {
      key: "paying",
      tab: "orders",
      label: tr("paying", "Đơn đã phát hành, chưa thanh toán đủ"),
      value: paying.data ?? 0,
      loading: paying.isLoading,
      icon: <Wallet className="h-4 w-4" />,
      action: tr("openOrders", "Mở Đơn mua hàng"),
    },
  ];

  return (
    <V2Stack
      gap="md"
      className="min-h-0 flex-1 overflow-y-auto p-1"
      data-testid="garage-procurement-overview"
    >
      <V2Text variant="helper">
        {tr(
          "hint",
          "Việc còn dở của mua hàng Garage. Số đơn chỉ tính đơn đã phát hành, không tính đơn nháp, đã hủy hay đã đóng.",
        )}
      </V2Text>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {cards.map((card) => (
          <V2Stack key={card.key} gap="xs" data-testid={`overview-${card.key}`}>
            <V2StatCard
              elevated
              label={card.label}
              value={card.value}
              icon={card.icon}
              loading={card.loading}
            />
            {card.note && <V2Text variant="helper">{card.note}</V2Text>}
            <V2Button
              variant="outline"
              size="sm"
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => page?.selectTab?.(card.tab)}
            >
              {card.action}
            </V2Button>
          </V2Stack>
        ))}
      </div>
    </V2Stack>
  );
}
