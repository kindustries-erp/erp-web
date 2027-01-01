import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { RBAC_RESOURCE_LABELS } from "../../rbacResources.locale";
import type { ResourceItem } from "../entities/permission";
import { PERMISSION_GROUPS } from "./permissionGroups.data";

const APPROVE_REJECT = [V2ErpAction.APPROVE, V2ErpAction.REJECT];

const EXTRA_ACTIONS_BY_RESOURCE: Partial<Record<V2ErpResource, string[]>> = {
  [V2ErpResource.PROCUREMENT_REQUESTS]: APPROVE_REJECT,
  [V2ErpResource.PROCUREMENT_ORDERS]: APPROVE_REJECT,
  [V2ErpResource.GARAGE_PROCUREMENT_REQUESTS]: APPROVE_REJECT,
  [V2ErpResource.GARAGE_PROCUREMENT_ORDERS]: APPROVE_REJECT,
  [V2ErpResource.JOURNAL_ENTRIES]: APPROVE_REJECT,
  [V2ErpResource.FIXED_ASSETS]: [V2ErpAction.APPROVE],
  [V2ErpResource.ATTENDANCE]: [V2ErpAction.APPROVE],
  [V2ErpResource.PAYROLL]: [V2ErpAction.APPROVE],
};

const labels: Record<string, string> = RBAC_RESOURCE_LABELS.vi;

/** Danh sách tài nguyên dùng khi API `collections` lỗi; cùng nội dung với API. */
export const FALLBACK_RESOURCES: ResourceItem[] = PERMISSION_GROUPS.flatMap(
  (group) =>
    group.resources.map((resource) => ({
      resource,
      label: labels[resource] ?? resource,
      ...(EXTRA_ACTIONS_BY_RESOURCE[resource]
        ? { actions: EXTRA_ACTIONS_BY_RESOURCE[resource] }
        : {}),
    })),
);
