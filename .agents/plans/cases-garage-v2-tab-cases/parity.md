# Parity V1 → V2: tab Phiếu dịch vụ và drawer chi tiết (đợt 1)

Task 0.1.1 (KINDU-2306). Đường dẫn V1 tính từ `erp-web/src/modules/garage/`.

> Cột "API V2" ở mục 1–5 ghi **tại thời điểm lập bảng** ("Task x", "THIẾU"). Trạng thái cuối của đợt 1 ở **mục 9** (2026-11-30).

Viết tắt:
- **Đợt**: `1` làm đợt này; `2` để đợt 2; `Bỏ` là code V1 không còn chạy.
- **API V2**: `Đủ` đã có; `Task x` đã có trong plan; `THIẾU` chưa có trong plan.
- `T/` = `components/organisms/garage-cases-table/`, `P/` = `components/organisms/garage-case-preview/`.

## 1. Cột

| Cột (khóa V1) | Nội dung, thao tác | Đợt | API V2 | Nguồn V1 |
| :--- | :--- | :-: | :--- | :--- |
| index | STT | 1 | Đủ | `T/GarageCasesTable.general-columns.tsx` |
| caseDate | Ngày tiếp nhận, lọc khoảng ngày | 1 | Đủ | `T/GarageCasesTable.date-columns.tsx` |
| ngayHoanThanhCongViec | Ngày kết thúc, không fallback | 1 | Đủ (`completedAt`) | `T/GarageCasesTable.date-columns.tsx` |
| createdAt, updatedAt | Lọc khoảng ngày | 1 | Đủ | `T/GarageCasesTable.date-columns.tsx` |
| dataAsOf | Dữ liệu lúc | Bỏ (anh duyệt) | — | `T/GarageCasesTable.date-columns.tsx` |
| caseCode | Mở drawer, mở tab Tài chính | 1 | Đủ | `T/GarageCasesTable.general-columns.tsx` |
| customer | Tên và mã khách, lọc trống | 1 | Đủ | `T/GarageCasesTable.general-columns.tsx` |
| statusName | Badge trạng thái | 1 | Đủ | `T/GarageCasesTable.general-columns.tsx` |
| classification | Dropdown sửa ngay trên dòng | 1 | Task 2.2.3, 2.3.3 | `T/GarageCasesTable.general-columns.tsx` |
| exclusionRules | Dropdown sửa 2 cờ trên dòng | 1 | Task 2.3.3 | `T/GarageCasesTable.general-columns.tsx` |
| branchName | Tên chi nhánh | 1 | Task 2.1.1 | `T/GarageCasesTable.general-columns.tsx` |
| soKhung, hangXe, dongXe, namSanXuat, doiTuongThanhToan | Dùng chung core | 1 | Đủ | `T/GarageCasesTable.vehicle-columns.tsx` |
| hasInvoice | Thuế GTGT, icon hóa đơn liên kết | 1 | Task 1.1.x, 2.1.1 | `T/GarageCasesTable.financial-columns.tsx` |
| doanhThu, chiPhi, loiNhuan, margin | Tiền và biên lãi | 1 | Đủ | `T/GarageCasesTable.financial-columns.tsx` |
| phaiThuKhachHang, phaiThuBaoHiem | Phải thu KH, BH | 1 | Task 1.1.x, 2.1.1, 2.1.2 | `T/GarageCasesTable.progress-columns.tsx` |
| collectionProgress, tienConPhaiThanhToan | Tiến độ thu, còn thu | 1 | Task 2.1.2 | `T/GarageCasesTable.progress-columns.tsx` |
| costProgress, tienConPhaiChi | Tiến độ trả, còn trả | 1 | Task 2.1.1, 2.1.2 | `T/GarageCasesTable.progress-columns.tsx` |

Thứ tự cột: view `overview` và `all_columns` để doanh thu/lãi trước tiến độ; view khác thì ngược lại (`T/GarageCasesTable.financial-columns.tsx`).

## 2. Lọc, sắp xếp, dòng tổng, chế độ xem

