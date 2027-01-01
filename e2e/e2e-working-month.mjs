// Sao kê, sổ quỹ và hóa đơn mở ở "tháng này". Đầu tháng chưa có chứng từ thì bảng trống và kịch bản trượt dù app đúng.
// Helper này tìm tháng gần nhất có đủ dữ liệu rồi đặt ngày của trình duyệt về tháng đó; kịch bản tính số đối chiếu
// theo cùng `now`. Tháng này đủ dữ liệu thì giữ ngày thật.

const pad = (n) => String(n).padStart(2, "0");
const SOURCES = [
  ["sao kê", "/api/v2/cashflow-vouchers-management?sourceType=BANK"],
  ["hóa đơn mua vào", "/api/v2/invoices?direction=IN"],
  ["hóa đơn bán ra", "/api/v2/invoices?direction=OUT"],
];

const countOf = async (call, path, from, to) => {
  const ranges = encodeURIComponent(
    JSON.stringify({ periodDate: { from, to } }),
  );
  const r = await call("GET", `${path}&pageSize=1&date_ranges=${ranges}`);
  const total = (r.body?.data ?? r.body)?.pagination?.total;
  if (r.status !== 200 || !Number.isInteger(total))
    throw new Error(`Đếm dữ liệu theo tháng: ${path} trả ${r.status}`);
  return total;
};

/**
 * @param call hàm gọi API đã đăng nhập (`apiCall`)
 * @returns `now`: ngày dùng để tính tháng; `apply(page)`: đặt ngày đó cho trình duyệt, gọi trước khi mở trang
 */
export async function findWorkingMonth(call, { min = 5, lookBack = 12 } = {}) {
  const today = new Date();
  for (let offset = 0; offset < lookBack; offset++) {
    const first = new Date(today.getFullYear(), today.getMonth() - offset, 1);
    const [year, month] = [first.getFullYear(), first.getMonth()];
    const key = `${year}-${pad(month + 1)}`;
    const last = new Date(year, month + 1, 0).getDate();
    const counts = await Promise.all(
      SOURCES.map(([, path]) =>
        countOf(call, path, `${key}-01`, `${key}-${last}`),
      ),
    );
    if (counts.some((n) => n < min)) continue;
    const now = offset ? new Date(year, month, 15, 10) : today;
    const detail = SOURCES.map(([name], i) => `${counts[i]} ${name}`);
    console.log(`Tháng dùng để kiểm: ${key} (${detail.join(", ")})`);
    return {
      now,
      // setFixedTime chỉ đổi ngày, bộ hẹn giờ của trang vẫn chạy bình thường
      apply: (page) =>
        offset ? page.clock.setFixedTime(now) : Promise.resolve(),
    };
  }
  throw new Error(
    `${lookBack} tháng gần đây không tháng nào có đủ ${min} dòng mỗi loại`,
  );
}
