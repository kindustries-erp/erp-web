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
- [x] 6.1.3 Final Gate (commit `80fe3e7f`, CI xanh)
- [x] 5.1.1 Khảo sát tab ba trang Garage, trình bảng đề xuất (đã duyệt 2026-12-23)
- [x] 5.2.1 Sửa tab theo bảng đã duyệt (KINDU-6058, 2026-12-23)
  - Hoạt động Garage: chip theo đường đi của xe; phiếu OJ thành bộ chọn nguồn trong tab Phiếu dịch vụ.
  - Mua hàng Garage: thêm tab Tổng quan (ba số việc còn dở).
  - Tài chính Garage đổi tên Kế toán Garage; Chi phí vận hành thành tab, URL cũ chuyển hướng, mục menu riêng ẩn với người mở được Kế toán Garage.
  - Khác bảng đã duyệt: URL không có `tab` vẫn mở tab cũ (Tổng quan ở Hoạt động Garage, Đề nghị mua hàng ở Mua hàng Garage); người chỉ có quyền Garage mà không có quyền thu chi vẫn dùng trang riêng `/garage-opex`.

## Khác với plan

- Thẻ sổ của đơn vị con ("Hạch toán Garage"…) nằm ở cột Kế toán và là lối mở quy trình con; không có thẻ "Hạch toán riêng" tách khỏi "Kế toán công ty".
- Garage và VinFast có `processGroup` trên menu: bấm tên nhóm hoặc ô phân hệ trên bản đồ Trang chủ mở trang quy trình của đơn vị, không còn lọc tại chỗ.
- Quy trình Garage dựng từ menu `sec-garage`, chưa dùng lại dữ liệu của module `garage-workflow` (sơ đồ đó theo trạng thái chứng từ, khác mục đích).
- Lê Văn Lương không có bước "về kế toán công ty" ở tầng 2 vì chưa xác định được trang nào ghi nhận doanh thu không hóa đơn.

## Đợt 2: ma trận phòng ban × đơn vị, Kế toán trung tâm (KINDU-6059)

Yêu cầu: có lối vào thẳng; Garage, VinFast là tập con của nhiều phân hệ chứ không ngang cấp phòng ban; sơ đồ căn theo tiêu đề trang và hòa nền ở cả giao diện tối; phân hệ tổng nối với bản riêng của đơn vị; Kế toán là trung tâm.

- [x] 1.1.1 Mục menu "Quy trình" mở `/workflow`
- [x] 2.1.1 `orgStructure.data.ts`: `column`, `parent` cho bộ phận của đơn vị
- [x] 2.1.2 Bố cục ma trận, khung lồng đơn vị con (`companyFlow.layout.ts`, `.lanes.ts`)
- [x] 2.1.3 Mũi tên "cùng phân hệ" (`dotted`)
- [x] 2.2.1 Dải Kế toán trung tâm: sổ đơn vị → kế toán công ty → báo cáo
- [x] 3.1.1 Lõi `core/workflow`: `SEAMLESS` trong suốt, căn mép trái, `headerPassThrough`, cặp cạnh chỉ định cho bộ định tuyến
- [x] 3.1.2 Mobile: giữ danh sách theo phòng ban và đơn vị (không đổi cấu trúc)
- [x] 4.1.1 `e2e:workflow` 29/29 (ảnh sáng và tối), `e2e:home` 10/10
- [x] 4.1.2 Skill `home`, `v2-layout`
- [x] 4.1.3 Final Gate (commit `566243e2`, CI xanh)

Ghi chú: chiều "Kế toán điều phối ngược về phân hệ" chưa vẽ vì `homeFlows.data.ts` chưa có liên kết nào đi ra từ trang Kế toán.

## Đợt 3: Kế toán thành cột bao toàn công ty (KINDU-6070)

Yêu cầu: Kế toán là cột độc lập cuối cùng, trải hết công ty và các chi nhánh; ô giao giữa cột Kế toán và hàng chi nhánh là nhóm con của chi nhánh đó.

- [x] 1.1.1 Bố cục: bỏ dải ngang, thêm cột Kế toán và ô sổ theo hàng (`companyFlow.layout.ts`)
- [x] 1.1.2 Mũi tên: phân hệ sang ô sổ cùng hàng, sổ đơn vị về kế toán công ty
- [x] 1.2.1 Nhóm con của sổ Garage (Thu chi, Công nợ, Chi phí vận hành) mở đúng tab của Kế toán Garage
- [x] 1.3.1 `e2e:workflow` 30/30, `e2e:home` 10/10, skill `home`, Final Gate

Ghi chú: cột Kế toán rộng một ô, nhóm con xếp dọc dưới thẻ sổ để sơ đồ vẫn vừa chiều ngang ở màn 1366. VinFast và Lê Văn Lương chưa có trang kế toán riêng nên ô giao chỉ có thẻ sổ.

Việc nối tiếp ở plan khác: `[garage-payment-posting]` KINDU-6071 (mua hàng Garage: dùng ngay, lập phiếu chi từ đơn mua, hạch toán từng bước).

## Session Checkpoint

- Active Task: `None` cho plan này. Việc đang mở: KINDU-6071, task 2.1.1 (Gate 0, trình plan chi tiết).