| Mục | Đợt | API V2 | Nguồn V1 |
| :--- | :-: | :--- | :--- |
| Lọc cột có danh sách giá trị, tìm trong cột, `__ALL_MATCHING__`, trống | 1 | Đủ phần lớn; khóa mới ở Task 2.1.2 | `T/GarageCasesTable.columns.tsx`, `T/GarageCasesTable.hook.ts` |
| Nhóm trạng thái: tất cả, báo giá, đang làm, kết thúc | 1 | Đủ; V1 suy theo tên, V2 theo `status`, đối chiếu ở Task 4.1.2 | `utils/garageCaseViewPresets.ts`, `T/GarageCasesTable.view-tabs.tsx` |
| Sắp xếp server | 1 | Đủ; cột mới ở Task 2.1.2 | `T/GarageCasesTable.hook.ts` |
| Phân trang, mặc định 20 dòng | 1 | Đủ | `T/GarageCasesTable.hook.ts` |
| Dòng tổng: tạm tính trang, lũy kế, toàn bộ | 1 | Task 2.1.2 (KH, BH, đã thu, còn thu, còn trả) | `T/GarageCasesTable.summary.tsx` |
| Làm mờ phiếu đã hủy | 1 | Đủ | `T/GarageCasesTable.summary.tsx` |
| View mặc định: Tổng quan, Đối soát, Tất cả cột | 1 | Không cần API | `utils/garageCaseViewPresets.ts` |
| Tạo, sửa, xóa, khôi phục view tùy chỉnh | 1 | Không cần API | `pages/GarageCases.tsx`, `components/GarageCaseViewConfigDrawer.tsx` |

## 3. Thanh công cụ và thao tác dòng

| Mục | Đợt | API V2 | Nguồn V1 |
| :--- | :-: | :--- | :--- |
| Nút chính Đồng bộ (sổ báo giá) | 1 | Đủ (task 2.4.1, 3.4.2). Hiện khi có quyền `create`; bắt buộc đủ hai ngày | `T/GarageCasesTable.tsx`, `components/GarageHeaderActions/GarageHeaderActionDrawers.tsx` |
| Đồng bộ lãi gộp: V1 truyền callback nhưng menu **không hiện** nút này | 1: chỉ API, không có nút | Task 2.4.1 | `components/GarageHeaderActions/buildGarageHeaderActions.tsx` |
| Xuất Excel theo bộ lọc | 1 | Đủ (task 2.4.2, 2.4.3, 3.4.2) cho bảng kê phiếu; không có ô chi nhánh | `components/GarageCaseExportDrawer/`, `components/GarageHeaderActions/` |
| Xuất Excel báo cáo kỳ (tab Tổng quan, cùng drawer V1) | **Chưa có** | Chưa có ở V2: cần plan riêng trước khi tắt V1 | `components/GarageExportDrawer/` |
| Sơ đồ quy trình (đã là module V2) | 1 | Không cần API mới | `components/GarageHeaderActions/GarageHeaderActionDrawers.tsx` |
| Dòng: xem chi tiết | 1 | Đủ | `T/GarageCasesTable.actions.tsx` |
| Dòng: chi tiết theo đối tượng (V1 mở cùng chỗ với xem chi tiết) | 1 | Đủ | `T/GarageCasesTable.actions.tsx` |
| Dòng: chỉnh sửa, phân loại (mở drawer ở chế độ sửa) | 1 | Đủ (task 3.4.1): mở thẳng form sửa; `openMode=edit` bỏ khỏi URL sau khi dùng | `T/GarageCasesTable.actions.tsx` |
| Dòng: đối soát (mở tab Tài chính) | 1, chỉ xem | Task 2.2.1 | `T/GarageCasesTable.actions.tsx` |

## 4. Drawer

