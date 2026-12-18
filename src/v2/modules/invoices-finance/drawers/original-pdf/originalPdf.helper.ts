/** MST công ty lấy từ tài khoản Cổng (`0318334886-003` → `0318334886`) */
export function taxCodeFromPortalUsername(username?: string | null): string {
  return (username ?? "").trim().split("-")[0] ?? "";
}
