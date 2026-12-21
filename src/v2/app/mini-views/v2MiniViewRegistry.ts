import type { MiniViewAdapterRegistry } from "@/v2/shared/components/molecules/v2-mini-view-card";
import { useGarageCaseMiniAdapter } from "./adapters/useGarageCaseMiniAdapter";
import { useInvoiceMiniAdapter } from "./adapters/useInvoiceMiniAdapter";
import { useCashflowMiniAdapter } from "./adapters/useCashflowMiniAdapter";
import { useCashflowManagementMiniAdapter } from "./adapters/useCashflowManagementMiniAdapter";
import {
  useProcurementOrderMiniAdapter,
  useProcurementRequestMiniAdapter,
} from "./adapters/useProcurementMiniAdapter";
import { useTraceabilityMiniAdapter } from "./adapters/useTraceabilityMiniAdapter";
import { useCalculatorMiniAdapter } from "./adapters/useCalculatorMiniAdapter";

export const v2MiniViewRegistry: MiniViewAdapterRegistry = {
  garage_case: useGarageCaseMiniAdapter,
  invoice: useInvoiceMiniAdapter,
  cashflow_voucher: useCashflowMiniAdapter,
  cashflow_management: useCashflowManagementMiniAdapter,
  procurement_request: useProcurementRequestMiniAdapter,
  procurement_order: useProcurementOrderMiniAdapter,
  traceability_canvas: useTraceabilityMiniAdapter,
  calculator: useCalculatorMiniAdapter,
};
