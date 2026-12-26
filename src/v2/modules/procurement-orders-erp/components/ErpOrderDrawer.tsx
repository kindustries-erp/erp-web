import { useQuery } from "@tanstack/react-query";
import {
  ProcurementOrderDrawer,
  type ProcurementAssetCategoryOption,
  type ProcurementDrawerProps,
} from "@/v2/core/procurement";
import { useV2PageBranchScope } from "@/v2/shared/hooks/useV2PageBranchScope";
import { V2ErpResource } from "@/v2/shared/types";
import { orderReceiptApi, type OrderErpDetail } from "../api/orderReceiptApi";
import { OrderReceiptSection } from "./order-receipt/OrderReceiptSection";

const NO_CATEGORIES: ProcurementAssetCategoryOption[] = [];

/** Drawer đơn mua chung: dòng tài sản, chi nhánh bắt buộc và mục nhận hàng khi đã phát hành. */
export function ErpOrderDrawer(props: ProcurementDrawerProps) {
  const { scope } = useV2PageBranchScope(V2ErpResource.PROCUREMENT_ORDERS);
  const categories = useQuery({
    queryKey: ["v2-procurement-orders-erp", "asset-categories"],
    queryFn: orderReceiptApi.categories,
    enabled: props.open,
    staleTime: 60_000,
  });
  return (
    <ProcurementOrderDrawer
      {...props}
      hideInvoiceNo
      assetCategories={categories.data ?? NO_CATEGORIES}
      defaultBranch={
        scope ? { id: scope.id, name: scope.label } : props.defaultBranch
      }
      orderExtras={(order) => (
        <OrderReceiptSection order={order as OrderErpDetail} />
      )}
    />
  );
}
