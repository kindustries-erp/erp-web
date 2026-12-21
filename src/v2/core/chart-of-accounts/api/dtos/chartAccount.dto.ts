import type {
  ChartAccount,
  ChartAccountOption,
} from "../../domain/chartAccount";

/** Danh sách chuẩn v2 của `/api/v2/chart-of-accounts-management` */
export interface ChartAccountListResultDto {
  items: ChartAccount[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface ChartAccountColumnOptionsDto {
  items: { label: string; value: string }[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface ChartAccountOptionsDto {
  items: ChartAccountOption[];
}

/** Backend bọc bản ghi đơn trong `{ message, data }` */
export interface ChartAccountEnvelopeDto {
  message: string;
  data: ChartAccount;
}

export interface ChartAccountPayloadDto {
  accountCode: string;
  accountName: string;
  accountType: string;
  /** `null` là bỏ tài khoản mẹ */
  parentId: string | null;
  description: string;
  isActive: boolean;
  isSplit: boolean;
}

/** `POST :id/generate-children`: số liệu nằm trong `extraData` */
export interface ChartAccountGenerateResultDto {
  items: ChartAccount[];
  extraData?: { created?: number; skippedExisting?: number };
}
