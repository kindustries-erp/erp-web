type T = (key: string, fallback: string) => string;

/** Tiêu đề và mô tả trang theo tab đang mở (Tổng quan, Đề nghị mua hàng dịch vụ, Đơn mua hàng). */
export function garageProcurementHeading(t: T, activeTab: string) {
  if (activeTab === "overview")
    return {
      title: t("v2.garageProcurementRequests.pageTitle", "Mua hàng Garage"),
      description: t(
        "v2.garageProcurementRequests.pageDescription",
        "Việc còn dở của mua hàng Garage: đề nghị chờ duyệt, đơn chờ nhận hàng, đơn chờ thanh toán",
      ),
    };
  if (activeTab === "orders")
    return {
      title: t("v2.garageProcurementOrders.title", "Đơn mua hàng Garage"),
      description: t(
        "v2.garageProcurementOrders.description",
        "Đơn mua phụ tùng cho garage, nhận hàng qua phiếu nhập kho",
      ),
    };
  return {
    title: t(
      "v2.garageProcurementRequests.title",
      "Đề nghị mua hàng, dịch vụ Garage",
    ),
    description: t(
      "v2.garageProcurementRequests.description",
      "Đề nghị mua phụ tùng, duyệt trước khi lập đơn mua",
    ),
  };
}
