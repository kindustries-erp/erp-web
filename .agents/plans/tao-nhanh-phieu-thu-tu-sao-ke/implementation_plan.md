# Tạo nhanh phiếu thu từ sao kê trong chat "Vì sao còn nợ?"

Plane: không theo dõi (theo yêu cầu người dùng, 2026-12-26).

## Kết quả cần đạt

Sao kê gắn với một phiếu thu, phiếu thu gắn với phiếu dịch vụ. Người đối soát tạo phiếu thu ngay từ dòng sao kê trong chat.

## Quyết định đã chốt

- Dùng chung drawer "Tạo phiếu thu chi" (`GarageCashflowDrawer`), không dựng form riêng (người dùng yêu cầu 2026-12-26, thay cho hộp thoại riêng ở bản đầu).
- Drawer xếp lại: Đính kèm và Ghi chú lên trên, cạnh nhau; bốn nhóm đầu vừa một màn hình, chỉ cuộn để xem Đối tượng & chuyển khoản (người dùng yêu cầu 2026-12-26).
- Sao kê nhiều hơn số nợ: phiếu thu vẫn đủ số tiền sao kê, phần dư để chưa chia, bắt buộc ghi chú.
- Có quyền `GARAGE_CASHFLOW` CREATE thì thấy "Tạo phiếu thu"; chỉ được xem thì vẫn dùng nút xác nhận.
- Một dòng sao kê chỉ lập một phiếu thu, tính cả liên kết V1.

## Trạng thái

- [x] API `POST /api/v2/debt-diagnosis-garage/receipts` và test
- [x] Web: drawer nhận `preset.statement`, nối từ chat, test
- [x] E2E 9/9 PASS và chạy thử 41 dòng gợi ý trên `erp_greenway_production_clone_01`, 2026-12-26
- [x] Module skill và hướng dẫn có hình
- [x] Bố cục drawer vừa một màn 1440x900 (đo trên trình duyệt), điện thoại xếp dọc
- [x] Commit và push theo yêu cầu người dùng 2026-12-26 (API trước, web sau)