| Khối | Đợt | API V2 | Nguồn V1 |
| :--- | :-: | :--- | :--- |
| Vỏ: tiêu đề, badge, 3 tab, cột phải thu gọn, skeleton, chuyển phiếu | 1 | Đủ | `components/GarageCaseStandaloneDrawer.tsx`, `components/drawer/hooks/useGarageCaseDrawerLogic.ts` |
| Chi tiết báo giá: đầu phiếu, chữ ký | 1 | Đủ | `P/components/QuotePreviewDocument.tsx` |
| Chi tiết báo giá: khối khách và xe | 1 | **THIẾU** (mục 5) | `P/components/document/QuoteDocumentInfoGrid.tsx` |
| Chi tiết báo giá: bảng phụ tùng, dịch vụ | 1 | **THIẾU một phần** (mục 5) | `P/components/document/QuoteDocumentTables.tsx`, `P/GarageCasePreview.helper.ts` |
| Chi tiết báo giá: cơ cấu chi phí, tổng kết, lãi dự kiến | 1 | **THIẾU** (mục 5) | `P/components/document/QuoteDocumentSummary.tsx`, `P/GarageCasePreview.helper.ts` <br>Anh chốt 2026-11-29: bỏ lãi dự kiến |
| Chế độ "Bảng dữ liệu" của báo giá: không component nào gọi | Bỏ | — | `P/components/QuotePreviewTables.tsx`, `P/components/QuotePreviewViewSwitch.tsx` |
| Tài chính: bảng phải thu và cấn trừ | 1, chỉ xem | Task 2.2.1; số KH/BH cần Task 1.1.x | `P/components/tables/quote-receivables-table/` |
| Tài chính: bảng phải trả và cấn trừ | 1, chỉ xem | Task 2.2.1 | `P/components/tables/quote-cost-summary-section/` |
| Tài chính: xem giao dịch ngân hàng, hóa đơn, PDF | 1: xem tóm tắt; 2: chứng từ gốc, PDF | Anh chốt 2026-11-30 (task 3.3.3): bảng tóm tắt từ API v2; chưa có màn xem V2 nào chỉ dùng API v2 | `components/GarageCaseFinancialsTab/GarageCaseFinancialsTab.tsx` |
| Tài chính: thanh toán theo dòng; thêm, xóa cấn trừ và hóa đơn | 2 | — | `components/organisms/case-line-payment-drawer/`, `components/GarageCaseSettlementDrawerModal.tsx`, `components/InvoiceSelectionDrawer.tsx` |
| Tài chính, cột phải: thông tin chung và hiệu quả kinh doanh (2 khối khác V1 đã ẩn) | 1 | Đủ (task 3.3.5): cảnh báo, thông tin chung, hiệu quả kinh doanh | `components/GarageCaseFinancialsTab/GarageCaseFinancialsRightPanel.tsx` |
| Chứng từ liên kết: sơ đồ | 1, chỉ xem | Task 2.2.2 | `components/GarageCaseStandaloneDrawer.tsx` |
| Chứng từ liên kết: thêm, gỡ, sửa | 2 | — | `components/GarageCaseStandaloneDrawer.tsx` |
| Khách hàng: 4 thẻ số, tỷ lệ thu hồi, phân nhóm tuổi nợ | 1 | Đủ (task 2.2.7, 3.3.4), số theo money-rules 2.9 | `components/GarageCasePartnerTab.tsx` |
| Khách hàng: bảng phiếu (STT, số CT, biển số, ngày, tổng, đã thu, còn nợ, tuổi nợ, trạng thái), dòng tổng, thao tác dòng | 1 | Đủ (task 3.3.4). Cột Tuổi nợ không lọc được như V1: API chưa có khóa lọc | `components/GarageCasePartnerTab.tsx` |
| Lịch sử: mốc dựng từ dữ liệu phiếu, hóa đơn, cấn trừ | 1 | Đủ (task 3.3.4). Mốc `updatedAt` ghi "Cập nhật gần nhất trên ERP"; bỏ tên người tiếp nhận (V1 trống 768/768) | `components/drawer/hooks/useGarageCaseDrawerLogic.ts` |
| Cột phải: thông tin chung, ghi chú ERP | 1 | Đủ (task 3.3.5). Khách luôn kèm nhãn tài khoản KGara; thêm danh sách cảnh báo ở đầu cột | `components/drawer/sections/GarageCaseGeneralInfoSection.tsx` |
| Cột phải: phân loại, 2 cờ loại trừ | 1 | Đủ (task 3.3.5 xem, 3.4.1 sửa). Xe tài khoản OJ khóa phân loại; xe OJ khóa cờ công nợ. Bấm vào phân loại ở chế độ xem không mở sửa (dùng nút Chỉnh sửa) | `components/drawer/sections/GarageCaseDefaultAttributesSection.tsx` |
| Cột phải: thuộc tính tùy chỉnh | 1 | Đủ (task 3.3.5 xem, 3.4.1 sửa). Mục đã tắt chỉ xem; đổi thuộc tính cha thì xóa giá trị con không còn hợp lệ | `components/GarageCaseStandaloneDrawer.tsx` |
| Cột phải: hiệu quả kinh doanh (giá vốn, gia công, hoa hồng, lãi có thuế) | 1 | Đủ (task 3.3.5) | `components/drawer/sections/GarageCaseBusinessPerformanceSection.tsx` <br>Anh chốt 2026-11-29: bỏ lãi gộp có thuế; số lấy từ `GET :id/gross-profit` |
| Chân drawer: đồng bộ chi tiết từ KGara | 1 | Đủ (task 2.4.1, 3.4.2). Nút thẳng; phiếu nhập tay bị khóa | `components/GarageCaseStandaloneDrawer.tsx` |
| Sửa, lưu, hủy, xác nhận khi đóng | 1 | Task 2.3.3 | `components/drawer/hooks/useGarageCaseDrawerLogic.ts` |

