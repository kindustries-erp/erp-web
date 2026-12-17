import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type { SpreadsheetSheet } from "@/v2/core/spreadsheet-core";
import type {
  SpreadsheetPersonalDetail,
  SpreadsheetPersonalListResponse,
  QuerySpreadsheetPersonalParams,
  SaveSpreadsheetPersonalPayload,
} from "./spreadsheetPersonalApi.types";

const BASE_URL = "/api/v2/spreadsheet-personal";

export const spreadsheetPersonalApi = {
  async list(
    params: QuerySpreadsheetPersonalParams = {},
  ): Promise<SpreadsheetPersonalListResponse> {
    const res = await v2HttpClient.get<SpreadsheetPersonalListResponse>(
      BASE_URL,
      { params },
    );
    return res.data;
  },

  async getById(id: string): Promise<SpreadsheetPersonalDetail> {
    const res = await v2HttpClient.get<SpreadsheetPersonalDetail>(
      `${BASE_URL}/${id}`,
    );
    return res.data;
  },

  async create(
    payload: SaveSpreadsheetPersonalPayload,
  ): Promise<SpreadsheetPersonalDetail> {
    const res = await v2HttpClient.post<SpreadsheetPersonalDetail>(
      BASE_URL,
      payload,
    );
    return res.data;
  },

  async update(
    id: string,
    payload: Partial<SaveSpreadsheetPersonalPayload>,
  ): Promise<SpreadsheetPersonalDetail> {
    const res = await v2HttpClient.patch<SpreadsheetPersonalDetail>(
      `${BASE_URL}/${id}`,
      payload,
    );
    return res.data;
  },

  async duplicate(id: string): Promise<SpreadsheetPersonalDetail> {
    const res = await v2HttpClient.post<SpreadsheetPersonalDetail>(
      `${BASE_URL}/${id}/duplicate`,
    );
    return res.data;
  },

  async remove(id: string): Promise<void> {
    await v2HttpClient.delete(`${BASE_URL}/${id}`);
  },

  async restore(id: string): Promise<SpreadsheetPersonalDetail> {
    const res = await v2HttpClient.patch<SpreadsheetPersonalDetail>(
      `${BASE_URL}/${id}/restore`,
    );
    return res.data;
  },

  async hardDelete(id: string): Promise<{ id: string }> {
    const res = await v2HttpClient.delete<{ id: string }>(
      `${BASE_URL}/${id}/permanent`,
    );
    return res.data;
  },

  async exportWorkbookBlob(
    title: string,
    sheets: SpreadsheetSheet[],
  ): Promise<Blob> {
    const res = await v2HttpClient.post<Blob>(
      `${BASE_URL}/export`,
      { title, sheets },
      { responseType: "blob" },
    );
    return res.data;
  },
};
