import {
  toTemplatePayload,
  type CheckTemplate,
  type CheckTemplateFormValue,
  type CheckTemplateKind,
  type CheckTemplateTree,
} from "@/v2/core/vehicle-receptions";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";

export const CHECK_TEMPLATES_BASE = "/api/v2/vehicle-check-templates-garage";

/** Cấu hình khối/hạng mục/góc chụp. API trả thẳng cây (không bọc `data`). */
export const vehicleCheckTemplatesGarageApi = {
  tree: async (includeInactive: boolean) =>
    (
      await v2HttpClient.get<CheckTemplateTree>(CHECK_TEMPLATES_BASE, {
        params: includeInactive ? { includeInactive: true } : undefined,
      })
    ).data,
  create: async (form: CheckTemplateFormValue) =>
    (
      await v2HttpClient.post<{ data: CheckTemplate }>(
        CHECK_TEMPLATES_BASE,
        toTemplatePayload(form, true),
      )
    ).data.data,
  update: async (id: string, form: CheckTemplateFormValue) =>
    (
      await v2HttpClient.patch<{ data: CheckTemplate }>(
        `${CHECK_TEMPLATES_BASE}/${id}`,
        toTemplatePayload(form, false),
      )
    ).data.data,
  reorder: async (
    kind: CheckTemplateKind,
    ids: string[],
    parentId?: string | null,
  ) => {
    await v2HttpClient.patch(`${CHECK_TEMPLATES_BASE}/reorder`, {
      kind,
      ids,
      ...(parentId ? { parentId } : {}),
    });
  },
  remove: async (id: string) => {
    await v2HttpClient.delete(`${CHECK_TEMPLATES_BASE}/${id}`);
  },
};