Mobile: mọi mục đợt 1 phải dùng được trên mobile (AC-9).

## 5. Khoảng trống ngoài plan

`cases_garage` và `case_lines_garage` cố ý không lưu `raw_data` (`erp-api/src/v2/modules/cases-garage/helpers/kgara-case.field-map.ts`). Phần Chi tiết báo giá V1 đọc từ `raw_data`.

Số phiếu staging có giá trị khác rỗng/0 trên tổng 768 (`erp_greenway_staging`, truy vấn chỉ đọc):

| Field KGara V2 chưa có | Số phiếu |
| :--- | --: |
| TongTienHang, TongTienThanhToan / TienChuaThue | 723 / 721 |
| TienThanhToanKH / TienThanhToanBH | 714 / 93 |
| DienThoaiKhachHang / DiaChiKhachHang | 753 / 624 |
| TienThue | 283 |
| SoKM / SoKMTruoc | 144 / 43 |
| XeLamBaoHiem / TienSauCheTai | 95 / 93 |
| TienKhauTruBaoHiem / TienChiPhiCheTai | 86 / 37 |
| NguoiMoiGioiName / TienHoaHongMoiGioi | 83 / 80 |
| TienChietKhau | 63 |
| GiamDinhVienName / TienHoaHongBaoHiem | 38 / 19 |

`TyLeChietKhau` cũng được đọc nhưng chưa đếm. Rỗng ở cả 768 phiếu: MaSoThue, TenLaiXe, YeuCauDichVu, SoMay, TienHoaHong, ChiPhiPhuTungNgoaiPhieu, ChiPhiGiaCongThueNgoai.

`TienThanhToanKH/BH` và `TienThue` đã nằm trong 3 cột của Task 1.1.1.

Dòng hạng mục: 750 phiếu có dòng trong `raw_data`. `case_lines_garage` chưa có các khóa sau mà báo giá V1 đọc (số dòng có khóa): `NhomInName`, `CoBaoHiemChiTiet`, `TienBaoHiemDuyet`, `HTThanhToanThueNgoaiCode` (5372), `TongVon` (1089), `CostAllocationType` (1087). Con số là số dòng có khóa, chưa lọc giá trị rỗng. Chưa so từng dòng giữa hai bên.

Ngoài `raw_data`:
- Chưa có route lãi gộp theo phiếu ở V2. V1: `cases/by-code/:code/gross-profit`.
- List V2 chưa có `agingDays`.
- V2 chưa lưu `dataAsOf`.

## 6. Quyết định (anh duyệt "OK A")
- Field mục 5 chiếu sang cột V2 (Task 1.1.1, 1.1.2, 1.1.4, 1.1.3, 2.2.6).
- Lãi gộp theo phiếu: Task 2.2.4. `agingDays`: Task 2.2.5. `dataAsOf`: bỏ.
- Dòng: khớp 5346/5372 theo `HdPhieuDichVuChiTietID`; giá vốn đơn vị, thành tiền, số lượng lệch 0. Không lấy `HTThanhToanThueNgoaiCode`.

