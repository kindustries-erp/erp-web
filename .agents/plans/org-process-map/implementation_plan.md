# Sơ đồ quy trình theo phòng ban và đơn vị con: Kế Hoạch Triển Khai (erp-web)

Plane: Story `[home] 11` KINDU-6043 (Task 6045–6056), Story `[garage-tabs-regroup] 2` KINDU-6044 (Task 6057, 6058). Cycle 25/01–29/01. Nối tiếp KINDU-6019.
Phạm vi: chỉ `erp-web`. Không đổi DB, không thêm API.

## Spec

1. Tầng 1 `/workflow`: mỗi hàng là một phòng ban công ty hoặc một đơn vị con gắn chi nhánh; cột Kế toán có sổ công ty và sổ từng đơn vị; tất cả hợp nhất ở cột báo cáo.
2. Phòng ban theo mô hình công ty lắp ráp, sản xuất, có phòng Mua hàng ở cả công ty lẫn Garage.
3. Đơn vị con: Garage (CN Phổ Quang, `PQ01`), VinFast (CN Đào Trí, `ĐT02`), Lê Văn Lương (`LVL03`, chỉ bán hàng không xuất hóa đơn và nhân sự).
4. Mỗi đơn vị con có quy trình con (tầng 2) chia hàng theo phòng ban của đơn vị.
5. Thêm chi nhánh mới chỉ cần khai dữ liệu (`ORG_UNITS`, một `SectionProcessDef`, locale).
6. Làm rõ tab của Hoạt động Garage, Mua hàng Garage, Tài chính Garage theo phòng ban: khảo sát, trình bảng đề xuất, chờ duyệt rồi mới sửa.

## Task

- [x] 1.1.1 `orgStructure.data.ts` + spec
- [x] 1.1.2 Locale VI/EN (`v2.home.company.org.*`)
- [x] 2.1.1 `companyFlow.ts`, `.lanes.ts`, `.edges.ts`, `.layout.ts` + spec
- [x] 2.1.2 `CompanyFlowPage` hook, mobile + spec
- [x] 3.1.1 Hàng theo phòng ban ở canvas tầng 2 (`department`, `departments`, `titleKey`)
- [x] 3.1.2 `garage.process.data.ts`
- [x] 3.1.3 `units.process.data.ts` (VinFast, Lê Văn Lương), `processGroup` trên menu
- [x] 3.1.4 Câu "Tôi muốn…" của Garage
- [x] 4.1.1 Cột Nguồn của Kế toán tách phòng ban công ty và đơn vị con
- [x] 6.1.1 `e2e:workflow` 24/24, `e2e:home` 10/10; hướng dẫn `e2e/.artifacts/workflow-accounting/`
- [x] 6.1.2 Skill `home`, `/sync-agents`
- [ ] 6.1.3 Final Gate
- [ ] 5.1.1 Khảo sát tab ba trang Garage, trình bảng đề xuất (dừng chờ duyệt)
- [ ] 5.2.1 Sửa tab theo bảng đã duyệt

## Khác với plan

- Thẻ sổ của đơn vị con ("Hạch toán Garage"…) nằm ở cột Kế toán và là lối mở quy trình con; không có thẻ "Hạch toán riêng" tách khỏi "Kế toán công ty".
- Garage và VinFast có `processGroup` trên menu: bấm tên nhóm hoặc ô phân hệ trên bản đồ Trang chủ mở trang quy trình của đơn vị, không còn lọc tại chỗ.
- Quy trình Garage dựng từ menu `sec-garage`, chưa dùng lại dữ liệu của module `garage-workflow` (sơ đồ đó theo trạng thái chứng từ, khác mục đích).
- Lê Văn Lương không có bước "về kế toán công ty" ở tầng 2 vì chưa xác định được trang nào ghi nhận doanh thu không hóa đơn.

## Session Checkpoint

- Active Task: `6.1.3`, sau đó `5.1.1`.
