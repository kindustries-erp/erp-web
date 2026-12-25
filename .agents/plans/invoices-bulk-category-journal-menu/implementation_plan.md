# Gom nút Phân loại vào menu chọn dòng, ẩn Nhật ký chung cũ, siết nút "Xem toàn công ty"

Structure: `/erp-ui-structure` | Repo: `erp-web` (chính), `erp-api` (1 câu thông báo) | Nhánh: `erp-master` | DB: không đổi

## Context: trả lời câu hỏi của anh

**1. Sao Phân loại là nút riêng?** Không có lý do kỹ thuật. Nút được đặt trên đầu trang từ đợt làm nút Đồng bộ (18/12). Menu của ô "đã chọn n dòng" lúc này chỉ có "So sánh hóa đơn". Đúng chuẩn bảng V2 thì Phân loại phải nằm trong menu đó, nên em chuyển vào.

**2. Nút "Xem toàn công ty" có kiểm quyền không?** Có, nhưng còn hở hai chỗ:

| Trang | Người chỉ được cấp một số chi nhánh | Người không bị giới hạn chi nhánh |
|---|---|---|
| Sao kê, Nhật ký chung, Báo cáo tài chính, Công nợ | Ẩn nút, đúng | Hiện nút, đúng |
| **Hóa đơn** | Ẩn nút, đúng | **Hở:** nút hiện cho cả người không phải admin, nhưng bản toàn công ty chỉ mở cho admin nên bấm vào ra "Không tìm thấy trang" |
| **Nhân sự** | **Hở:** nút vẫn hiện; bấm thì mất nhãn chi nhánh nhưng dữ liệu vẫn chỉ của chi nhánh đó | Hiện nút, đúng |

Theo code thì không lộ dữ liệu: API tự ép về chi nhánh được cấp (`erp-api/src/auth/guards/branch-scope.enforcer.ts`). Đây là lỗi hiển thị nút. Em mới đọc code, chưa chạy thử bằng tài khoản bị giới hạn.

## Sau khi làm

```
Trước:  [Phân loại (3)] [Đồng bộ ▾]        Đã chọn 3 ▾ → So sánh hóa đơn
Sau:                    [Đồng bộ ▾]        Đã chọn 3 ▾ → Phân loại hóa đơn
                                                         So sánh hóa đơn
Menu Kế toán
Trước:  Nhật ký chung · Nhật ký chung (v2)
Sau:    Nhật ký chung   (là bản mới)
```

Ví dụ: kế toán tích 3 hóa đơn, bấm "Đã chọn 3", chọn Phân loại hóa đơn, hộp chọn phân loại mở như hiện nay. Người không có quyền sửa không thấy mục này.

## Phạm vi

- **Nhật ký chung cũ:** bỏ khỏi menu, ô tìm nhanh và Trang chủ/Quy trình. Không xóa trang; gõ thẳng `/journal-entry` vẫn mở được để tra cứu.
- **Ngoài phạm vi:** "Báo cáo tài chính (v2)", "Hóa đơn điện tử (v2)" và các mục "(v2)" khác giữ tên; không mở Hóa đơn bản mới cho người không phải admin; không deploy Greenway.

## Tiền lệ trên Plane

KINDU-4634 (Nhật ký chung V2), KINDU-6314 và 6328 (trang hóa đơn). Chưa thấy việc trùng. Tạo Story mới có liên kết, trong module `invoices-finance-v2`, cycle hiện hành.

## Tiêu chí đạt

- AC-1: Phân loại nằm trong menu chọn dòng, chỉ hiện khi có quyền sửa; không còn nút riêng.
- AC-2: Menu, tìm nhanh, Trang chủ chỉ còn một "Nhật ký chung", mở bản mới; không còn chữ "(v2)" cạnh tên này trên giao diện VI và EN.
- AC-3: Nút "Xem toàn công ty" chỉ hiện khi bấm vào thật sự xem được toàn công ty.

## Task

### Phase 2: API
- [x] **2.1.1 Bỏ "(v2)" trong thông báo sổ cũ** (AC-2). `erp-api/src/accounting-core/helpers/legacy-posting.helper.ts` và spec nếu có so chuỗi. Verify: jest file liên quan.