## 7. Chênh lệch V1 ↔ V2 phát hiện khi làm (chờ anh chấp nhận ở AC-3)
- **Tên chi nhánh (2.1.1):** V2 hiện tên chi nhánh ERP (`branches_management`, staging: "Phổ Quang", 768/768). V1 tra `kgara_branches` theo `externalId`, không xét tài khoản, trong khi một mã có hai tên.
- **Tổng phải thu (đo 2026-11-29, `erp_greenway_staging`, chỉ đọc):** `total_amount_with_tax` (V2) khác `resolveStoredNetPayable` (V1) ở 1/768 phiếu, chênh 540.000. Phải thu KH lệch 0. Phiếu đó là `GN-PDV2611-0019` (Đang làm): 1 dòng hạng mục thành tiền 0, raw có `TongTienHang`/`TienChuaThue`/`TongTienThanhToan` = 0, chỉ `TienCoThue` = 540.000. V1 hiện 540.000 trên dòng nhưng dòng tổng cộng cột lưu = 0.
- **Còn phải trả, dòng tổng (2.1.2, đính chính 2026-11-29):** số trên từng phiếu và tạm tính trang giống nhau. **Lũy kế** V1 = `max(0, tổng chi phí − tổng đã chi)`, V2 = cộng số đã kẹp 0 từng phiếu (14 phiếu chi vượt, tổng vượt 69.477.760). **Toàn bộ** V1 lấy từ engine công nợ NCC (chỉ phiếu Kết thúc, từ 2026-07-01, không bị loại trừ, chi phí > 0; chỉ theo chi nhánh và khoảng ngày, bỏ qua tìm kiếm/lọc cột): 804.606.625 (163 phiếu). V2 cộng theo đúng bộ lọc đang xem: 2.364.764.655 (735 phiếu). **Chờ anh chốt.**
- **Sắp xếp:** V2 sắp theo đúng số còn phải trả; V1 sắp theo chi phí.
- **Dòng tổng VAT:** V1 không có, V2 cũng không (util giới hạn 10 khóa tổng, đã dùng đủ). Khi web cần sort cho `costProgress` / `collectionProgress` thì gửi `cost` / `totalAmountWithTax` như V1.


## 8. Nguyên tắc anh chốt (2026-11-29)
1. V2 tính độc lập, không liên quan V1.
2. V2 phải chuẩn hơn V1 để sau này tắt V1 hoàn toàn.

Hệ quả đã rõ: dòng tổng "còn phải trả" chọn phương án A (tổng đúng bộ lọc đang xem). Phần sửa plan đang chờ anh duyệt.

## 9. Trạng thái cuối đợt 1 (2026-11-30, task 4.3.1)

Cách kiểm: đọc code V2 hiện tại, cùng test và kiểm trình duyệt đã ghi trong plan (4.1.3). Lần rà này không mở lại trình duyệt.

| Nhóm | Kết quả |
| :--- | :--- |
| Mục 1, cột | Các cột đợt 1 có trong `GarageCaseColumnKey`; STT do `V2StandardTable` vẽ; `dataAsOf` đã bỏ. Thêm so với V1: cảnh báo, thu dư, chi dư. Phân loại và 2 cờ loại trừ đổi được ngay trên dòng |
| Mục 2, lọc, tổng, view | Có: nhóm trạng thái, dòng tổng, 3 view hệ thống, view tùy chỉnh (bảng dùng chung), làm mờ phiếu hủy. "Còn phải trả" toàn bộ tính theo bộ lọc đang xem (phương án A) |
| Mục 3, thanh công cụ, thao tác dòng | Đủ 5 thao tác dòng; đồng bộ, xuất bảng kê, sơ đồ quy trình |
| Mục 4, drawer | Đủ khối đợt 1. Khoảng trống ở mục 5 (báo giá) đã lấp; "lãi dự kiến" và "lãi gộp có thuế" bỏ theo quyết định |
| **Chưa có** | Xuất Excel báo cáo kỳ của tab Tổng quan; lọc, sắp cột Tuổi nợ ở tab Khách hàng (đã làm ở đợt 2, mục 10b) |
| Đợt 2 | Thêm, sửa, xóa cấn trừ và hóa đơn; thanh toán theo dòng; sửa liên kết sơ đồ; chứng từ gốc và PDF |

Mục 7: chênh lệch "còn phải trả" đã chốt phương án A (mục 8). Chênh lệch tên chi nhánh **chưa có xác nhận** (walkthrough mục 4).

## 10. Tác động phụ của các route ghi V1 (đợt 2, task 0.1.2, KINDU-2617, 2026-12-01)

Nguồn: `erp-api/src/kgara-api-core/controllers/kgara-case-financial.controller.ts`, `services/kgara-case-settlement-calc.service.ts`, `helpers/kgara-oj-debt-rule.helper.ts`, `hub/ledger-projector.port.ts`.

