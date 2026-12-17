import * as React from "react";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";

/**
 * Tham số URL của drawer phiếu dịch vụ (`useGarageCaseOpenParam` bên module cases-garage).
 * Không import module đó để tránh phụ thuộc vòng.
 */
const CASE_OPEN = "open";
const CASE_NEW = "new";
const CASE_FROM_RECEPTION = "fromReception";
const RECEPTION = "reception";

/**
 * Mở drawer phiếu dịch vụ trên trang Hoạt động garage (cùng trang chứa drawer phiếu tiếp nhận):
 * đóng phiếu tiếp nhận và đặt `open=<caseId>`.
 */
export function useOpenGarageCase() {
  return React.useCallback(
    (caseId: string) =>
      updateV2SearchParams((search) => {
        search.delete(RECEPTION);
        search.delete(CASE_FROM_RECEPTION);
        search.set(CASE_OPEN, caseId);
      }, "push"),
    [],
  );
}

/**
 * Mở form tạo phiếu dịch vụ điền sẵn từ phiếu tiếp nhận (`open=new&fromReception=<id>`).
 * Chưa tạo gì: phiếu chỉ được tạo và gắn khi người dùng bấm Lưu trong form.
 */
export function useCreateGarageCaseFromReception() {
  return React.useCallback(
    (receptionId: string) =>
      updateV2SearchParams((search) => {
        search.delete(RECEPTION);
        search.set(CASE_OPEN, CASE_NEW);
        search.set(CASE_FROM_RECEPTION, receptionId);
      }, "push"),
    [],
  );
}