### Phase 3: UI
- [x] **3.1.1 Đưa Phân loại vào menu chọn dòng** (AC-1). Tạo `invoices-finance/pages/invoiceBulkActions.tsx` kèm test: nhóm Phân loại (khi `canUpdate`) cộng `buildV2CompareBulkActions` có sẵn. `InvoiceShapePage.tabs.tsx` dùng hàm này, gọi `state.setBulkCategory({ ids, direction })`.
- [x] **3.1.2 Gỡ nút riêng** (AC-1). `InvoiceShapePage.actions.header.tsx`, `InvoiceShapePage.tsx`, test và stories: bỏ `selectedCount`, `onBulkCategory`.
- [x] **3.2.1 Bỏ bản cũ khỏi menu và tìm nhanh** (AC-2). `v2ShellNavigation.config.ts`, `useNavItems.tsx`, `useV2AdaptedNavSections.ts` và test: bỏ mục `journal-entry`.
- [x] **3.2.2 Trang chủ/Quy trình trỏ thẳng bản mới** (AC-2). `modules/home`: đổi thẻ, mũi tên và khóa hướng dẫn `journal-entry` thành `journal-entries-finance` (`homeLayout`, `homeFlows`, `orgStructure`, `accounting.process`, `guide/accounting.*`); bỏ thẻ sổ cũ và câu "Bút toán cũ nằm ở trang… trên menu"; sửa spec.
- [x] **3.2.3 Bỏ chữ "(v2)"** (AC-2). Mọi chuỗi "Nhật ký chung (v2)" / "General journal (v2)" trong locale V1, V2, tiêu đề trang, `core/routing/index.ts`, fixture và spec. Rà lại bằng grep.
- [x] **3.3.1 Nhân sự: ẩn nút khi bị giới hạn** (AC-3). `useEmployeeBranchScope.ts` trả thêm `locked`, tính bằng `restrictedV2BranchIds` có sẵn trên quyền `employees`; bị giới hạn thì nhãn vẫn giữ chi nhánh của mình; `EmployeesManagementActions.tsx` ẩn nút khi `locked`. Có test.
- [x] **3.3.2 Hóa đơn: ẩn nút với người không mở được bản toàn công ty** (AC-3). Thêm cờ `companyAdminOnly` cho `invoices-finance` trong `v2BranchScopedPages.config.ts`; `V2PageBranchScope` nhận cờ này và ẩn nút. Tách điều kiện của `AdminOnlyRoute` thành hàm dùng chung để nút và trang luôn cùng một luật. Có test.

### Phase 4: QC
- [x] **4.1.1 Kiểm tra tự động:** `bun run check:ci`, `bunx vitest --run`, test V1 của menu, `bun run type:check` phía API.
- [x] **4.1.2 E2E trên DB demo** (không dùng `.env` đang trỏ production; API chạy từ bản copy để không làm API 10002 của anh khởi động lại):
  - chọn 3 hóa đơn → menu → hộp Phân loại mở đúng 3 dòng, đóng lại không lưu;
  - menu và tìm nhanh chỉ còn một Nhật ký chung;
  - `daotri-branch.e2e.mjs`: thêm kiểm nút ở Nhân sự và Hóa đơn với tài khoản bị giới hạn, không bị giới hạn và admin.
- [x] **4.1.3 Tài liệu:** skill `erp-invoice`, `journal-entries-finance`, `home`, `ui-shell-and-theme.md`. Ghi chú AFFiNE tương ứng cập nhật nếu đăng nhập được, không thì báo treo.

Consistency Check: đạt. AC-1 ↔ 3.1.x; AC-2 ↔ 2.1.1, 3.2.x; AC-3 ↔ 3.3.x; cả ba kiểm ở 4.1.x.

## Rủi ro và quay lui

Không đổi dữ liệu hay hợp đồng API. Quay lui bằng revert commit. Rủi ro chính là Trang chủ thiếu thẻ do khóa `journal-entry` dùng nhiều nơi; spec "mỗi mục menu có đúng một thẻ" bắt được lỗi này.

## Sau khi duyệt

Tạo Story và Task trên Plane (KINDU) trước khi sửa file, lưu plan vào `.agents/plans/`. Làm xong thì báo anh; chỉ commit và push khi anh yêu cầu.