| Route V1 | Ghi | Sau khi ghi | V2 làm khác |
| :--- | :--- | :--- | :--- |
| `POST cases/:id/settlements` | thêm dòng `kgara_case_settlements` (không DTO class, không transaction) | `recalculateCaseSettlementSummary` (ghi `tien_da_thanh_toan`, `tien_con_phai_thanh_toan` của `kgara_cases`), rồi `projectCase` sổ nợ | DTO class; transaction có khóa phiếu; thêm `recomputeAmounts` V2 (V1 **không** tính lại `cases_garage`); chặn trùng giao dịch ngân hàng |
| `PATCH cases/:id/settlements/:sid` | sửa số tiền, nội dung, ghi chú, ngày, đối tác | như trên; chặn sửa dòng `ON_SYSTEM` | chặn thêm dòng có `cashflow_voucher_id` (sửa ở phiếu thu chi) |
| `DELETE cases/:id/settlements/:sid` | **xóa cứng** | như trên | xóa cứng theo Q2, có xác nhận và audit `before` đủ field |
| `POST cases/:id/linked-invoices` | thêm `kgara_case_linked_invoice` (bỏ qua nếu đã có) | `refreshOjDebtFlag`; có đổi cờ thì chiếu V2 (`notifyCaseProjector`) rồi sổ nợ | ghi cờ V2 trong cùng transaction, sổ nợ sau commit |
| `DELETE cases/:id/linked-invoices/:lid` | xóa cứng liên kết (không đụng cấn trừ, netoff) | như trên | như trên; audit `before` |

Ghi chú:
- V1 bỏ qua id tạm (`tmp-`, `manual-tmp-`) và id không phải UUID. V2 kiểm bằng `ParseUUIDPipe` (400).
- Lỗi chiếu sổ nợ ở V1 chỉ ghi log; V2 giữ cách này cho bước sau commit (script đối soát bắt lệch).
- Drawer thanh toán theo dòng V1 chỉ gọi lại 2 route thêm cấn trừ và thêm hóa đơn; không có route riêng.

**Tên chi nhánh (mục 7):** đóng. Anh chốt 2026-12-01 giữ tên chi nhánh ERP như V2 (Q3).

### 10b. Kết quả đợt 2 (2026-12-02, task 4.2.1, KINDU-2638)

Anh chốt 2026-12-01 (Q4): thanh toán garage chỉ qua phiếu thu chi garage V2, nên bảng route cấn trừ ở trên chỉ còn để tham khảo. V2 không làm route thêm, sửa, xóa cấn trừ và không có drawer thanh toán theo dòng.

| Việc của V1 | V2 sau đợt 2 |
| :--- | :--- |
| Thêm, sửa, xóa cấn trừ trên phiếu | Không làm (Q4). Tạo phiếu thu chi V2 từ tab Tài chính; phiếu tự chép sang bảng V1. Cấn trừ cũ chỉ xem |
| Drawer thanh toán theo dòng | Không làm (Q4) |
| Gắn, gỡ hóa đơn liên kết | Có: `POST`/`DELETE api/v2/cases-garage/:id/linked-invoices`, ghi bảng V1, cờ OJ cùng transaction, sổ nợ sau commit, audit. Web: tab Chứng từ và sơ đồ |
| Mở chứng từ gốc, PDF | Có: drawer hóa đơn V2 (PDF) và drawer giao dịch ngân hàng, tiền mặt V2 |
| Excel báo cáo kỳ tab Tổng quan | Có: 6 mục, tên sheet và cột như V1, nguồn số V2 (chênh lệch: `../cases-garage-v2-batch-2/period-report.md`) |
| Lọc, sắp cột Tuổi nợ tab Khách hàng | Có, phía server |
| Tên chi nhánh | Đóng: giữ tên ERP (Q3) |

Còn lại trước khi tắt V1: chặn Back/reload khi cấu hình còn thay đổi; đổi URL chính sang V2; smoke đợt 2 trên staging sau deploy (4.1.2); production: nạp bù phiếu thu chi và tính lại cảnh báo `SUPPORT_PENDING`.

Lỗi E2E phát hiện (3.6.5): form phiếu thu chi gửi nội dung và phương thức ngoài danh mục nên API trả 400; đã đổi thành ô chọn theo danh mục.
