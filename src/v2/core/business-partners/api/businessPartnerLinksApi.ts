import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { BusinessPartner } from "../domain/entities/businessPartner";
import type {
  BusinessPartnerLinkPayloadDto,
  BusinessPartnerLinksDto,
  BusinessPartnerListResultDto,
} from "./dtos/businessPartner.dto";

const BASE = "/api/v2/business-partners";

/** Liên kết giữa các đối tác: nối hai bản ghi có liên quan mà không gộp dữ liệu */
export const businessPartnerLinksApi = {
  list: async (partnerId: string) => {
    const { data } = await v2HttpClient.get<BusinessPartnerLinksDto>(
      `${BASE}/${partnerId}/links`,
    );
    return data.items;
  },
  create: async (partnerId: string, payload: BusinessPartnerLinkPayloadDto) => {
    await v2HttpClient.post(`${BASE}/${partnerId}/links`, payload);
  },
  remove: async (partnerId: string, linkId: string) => {
    await v2HttpClient.delete(`${BASE}/${partnerId}/links/${linkId}`);
  },
  /** Tìm đối tác để liên kết, cả khách hàng lẫn nhà cung cấp */
  search: async (search: string): Promise<BusinessPartner[]> => {
    const { data } = await v2HttpClient.get<BusinessPartnerListResultDto>(
      BASE,
      { params: { search: search.trim() || undefined, page: 1, pageSize: 20 } },
    );
    return data.items as BusinessPartner[];
  },
};
