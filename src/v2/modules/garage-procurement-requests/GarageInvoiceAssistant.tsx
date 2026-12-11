import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { isAdminEmail } from "@/v2/shared/utils/v2AdminEmail";
import {
  AiInvoiceAssistant,
  type AiCreateRequestResult,
  createAiInvoiceApi,
} from "@/v2/core/ai-hub";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { garageProcurementRequestsConfig } from "./garageProcurementRequests.config";

/** API trợ lý hóa đơn của garage (module ai-hub-garage, API v2). */
export const garageInvoiceAssistantApi = createAiInvoiceApi(
  "/api/v2/ai-hub-garage",
);

export interface GarageInvoiceAssistantProps {
  /** Mở phiếu vừa tạo (id của đề nghị mua) */
  onCreated: (requestId: string) => void;
}

/**
 * Trợ lý AI đọc hóa đơn cho trang đề nghị mua garage.
 * Chỉ hiện cho tài khoản quản trị (`admin@`, `admin-*@liouni.com`) có quyền dùng trợ lý
 * và quyền tạo đề nghị mua.
 */
export function GarageInvoiceAssistant({
  onCreated,
}: GarageInvoiceAssistantProps) {
  const queryClient = useQueryClient();
  const email = useAuthStore((s) => s.employee?.email || s.profile?.email);
  const canUseAi = useV2HasPermission({
    collection: V2ErpResource.AI_HUB_GARAGE,
    action: V2ErpAction.CREATE,
  });
  const canCreateRequest = useV2HasPermission({
    collection: garageProcurementRequestsConfig.permissionCollection,
    action: V2ErpAction.CREATE,
  });

  const handleCreated = React.useCallback(
    (result: AiCreateRequestResult) => {
      void queryClient.invalidateQueries({
        queryKey: [garageProcurementRequestsConfig.queryKey],
      });
      onCreated(result.requestId);
    },
    [onCreated, queryClient],
  );

  if (!isAdminEmail(email) || !canUseAi || !canCreateRequest) return null;
  return (
    <AiInvoiceAssistant
      api={garageInvoiceAssistantApi}
      onCreated={handleCreated}
    />
  );
}
