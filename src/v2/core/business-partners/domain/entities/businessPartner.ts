export type BusinessPartnerType = "CUSTOMER" | "VENDOR";
export type BusinessPartnerStatus = "ACTIVE" | "INACTIVE";

/** Phân hệ dùng chung danh mục đối tác; khớp PARTNER_SCOPE_GROUPS của API */
export const PARTNER_SCOPE_GROUPS = ["GARAGE", "VINFAST"] as const;
export type PartnerScopeGroup = (typeof PARTNER_SCOPE_GROUPS)[number];
export type PartnerLinkType = "SAME_ENTITY" | "RELATED";

/** Đối tác thuộc một phân hệ, kèm mã riêng của phân hệ đó (mã khách trên phiếu Garage) */
export interface BusinessPartnerScope {
  groupKey: PartnerScopeGroup | string;
  role: string;
  accountKey?: string | null;
  localCode?: string | null;
}

export interface BusinessPartnerLink {
  id: string;
  linkType: PartnerLinkType | string;
  note?: string | null;
  createdAt: string;
  partner: {
    id: string;
    code: string;
    name: string;
    taxCode?: string | null;
    partnerType: string;
  };
}

export interface BusinessPartner {
  id: string;
  code: string;
  name: string;
  displayName?: string | null;
  partnerType: BusinessPartnerType | string;
  taxCode?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  contactName?: string | null;
  status: BusinessPartnerStatus | string;
  notes?: string | null;
  scopes?: BusinessPartnerScope[];
  isDeleted?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BusinessPartnerFormValue {
  code: string;
  name: string;
  displayName: string;
  taxCode: string;
  phone: string;
  email: string;
  address: string;
  contactName: string;
  status: BusinessPartnerStatus;
  notes: string;
  /** Phân hệ đối tác thuộc về; lưu là thay toàn bộ */
  scopeGroups: string[];
}

export const emptyBusinessPartnerForm = (): BusinessPartnerFormValue => ({
  code: "",
  name: "",
  displayName: "",
  taxCode: "",
  phone: "",
  email: "",
  address: "",
  contactName: "",
  status: "ACTIVE",
  notes: "",
  scopeGroups: [],
});
