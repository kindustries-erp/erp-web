import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  GarageItemGroup,
  GarageItemGroupFormValue,
} from "../domain/garageItemGroup";

const BASE = "/api/v2/items-garage/groups";
/** Trần `pageSize` của API; danh mục nhóm hàng nhỏ nên tải một lần */
const ALL_PAGE_SIZE = 200;

interface GroupEnvelope {
  message: string;
  data: GarageItemGroup;
}

export interface GarageItemGroupPayload {
  groupCode: string;
  groupName: string;
  inventoryAccountId: string | null;
  revenueAccountId: string | null;
  cogsAccountId: string | null;
  isActive: boolean;
}

/** Form sang payload; tài khoản trống gửi `null` để xóa giá trị đang lưu */
export const toGarageItemGroupPayload = (
  form: GarageItemGroupFormValue,
): GarageItemGroupPayload => ({
  groupCode: form.groupCode.trim().toUpperCase(),
  groupName: form.groupName.trim(),
  inventoryAccountId: form.inventoryAccountId,
  revenueAccountId: form.revenueAccountId,
  cogsAccountId: form.cogsAccountId,
  isActive: form.isActive,
});

export const garageItemGroupsV2Api = {
  list: async (): Promise<GarageItemGroup[]> => {
    const { data } = await v2HttpClient.get<{ items: GarageItemGroup[] }>(
      BASE,
      { params: { page: 1, pageSize: ALL_PAGE_SIZE } },
    );
    return data.items ?? [];
  },
  create: async (form: GarageItemGroupFormValue) => {
    const { data } = await v2HttpClient.post<GroupEnvelope>(
      BASE,
      toGarageItemGroupPayload(form),
    );
    return data.data;
  },
  update: async (id: string, form: GarageItemGroupFormValue) => {
    const { data } = await v2HttpClient.patch<GroupEnvelope>(
      `${BASE}/${id}`,
      toGarageItemGroupPayload(form),
    );
    return data.data;
  },
  remove: async (id: string) => {
    const { data } = await v2HttpClient.delete<GroupEnvelope>(`${BASE}/${id}`);
    return data.data;
  },
};
