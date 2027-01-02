---
name: erp-invoice-web
description: Module tri thức Quản lý Hóa đơn Điện tử & Dashboard Hóa đơn (ERP Invoices & Dashboard) trong erp-web. Chứa toàn bộ cấu trúc UI, routing, DataTable columns, Drawers, Modals, XML/GDT Sync, SSE Progress, API client và các tương tác UX.
---

# 🎨 Module Tri Thức: Quản Lý Hóa Đơn Điện Tử (ERP Invoices) - Frontend (`erp-web`)

## 1. Tổng quan & Đăng ký Giao diện

> [!NOTE]
> Đặc tả chi tiết về Database Schema, Entity, DTOs, API Endpoints, Hạch toán Kế toán Kép Thông tư 99, 5-Slot Heartbeat Cron GDT Sync và Phân loại AI 9router của module Hóa đơn được lưu trữ tại:
> 👉 [`erp-invoice-api`](erp/erp-api/.agents/skills/modules/erp-invoice/SKILL.md)

Module Hóa đơn Điện tử quản lý tập trung toàn bộ hóa đơn đầu vào (`IN`), hóa đơn đầu ra (`OUT`), hóa đơn nháp (`DRAFT`), và Dashboard phân tích dòng tiền/thuế hóa đơn. Giao diện được cấu trúc theo chuẩn **Atomic Design (Atoms -> Molecules -> Organisms)** đáp ứng quy chuẩn No Blue Mandate, Tabular Numbers và Multi-tab Navigation.

- **Tài liệu đính kèm (V2)**: drawer chi tiết hóa đơn V2 (`/v2/invoices`, `InvoiceShapeDetailDrawer`) có tab con "Tài liệu & PDF" (tab Chi tiết) dùng `V2AttachmentsPanel` qua `/api/v2/invoices/:id/attachments` (xem module skill `file-attachments`). Màn V1 `/erp-invoices` đã cutover (Phase 5): workspace tài liệu, đếm file ở tab đối tác, form lưu file chờ (`hooks/flushInvoiceFileChanges.ts`) và ghép PDF tay khi import XML đều gọi V2 qua `api/invoiceFilesV2Api.ts` + `hooks/useInvoiceFilesV2.ts`; danh sách file lấy từ V2 (file XML thuần ẩn, `isOriginal` → nhãn "PDF gốc"). Trang V1 "Quản lý tài liệu" redirect sang `/v2/file-attachments` (`pages/AttachmentsRedirect.tsx`).
- **Cột "PDF gốc" (V2 `/invoices-finance`)**: key `pdfStatus` (`AVAILABLE` đã có file, `MISSING` chưa có, `FAILED` tải lỗi) trong `invoiceColumns.pdf.tsx`, có ở mọi chế độ xem. API V2 tính theo file thật (`pdf_file_key` hoặc file PDF trong `file_attachments`), không theo `pdf_source`: hóa đơn chép từ V1 có PDF nhưng `pdf_source` trống. V1 vẫn lọc bằng `column_filters.pdfSource`.
- **Tên menu** (KINDU-6990): `invoices-finance` tên "Hóa đơn"; `erp-invoices` (V1) hiện "Hóa đơn (legacy)" với quản trị viên (`erpInvoicesLegacy`), người dùng thường vẫn thấy "Hóa đơn".
- **URL bảng hóa đơn V2**: `/invoices-finance` (PageKey `invoices-finance`, trùng tên module). Link cũ `/invoices-v2`, `/erp-invoices-v2` tự chuyển và giữ tham số (`LEGACY_SLUGS`, `RENAMED_PAGE_KEYS`, `App.tsx`). API vẫn là `/api/v2/invoices`; trang V1 vẫn là `/erp-invoices`.
- **Cột và chế độ xem (`/invoices-finance`)**: Số HĐ, Ký hiệu HĐ, Đối tác, MST là bốn cột riêng (`invoiceColumns.identity.tsx`); bảng kê dòng hàng trong drawer vẫn gộp số và ký hiệu. Bộ cột từng chế độ khai báo ở `invoiceColumns.views.ts` (`VIEW_LAYOUTS`): Tổng quan ẩn Ký hiệu, Phân loại, Tài khoản và cụm thu chi; Kiểm toán hiện các cột đó, bỏ cụm tiền hàng và thuế; Thuế xếp Tiền trước thuế, Thuế suất, Tiền thuế, Tổng tiền liền nhau, bỏ cụm điều chỉnh, thu chi, hạch toán. Chọn lại chế độ thì ẩn/hiện và thứ tự về chuẩn, độ rộng tự kéo giữ nguyên. Mỗi tab mua vào, bán ra nhớ chế độ riêng (`readV2ViewState` phải truyền `v2ViewPresetStorage`).
- **Thuế suất**: DB lưu lẫn 0.08 và 8. Ô bảng qua `toVatPercent`, API lọc và sắp xếp theo `VAT_PERCENT_SQL`.
- **Popover "Bộ lọc" (`/invoices-finance`)**: `hooks/useInvoiceListFilter.ts`, chọn một mục, lưu ở `?in.status=` / `?out.status=` (`new`, `replacement`, `adjustment`, `pdf-available`, `pdf-missing`; "Tất cả" thì xóa khóa). Hai tab lọc riêng; đổi mục về trang 1 và giữ điều kiện khác. `invoiceQueryAdapter.ts` đổi sang `column_filters`; `pdf-missing` gồm cả `FAILED`; đã lọc đúng cột đó ở tiêu đề thì điều kiện ở cột thắng. Chế độ xem không lên URL.
- **PageKeys**:
  - `erp-invoices`: Quản lý tập trung Hóa đơn điện tử với 6 Tabs (`overview`, `in`, `in-lines`, `out`, `out-lines`, `draft`).
  - `erp-invoices-in`: (Legacy Slug) Tự động redirect sang `erp-invoices?tab=in`.
  - `erp-invoices-out`: (Legacy Slug) Tự động redirect sang `erp-invoices?tab=out`.
  - `erp-invoices-draft`: (Legacy Slug) Tự động redirect sang `erp-invoices?tab=draft`.
  - `invoice-dashboard`: (Legacy Slug) Tự động redirect sang `erp-invoices?tab=overview`.
- **Sidebar Group**: `accounting` (Kế toán & Tài chính) > **Menu Nhóm Hóa đơn (`InvoiceNavGroup` - Molecule L2)**:
  - Sub-menu 1: **"Hóa đơn"** (`/erp-invoices`) - Quản lý 6 tabs Hóa đơn điện tử (Mặc định mở `?tab=overview`).
  - Sub-menu 2: **"Công nợ theo đối tượng"** (`/invoice-debts`) - Theo dõi, đối soát giao dịch và phân tích tuổi nợ chi tiết theo từng khách hàng, nhà cung cấp (Mặc định mở `?tab=overview`).
- **Cấu trúc 6 Tabs trên giao diện chính (`/erp-invoices`)**:
  1. `tab=overview` (mặc định): **Tổng quan** (`InvoiceDashboard` - Báo cáo KPI, xu hướng dòng tiền, VAT, công nợ đối tác).
  2. `tab=in`: **Hóa đơn mua vào** (Header Table, chiều `IN`, Unified View & Filter Dropdown: `tax_tab` `[ Tất cả | Mới | Thay thế | Điều chỉnh ]` gom chung với `view_mode` Presets).
  3. `tab=in-lines`: **Bảng kê HHDV mua vào** (Lines Table, chiều `IN`, PillTab: `subcat` `[ Tất cả dòng | Hàng hóa | Chiết khấu ]`).
  4. `tab=out`: **Hóa đơn bán ra** (Header Table, chiều `OUT`, Unified View & Filter Dropdown: `tax_tab` gom chung với `view_mode` Presets).
  5. `tab=out-lines`: **Bảng kê HHDV bán ra** (Lines Table, chiều `OUT`, PillTab: `subcat`).
  6. `tab=draft`: **Hóa đơn nháp** (`ErpInvoicesDraftPage` - Quản lý hóa đơn SInvoice Viettel nháp).
- **Tiến trình Đồng bộ Tự động (5-Slot Heartbeat Cron & Live SSE)**:
  - Hệ thống backend tự động đồng bộ định kỳ tại **5 mốc giờ chuẩn: 09:15, 15:15, 16:15, 17:15, 21:15 (Asia/Ho_Chi_Minh)**.
  - Frontend kết nối thời gian thực qua Server-Sent Events (`useInvoiceSyncProgress`) để hiển thị Notification banner tiến trình đồng bộ GDT, cảnh báo mật khẩu/captcha hoặc tỷ lệ thành công.
- **Drawer Đồng bộ hóa đơn (lai V1/V2)**:
  - Container V1 `InvoiceImportSyncDrawer` giữ hook, SSE, store; không import organism anh em. Modal XML, chi tiết HĐ và bảng kết quả XML đi qua slot do `ErpInvoicesTabSyncDrawers` cung cấp (xem mục 3.8).
  - Giao diện là `InvoiceSyncDrawer` v2 (`src/v2/core/invoices/drawers/`), bố cục giống drawer Xuất Excel Garage: cột trái là tiến độ/kết quả hoặc luồng file XML; cột phải là **một** section "Điều kiện đồng bộ" gồm: pill Nguồn (Từ hệ thống / Tải file lên), pill Chiều (Mua vào / Bán ra), dòng trạng thái tài khoản Cổng Thuế (`InvoiceSyncCredentialRow`), pill kỳ `V2PeriodPicker` (Tuần / Tháng / Quý / Tùy chỉnh), dòng ước tính và nút "Bắt đầu đồng bộ" full width.
  - Nút "Tải lại XML" nằm ở footer (`invoiceSyncDrawer.actions.ts`, căn trái), không nằm trong section. Dùng `bulkDownloadXml({direction})`, không nhận kỳ.
  - Kỳ chọn qua `useInvoiceSyncPeriod` (`unit`: week | month | quarter | custom). Chỉ ở "Tùy chỉnh" mới sửa được hai ô ngày; không giới hạn độ dài khoảng ngày, API tự chia cửa sổ.
  - Ước tính số lượt quét dùng cửa sổ 9 ngày (`GDT_QUERY_WINDOW_DAYS`, mặc định API 9).
- **Breadcrumbs**:
  - `erp-invoices`: `Kế toán` > `Hóa đơn điện tử`
- **Route Components**:
  - `src/pages/ErpInvoicesPage.tsx` (Core Container Page cho `/erp-invoices`)
  - `src/pages/ErpInvoicesInPage.tsx` & `src/pages/ErpInvoicesOutPage.tsx` (Legacy Forwarders)
  - `src/pages/ErpInvoicesDraftPage.tsx` (Forwarder & Multi-tab Embedded Page)
  - `src/pages/InvoiceDashboard.tsx` (Forwarder & Multi-tab Embedded Page)
  - `src/pages/EInvoice.tsx`

---

## 2. Cấu trúc Source Code Frontend (Atomic Design)

```text
src/modules/erp-invoices-core/
├── api/
│   ├── erpInvoicesCoreApi.ts                  # API Client chính: CRUD, Sync GDT, File R2, Bulk Net-Off, Post/Unpost
│   ├── erpInvoicesCoreApi.spec.ts             # Unit test error handling và blob parsing
│   └── erpInvoiceDashboardApi.ts              # API Client cho Dashboard KPI & đối tác
├── components/
│   ├── index.ts                               # Unified barrel export (Atoms, Molecules, Organisms)
│   ├── atoms/                                 # CÁC THÀNH PHẦN NGUYÊN TỬ CƠ BẢN (Tầng 1)
│   │   ├── adjustment-type-badge/             # Badge phân loại hóa đơn điều chỉnh (Tiền, Thông tin, Số lượng, Thay thế)
│   │   ├── original-pdf-status-badge/         # [NEW] Badge hiển thị trạng thái tải PDF gốc nhà cung cấp (VinFast, MISA, Viettel...)
│   │   └── invoice-status-badge/              # Badge trạng thái xử lý thuế, hạch toán, hóa đơn gốc
│   ├── molecules/                             # CÁC PHÂN TỬ GIAO DIỆN TÁI SỬ DỤNG (Tầng 2)
│   │   ├── adjustment-original-invoice-card/  # Thẻ hiển thị HĐ gốc (#1474 C26TGA, ngày, tiền, link mở chi tiết)
│   │   ├── adjustment-financial-summary/      # Card tóm tắt tài chính so sánh Trước -> Điều chỉnh -> Hiệu lực
│   │   ├── adjustment-info-diff-card/         # Card hiển thị khác biệt thông tin (Biển số xe, Lệnh sửa chữa)
│   │   ├── adjustment-items-table/            # Bảng so sánh chi tiết từng dòng hàng hóa điều chỉnh (StandardTable Spreadsheet)
│   │   ├── provider-lookup-info-card/         # [NEW] Card thông tin nhà cung cấp, mã tra cứu, copy 1-chạm & mở portal
│   │   ├── coming-soon-tab-content/           # Placeholder tab đang hoàn thiện
│   │   ├── erp-invoice-attachments-sub-tab/   # Sub-tab quản lý danh sách file đính kèm
│   │   ├── erp-invoice-pdf-preview/           # Khung xem trước file PDF inline
│   │   ├── invoice-attachments-cell/          # Cell hiển thị icon & số lượng file đính kèm
│   │   ├── invoice-date-range-slot/           # Slot chọn khoảng thời gian lập hóa đơn
│   │   ├── invoice-document-preview-frame/    # Khung render văn bản hóa đơn trực quan
│   │   ├── invoice-file-list/                 # Danh sách file đính kèm kèm thao tác tải/xóa
│   │   ├── invoice-file-upload-section/       # Phân khu tải lên file PDF/XML/ZIP
│   │   ├── invoice-items-popover/             # Popover xem nhanh các dòng hàng của hóa đơn
│   │   ├── invoice-no-cell/                   # Cell hiển thị số HĐ, ký hiệu và copy nhanh
│   │   ├── invoice-partner-cell/              # Cell hiển thị thông tin đối tác & MST
│   │   ├── invoice-view-mode-combobox/        # Combobox chọn chế độ xem (Tổng quan / Đối soát / Custom)
│   │   ├── settlement-progress-card/          # Card hiển thị tiến độ đối soát & thanh toán
│   │   ├── settlement-voucher-list/           # Danh sách chứng từ thanh toán đã cấn trừ
│   │   ├── smart-match-comparison-popover/    # Popover so sánh gợi ý khớp tự động
│   │   ├── smart-suggestion-card/             # Card gợi ý ghép chứng từ thông minh
│   │   ├── vietnam-invoice-template/          # Template render hóa đơn điện tử chuẩn mẫu VN
│   │   ├── voucher-netoff-input/              # Input nhập số tiền cấn trừ có format số
│   │   ├── xml-import-result-summary/         # Tóm tắt kết quả import XML (thành công/trùng/lỗi)
│   │   ├── xml-upload-dropzone/               # Vùng kéo thả upload tệp XML/ZIP
│   │   └── xml-upload-file-list/              # Danh sách tệp XML chờ phân tích
│   └── organisms/                             # CÁC KHỐI CHỨC NĂNG & MÀN HÌNH HOÀN CHỈNH (Tầng 3)
│       ├── invoice-sync-advanced-modal/       # [NEW] Modal kích hoạt đồng bộ GDT nâng cao & tải PDF gốc nhà cung cấp
│       ├── erp-invoice-adjustment-section/    # DrawerSection chuyên dụng đối soát HĐ gốc/điều chỉnh ở Cột Trái (Main)
│       ├── related-invoice-sidebar-section/   # (Legacy) Section hiển thị HĐ liên quan trong Sidebar Drawer
│       ├── erp-invoices-tab/                  # Container Header Table (/erp-invoices?tab=in / out)
│       │   ├── ErpInvoicesTab.tsx             # Main component tích hợp SpreadsheetPageTemplate
│       │   ├── ErpInvoicesTab.hook.tsx        # Custom hook điều khiển lifecycle & dữ liệu tab
│       │   ├── ErpInvoicesTab.helper.ts       # Format số liệu & export helpers
│       │   ├── ErpInvoicesTabHeaderSection.tsx# Header toolbar, PillTabs thuế, search, action buttons
│       │   ├── ErpInvoicesTabColumns.tsx      # Khai báo dynamic columns theo view preset
│       │   ├── ErpInvoicesTabDrawers.tsx      # Quản lý mount các Drawer liên quan
│       │   ├── ErpInvoicesTabSyncDrawers.tsx # Drawer đồng bộ: một GdtPortalAuthDrawer, modal nâng cao, slot XML
│       │   ├── ErpInvoicesTabBulkModals.tsx   # Quản lý mount các Modals thao tác hàng loạt
│       │   ├── columns/                       # Thư mục chứa cấu hình chi tiết từng cột
│       │   └── hooks/                         # Sub-hooks quản lý pagination, filters, selections
│       ├── erp-invoice-items-section/         # Lines Table (/erp-invoices?tab=in-lines / out-lines)
│       │   ├── ErpInvoiceItemsSection.tsx     # Bảng phẳng hiển thị toàn bộ chi tiết dòng hàng
│       │   ├── ErpInvoiceItemsSection.hook.tsx# Hook quản lý store, filters và subcategory PillTabs
│       │   ├── ErpInvoiceItemsSection.columns.tsx # Cột hiển thị chi tiết dòng mặt hàng
│       │   └── hooks/                         # Hooks hỗ trợ query dòng hàng
│       ├── erp-invoice-detail-drawer/         # Drawer Chi Tiết Hóa Đơn Chuẩn Hóa
│       │   ├── ErpInvoiceDetailDrawer.tsx     # Vỏ V2StandardDrawer (3 Top Tabs, 2-columns, xl); dùng chung cho list và standalone
│       │   ├── ErpInvoiceDetailDrawer.presentation.hook.tsx # Ghép nội dung/tab/panel phải và trạng thái trình bày
│       │   ├── ErpInvoiceDrawerTabs.tsx       # Helper/Hook builder 3 Top Navigation Tabs cho Drawer (< 160 LoC)
│       │   ├── ErpInvoiceDetailDrawerModals.tsx# Sub-organism gom 4 selection modals (Bank NetOff, PO, SO, Case < 80 LoC)
│       │   ├── ErpInvoiceDetailDrawer.hook.tsx# Hook quản lý form state, mode xem/sửa, deep links & auto-calculate
│       │   ├── ErpInvoiceDetailDrawer.state.ts# Initial state & validation schema
│       │   ├── ErpInvoiceAccountingSection.tsx# Section hạch toán kế toán chuẩn V2 DrawerSection, Badge, V2Button (< 180 LoC, match theme sáng/tối)
│       │   ├── ErpInvoiceAccountingSection.helper.ts# Helper độc lập buildDefaultAccountingLines tính toán định khoản Nợ/Có (< 120 LoC)
│       │   ├── ErpInvoiceAccountingSection.test.tsx# Unit tests co-located kiểm thử toàn diện view/edit mode & helper
│       │   ├── ErpInvoiceInternalMain.tsx     # Cột Trái: ErpInvoiceAdjustmentSection (trên đầu), Bảng hàng, PDF
│       │   └── ErpInvoiceInternalSidebar.tsx  # Cột Phải: Tra cứu/PDF, Thông tin chung, debtSlot, Thuộc tính mặc định & tùy chỉnh
│       ├── erp-invoice-settlement-right-panel/# Cột phải tab Chứng từ & Tài chính (tái sử dụng Sidebar + DebtSection)
│       │   ├── ErpInvoiceSettlementRightPanel.tsx # Container kết hợp Sidebar với debtSlot
│       │   └── ErpInvoiceSettlementDebtSection.tsx# Section Công nợ & Mục tiêu cấn trừ
│       ├── erp-invoice-settlement-tab/        # Tab Tài chính & Đối soát hợp nhất trong Drawer
│       │   ├── ErpInvoiceSettlementTab.tsx    # Giao diện đối soát: Sub-tabs Sao kê & Sổ quỹ
│       │   ├── ErpInvoiceSettlementTab.hook.ts# Hook tính toán dư nợ, auto-match, net-off actions
│       │   └── context/                       # Context chia sẻ state chọn giao dịch & số dư
│       ├── erp-invoice-unified-settlement-table/ # Bảng hợp nhất giao dịch ngân hàng & sổ quỹ
│       ├── erp-invoice-partner-tab/           # Tab Đối tác & Chi tiết hóa đơn (Chuẩn Atomic 5 tầng < 180 LoC)
│       │   ├── ErpInvoicePartnerTab.tsx       # Root Organism điều phối 3 sub-views (details, accounting, linked_docs < 110 LoC)
│       │   ├── ErpInvoicePartnerTab.hook.ts   # Custom hook - state tab chính/tab con, partner info, preview
│       │   ├── ErpInvoiceDetailTabNav.tsx     # Molecule điều hướng 3 sub-pills (Chi tiết HĐ, Hạch toán, Chứng từ liên kết < 100 LoC)
│       │   ├── ErpInvoicePartnerTabNav.tsx    # Barrel & Sub-nav của tab Đối tác (< 100 LoC)
│       │   ├── ErpInvoiceLinkedDocsSection.tsx# Sub-organism Sơ đồ luồng chứng từ liên kết & Traceability (< 110 LoC)
│       │   ├── ErpInvoicePartnerTabEmpty.tsx  # Molecule trạng thái rỗng khi đối tác chưa có MST/Tên (< 50 LoC)
│       │   ├── ErpInvoicePartnerRightPanel.tsx# Section hồ sơ đối tác ở cột phải (< 150 LoC)
│       │   └── ErpInvoicePartnerLinesSection/ # Sub-organism cho Sub-tab 3 (Chi tiết HHDV đối tác, < 180 LoC/file)
│       ├── erp-invoice-standalone-drawer/     # Drawer xem nhanh độc lập từ các màn hình khác
│       ├── partner-invoice-drawer/            # Drawer danh sách hóa đơn theo từng đối tác
│       ├── invoice-view-config-drawer/        # Drawer cấu hình View Mode & Tùy chỉnh cột
│       ├── invoice-posting-drawer/            # Drawer hạch toán sổ cái kép 1 hóa đơn
│       ├── invoice-bulk-posting-drawer/       # Drawer hạch toán / hủy hạch toán hàng loạt
│       ├── invoice-export-drawer/             # Drawer xuất Excel tác vụ nền SSE (2 chế độ: Theo kỳ hoặc Theo filter bảng hiện tại)
│       ├── gdt-portal-auth-drawer/            # Drawer đăng nhập Cổng Thuế GDT kèm giải Captcha
│       ├── erp-attachment-select-drawer/      # Drawer chọn tệp đính kèm từ kho chung
│       ├── bulk-edit-drawer/                  # Drawer sửa hàng loạt (gán Chi nhánh, Ghi chú)
│       ├── invoice-xml-import-modal/          # Modal xác nhận import XML/PDF
│       ├── voucher-netoff-selection-modal/    # Modal chọn giao dịch ngân hàng để cấn trừ
│       ├── purchase-order-selection-modal/    # Modal chọn Đơn mua hàng (PO) liên kết
│       ├── sales-order-selection-modal/       # Modal chọn Đơn bán hàng (SO) liên kết
│       ├── garage-case-selection-modal/       # Modal chọn Phiếu dịch vụ Garage liên kết
│       ├── all-bank-transactions-table/       # Bảng hiển thị tất cả giao dịch ngân hàng
│       ├── selected-bank-transactions-table/  # Bảng giao dịch đang được chọn để cấn trừ
│       ├── voucher-netoff-right-panel/        # Panel thao tác cấn trừ phiếu chi/thu
│       ├── erp-invoice-general-info/          # Section thông tin chung hóa đơn (Số, Ngày, Chi nhánh)
│       ├── erp-invoice-detail-lines-table/    # Bảng chi tiết mặt hàng trong form drawer
│       ├── erp-invoice-netoff-section/        # Section hiển thị lịch sử cấn trừ trong form
│       ├── erp-invoice-linked-documents/      # Section chứng từ liên kết (PO/SO/Garage/Bank)
│       ├── erp-invoice-default-attributes-section/ # Section thuộc tính động & Module Config
│       ├── erp-invoice-pdf-upload/            # Section upload và quản lý file PDF đính kèm
│       ├── off-system-manual-section/         # Section xử lý chứng từ ngoài hệ thống
│       ├── related-invoice-sidebar-section/   # Section hóa đơn gốc liên quan (thay thế/điều chỉnh)
│       ├── xml-import-result-tables/          # Bảng chi tiết danh sách hóa đơn sau import XML
│       ├── invoice-document-workspace/        # Workspace xem trước văn bản hóa đơn
│       └── invoice-detail-wrapper/            # Wrapper bao bọc modal chi tiết hóa đơn
├── layout-navigation/                         # LIÊN KẾT ĐIỀU HƯỚNG SIDEBAR CHUẨN UI ATOMIC (Tầng 2 - Molecule)
│   └── invoice-nav-group/                     # Molecule L2: Nhóm menu Hóa đơn & Chi tiết theo đối tượng
│       ├── InvoiceNavGroup.tsx                # Component TSX render NavGroup + 2 sub-items
│       ├── InvoiceNavGroup.hook.ts            # Hook quản lý active routes & handlers
│       ├── InvoiceNavGroup.type.ts            # Props contract
│       └── InvoiceNavGroup.test.tsx           # Co-located unit test
├── context/
│   └── InvoicePreviewModeContext.tsx          # Context quản lý chế độ xem trước (Preview Mode)
├── hooks/
│   ├── useErpInvoiceForm.ts                   # Core Form Hook: State, validation, Module Config, auto-calc
│   ├── useErpInvoiceForm.spec.ts              # Unit tests cho useErpInvoiceForm
│   ├── useErpInvoiceListStore.ts              # Zustand store quản lý state header table (IN/OUT)
│   ├── useErpInvoiceItemsStore.ts             # Zustand store quản lý state lines table (IN/OUT)
│   ├── useErpInvoicesList.ts                  # Query & state hook cho header table kèm filterPanel
│   ├── useErpInvoiceItemsList.ts              # Query & state hook cho lines table kèm subcat
│   ├── useErpInvoiceUrlSync.ts                # Hook đồng bộ URL query params và drawer state
│   ├── useErpInvoicesParallelPrefetch.ts      # Prefetch dữ liệu song song tối ưu tốc độ chuyển tab
│   ├── useErpInvoicesQueryConfigs.ts          # Cấu hình React Query keys & caching strategies
│   ├── useInvoiceSyncProgress.ts              # SSE Hook lắng nghe tiến trình đồng bộ GDT tự động
│   ├── useInvoiceExportProgress.ts            # SSE Hook theo dõi tiến độ tác vụ xuất Excel nền
│   ├── useInvoiceXmlUpload.ts                 # Hook state file XML (chọn, gỡ, ghép tự động XML–PDF); import qua mutation
│   ├── useInvoiceXmlImportMutation.ts         # Mutation import XML tự động và ghép PDF tay theo HĐ đã chọn
│   ├── invoiceXmlPairing.helper.ts            # Helper thuần: ghép XML–PDF, tách file ghép tay, phân loại preview
│   ├── useBulkDownloadXmlMutation.ts          # Mutation tải lại XML theo chiều
│   ├── usePortalConfigQuery.ts                # Query cấu hình Cổng Thuế (nguồn duy nhất, key ["erp-invoices","portal-config"])
│   ├── usePortalSync.ts                       # Đồng bộ GDT: cấu hình qua query, sync(type, range) qua mutation
│   ├── portalSyncError.helper.ts              # Ánh xạ mã lỗi GDT sang khóa i18n và cờ cần đăng nhập lại
│   └── useInvoiceSyncProgressStore.ts         # Zustand store tiến trình đồng bộ (SSE và log)
├── locales/
│   └── vi.ts                                  # Bản dịch tiếng Việt chuyên biệt cho module Hóa đơn
└── utils/
    ├── gdtCaptchaSolver.ts                    # Thuật toán OCR giải mã Captcha SVG Cổng Thuế GDT
    ├── invoiceTaxCodeAccounting.ts            # Quy tắc map tài khoản kế toán theo MST đối tác
    ├── outInvoiceDisplay.ts                   # Helper phân loại dòng hóa đơn đầu ra
    └── uom.helper.ts                          # Helper chuẩn hóa đơn vị tính
```

---

## 3. Thành phần Giao diện & Logic Trọng tâm

### 3.1. Bảng Dữ liệu Hóa đơn (`ErpInvoicesTab`)
- **Khung giao diện**: Sử dụng `<SpreadsheetPageTemplate>` với 4 Top-level Tabs và thanh tính tổng (Summary footer) cố định bên dưới.
- **Phân rã Atomic Component**:
  - `ErpInvoicesTab.tsx`: Wrapper tích hợp template.
  - `ErpInvoicesTab.hook.tsx`: Điều khiển pagination, sorting, filters, và bulk selection.
  - `ErpInvoicesTabHeaderSection.tsx`: Chứa các nút chức năng, PillTabs Thuế, Search bar, View mode combobox.
  - `ErpInvoicesTabDrawers.tsx` & `ErpInvoicesTabBulkModals.tsx`: Độc lập hóa logic mở đóng các drawers và modals.
- **PillTabs Phân loại Thuế (API-driven & Cô lập)**:
  - Các tab: `Tất cả` (`all`), `Mới` (`new`), `Thay thế` (`replacement`), `Điều chỉnh` (`adjustment`).
  - Quản lý qua `activeTaxTab` trong `useErpInvoiceListStore` theo từng chiều `IN` và `OUT` riêng biệt, không bị rò rỉ khi chuyển tab.
- **Chế độ xem & Tùy chỉnh cột (View Mode Combobox & Drawer)**:
  - `invoice-view-mode-combobox`: Cho phép chọn giữa các preset chế độ xem (`Tổng quan`, `Kiểm toán / Đối soát`, và custom views). Quản lý độc lập theo `actualTableId` (`erp-invoices-table-IN` vs `erp-invoices-table-OUT`).
  - `invoice-view-config-drawer`: Drawer cấu hình view mode chuẩn `StandardFormDrawer` layout `1-column`, chia 3 nhóm cột (*Thông tin chung*, *Thuế & Trạng thái*, *Số tiền*), hỗ trợ chỉnh sửa cả view mặc định và view tự tạo, có nút **"Khôi phục mặc định"** (Reset to factory settings).
- **Chuyển đổi Tab Sạch sẽ (`handleTabChange`)**:
  - Khi chuyển qua lại giữa các tabs, query params trên URL tự động làm sạch và chỉ phản ánh các bộ lọc / pill tabs của tab đích, đồng thời khôi phục chính xác trạng thái của tab cũ khi quay lại.

### 3.2. Bảng Chi Tiết Dòng Hàng (`ErpInvoiceItemsSection` - Tab `in-lines` / `out-lines`)
- **Khung giao diện**: Hiển thị phẳng toàn bộ các dòng mặt hàng từ các hóa đơn với thanh tính tổng `summaryRow` và `PillTabs` phân loại dòng (`Tất cả dòng`, `Hàng hóa`, `Chiết khấu`).
- **Phân rã Module**: Chia tách thành `ErpInvoiceItemsSection.tsx`, `ErpInvoiceItemsSection.hook.tsx`, `ErpInvoiceItemsSection.columns.tsx` độc lập.
- **Store & Bộ lọc Riêng biệt**: Quản lý qua `useErpInvoiceItemsStore` độc lập cho từng chiều `IN` và `OUT`. Tích hợp Right Filter Panel (`useFilterPanel`), bộ lọc ngày, thẻ nhãn `tag_id`, đối tác mà không gây ảnh hưởng tới Header table.

### 3.3. Form Drawer Chi Tiết Hóa Đơn (`erp-invoice-detail-drawer`)
- **Kiến trúc Chia tách Sub-Components**:
  - `ErpInvoiceDetailDrawer.tsx`: Form drawer chính, tích hợp `V2StandardDrawer` layout 2 cột, size `xl`; cùng component phục vụ drawer từ danh sách và standalone.
  - `ErpInvoiceDetailDrawer.presentation.hook.tsx`: Quản lý sub-tab chi tiết, tiêu đề/trạng thái và ánh xạ các tab V1 sang `V2StandardDrawer`, bao gồm panel phải theo từng tab.
  - `ErpInvoiceDetailDrawer.hook.tsx`: Quản lý toàn bộ state, validation, tính toán tổng tiền, và gọi API lưu.
  - `ErpInvoiceInternalMain.tsx`: Khu vực làm việc chính gồm Thông tin hóa đơn, Bảng dòng hàng, và Tab Tài chính.
  - `ErpInvoiceInternalSidebar.tsx`: Cột thông tin phụ gồm Tra cứu/PDF gốc NCC, Thông tin chung, `debtSlot` (khi có), Thuộc tính mặc định Module Config, Thuộc tính tùy chỉnh.
  - `erp-invoice-settlement-right-panel/`: Gồm `ErpInvoiceSettlementRightPanel.tsx` (tái sử dụng `ErpInvoiceInternalSidebar` kèm `debtSlot`) và `ErpInvoiceSettlementDebtSection.tsx` (Section Công nợ & Mục tiêu cấn trừ).
- **Quy chuẩn Cột Phải (Right Panel) Đồng Nhất**:
  - Các tabs trong drawer (`invoice_details`, `invoice_partner`, `history`) đều hiển thị các drawer section ở cột phải:
    1. *Thông tin tra cứu & PDF gốc NCC* (`ProviderLookupInfoCard` - tự động ẩn nếu không có).
    2. *Thông tin chung hóa đơn* (`ErpInvoiceGeneralInfoSection`: số HĐ, ngày ký, mẫu số, chi nhánh, tags...).
    3. *Thuộc tính mặc định* (`ErpInvoiceDefaultAttributesSection`: trạng thái thuế, loại hóa đơn...).
    4. *Thuộc tính tùy chỉnh* (`ModuleEntityCustomFieldsSection`: custom attributes đa module).
  - Riêng khi ở sub-tab **Chứng từ liên kết** (`linked_docs`), Right Panel tự động chuyển sang `ErpInvoiceSettlementRightPanel`, bổ sung thêm drawer section **Công nợ & Mục tiêu cấn trừ** (`ErpInvoiceSettlementDebtSection`: tiến độ thanh toán, nợ còn lại, progress bar, nút xác nhận cấn trừ đợt này...) qua prop `debtSlot`.
- **Các phân khu & Tabs chính**:
  1. `erp-invoice-general-info`: Số HĐ, ký hiệu, ngày lập, chi nhánh, thông tin người bán, thông tin người mua (MST, tên, địa chỉ, CCCD).
  2. `erp-invoice-detail-lines-table`: Bảng dòng mặt hàng động (Tên hàng, mã, ĐVT, số lượng, đơn giá, tiền trước thuế, thuế suất %, tiền thuế, chiết khấu, thành tiền).
  3. `erp-invoice-settlement-tab` (Drawer **Sao kê / Sổ quỹ** mở từ dropdown "Ghép nối chứng từ" → Bank Txn, hoặc action "Đối soát dòng tiền" qua `activeTabKey="financials"`): Tích hợp đối soát dòng tiền, gồm Sub-Tabs (`1. Sao kê` / `2. Sổ quỹ`), Quick View Presets (`Tất cả`, `Gợi ý khớp`, `Đang chọn`, `Đã cấn trừ`), Bảng hợp nhất `erp-invoice-unified-settlement-table`.
  4. `DrawerDocumentTraceability` (nằm trong sub-tab **Chứng từ liên kết** của tab Chi tiết): Sơ đồ liên kết đa tầng PO, SO, Bank Txn, Garage Cases bọc trong `ErpInvoiceLinkedDocsSection` (DrawerSection collapsible). Dropdown "Ghép nối chứng từ" chọn loại nào thì mở modal chọn tương ứng (Bank → Sao kê, PO, SO, Garage Case).
  - **3 Top Tabs chính của drawer** (tinh gọn chuẩn hóa):
    - `invoice_details` (**Chi tiết**): Chứa hàng điều hướng Molecule `ErpInvoiceDetailTabNav` gồm 3 sub-pills:
      1. `[Chi tiết hóa đơn]` (mặc định): nội dung HĐ, chi tiết mặt hàng, bảng kê và 2 buttons căn phải `[Xem trước HĐ thuần]` | `[Tài liệu & PDF]`.
      2. `[Hạch toán kế toán]`: `ErpInvoiceAccountingSection` bọc chuẩn V2 `DrawerSection` (icon BookOpen, V2 Badges ĐÃ HẠCH TOÁN/ĐANG BẬT/CHƯA HẠCH TOÁN, V2Button toggle, hỗ trợ view summary & edit định khoản Nợ/Có qua helper `ErpInvoiceAccountingSection.helper.ts`, match theme sáng/tối và No-Blue).
      3. `[Chứng từ liên kết]`: `ErpInvoiceLinkedDocsSection` (Sơ đồ luồng chứng từ liên kết & Traceability Graph), kèm badge đếm tổng số chứng từ liên kết, tự động chuyển Right Panel sang `ErpInvoiceSettlementRightPanel`.
    - `invoice_partner` (**Chi tiết theo NCC/KH**, `ErpInvoicePartnerSection`: 3 sub-pill `[Chi tiết theo đối tượng]` | `[Bảng kê HHDV]` | `[Biến động & Phân tích]`).
    - `history` (**Lịch sử & Kiểm duyệt**): Nhật ký kiểm toán bọc trong `DrawerSection` collapsible (`DrawerAuditTimeline`).

- Hai nút bên phải bind `activeTabKey` với `detailViewMode` (`template`/`pdf`); cùng mode đó điều khiển nội dung preview qua `InvoicePreviewModeContext`. Default là `template`; active có nền token V2 còn inactive để nền trong suốt.
  - **Deep links tương thích**:
    - `activeTabKey="financials"` (action "Đối soát dòng tiền"): chuyển sang tab `invoice_details`, tự động kích hoạt sub-tab `linked_docs` và mở modal Sao kê.
    - `activeTabKey="linked_docs"`: tự động chuyển hướng sang tab `invoice_details` với sub-tab `linked_docs`.
    - `activeTabKey="accounting"`: tự động chuyển hướng sang tab `invoice_details` với sub-tab `accounting`.
    - `partnerViewMode` `lines`/`invoices`: mở tab `invoice_partner`.
  - **Tối ưu hiệu năng đã áp dụng (drawer chi tiết)**:
    - `ErpInvoiceSettlementProvider` nhận `loadSelectionData={false}` từ drawer: không tải 50 dòng sao kê và gợi ý cấn trừ khi mở drawer; chỉ dữ liệu công nợ được nạp. Query `getTransactions` vẫn chỉ bật khi sub-tab `bank_statement` đang mở.
    - `onOpenNetOffModal`/`onOpenPoModal`/`onOpenSoModal`/`onOpenGarageCaseModal` là `useCallback` ổn định, và `setTraceabilityCount` chỉ cập nhật khi số đếm đổi, để `CanvasView` không tính lại layout khi drawer render.
    - `settlementRightPanel` dùng chung cây `div > ErpInvoiceInternalSidebar` với `defaultRightPanel` (chỉ thêm `debtSlot`), nên đổi sub-tab "Chứng từ liên kết" không mount lại sidebar.
    - `useTraceabilityLogic` chỉ gọi `fetchGraph` một lần khi mount; refetch silent chỉ khi thoát edit mode (chuyển true → false).
    - **Kéo node canvas chậm (Layerize)**: nguyên nhân là các lớp `backdrop-filter` phía sau drawer (bảng hóa đơn `DataTable` V1 có sticky header/footer kính, và pill hành động ẩn ở mỗi dòng). Quy tắc: pill hành động ẩn không được có `backdrop-filter` khi chưa hover (`TableRowHoverActions`, `V2TableRowHoverActions`); khi có drawer V2 mở, `components.css` tắt kính của bảng nền (`body:has([data-v2-standard-drawer][data-state="open"])`). Không thêm `backdrop-blur` mới vào danh sách/bảng nằm dưới drawer.
  - **Sơ đồ V2 (đã nối vào drawer)**: toàn màn hình mở bằng `V2Modal size="full"` (Radix lồng trong drawer, không `fixed`); màu dùng token V2 (`text-success` thu, `text-warning` chi, `text-destructive` lỗi, `bg-surface`/`border-border`), không dùng màu Tailwind thô.
  - **Core invoices**: `src/v2/core/invoices` (`resolveInvoiceAddLink` → OPEN_NETOFF/PO/SO/GARAGE_CASE, `toPendingDocumentChange` → `{type: BANK|PO|CASE|SO, action: REMOVE, refId}`); `ErpInvoiceLinkedDocsSection` chỉ gọi core rồi mở modal/ghi `pendingDocumentChanges`. Facade V1 `DrawerDocumentTraceability` nay chỉ bọc `V2DocumentTraceability` (canvas/pipeline/table/hook V1 cũ đã xóa).
  - **Sơ đồ V2 (ghi chú cũ)**: `src/v2/shared/components/organisms/v2-document-traceability/` đã có canvas, pipeline, bảng kê, thanh công cụ, xác nhận gỡ liên kết và entry `V2DocumentTraceability`. Drawer hóa đơn vẫn dùng bản V1 cho đến khi nối (Task 3.1). Mở chứng từ qua callback `onOpenDocument`, không dùng event `window` của V1.
  5. `erp-invoice-pdf-upload`: Danh sách các file PDF đính kèm, hỗ trợ xem trước inline qua PDF viewer (`erp-invoice-pdf-preview`) hoặc tải xuống.
  6. `erp-invoice-default-attributes-section`: Tích hợp 2 drawer sections: `Thuộc tính chung` (Global) và `Danh mục & Thuộc tính` (Category) từ Module Config.

### 3.4. Dashboard Hóa Đơn (`InvoiceDashboard.tsx`)
- **Thống kê KPI**: Tổng doanh số mua vào/bán ra, tổng thuế VAT đầu vào được khấu trừ, thuế VAT đầu ra phải nộp, chênh lệch thuế VAT ròng.
- **Biểu đồ trực quan**:
  - Biểu đồ xu hướng dòng tiền `cashTrend` (12 tháng gần nhất).
  - Chuyển đổi linh hoạt giữa chế độ xem Doanh số (`invoice`) và chế độ xem Thuế (`vat`).
- **Bảng kê Đối tác / Nhà cung cấp (`InvoicePartnersTable`)**: Bảng tổng hợp giá trị mua/bán theo từng mã số thuế, hỗ trợ click mở `partner-invoice-drawer` để xem ngay danh sách hóa đơn của đối tác đó.

### 3.5. Drawer Xuất Excel Hóa Đơn (`invoice-export-drawer`)
- **Bố cục 2 Cột Chuẩn Hóa (`layout="2-columns"`)**:
  - **Cột Trái (Left Panel)**: Gom 2 `DrawerSection` gồm:
    1. `DrawerSection` **Cột xuất dữ liệu** (`InvoiceExportColumnSelector`): Bật/tắt 22 cột trên Sheet 1 ("Bảng kê") theo 5 nhóm nghiệp vụ, hiển thị lưới 3 cột `grid-cols-1 sm:grid-cols-2 md:grid-cols-3` thoáng đẹp, có nút Chọn tất cả/Mặc định/Bỏ chọn, tự động ghi nhớ vào `localStorage` (`erp_invoice_export_selected_columns`). Mở sẵn `defaultCollapsed={false}`.
    2. `DrawerSection` **Lịch sử xuất file** (`StandardTable`): Danh sách các file kết quả xuất trong 24 giờ, tiến độ SSE thời gian thực và nút tải lại.
  - **Cột Phải (Right Panel)**: Tập trung vào `DrawerSection` **Điều kiện xuất dữ liệu** (`InvoiceExportConditionSection`):
    - Chế độ xuất: `by-period` (Theo kỳ) hoặc `by-current-filter` (Theo filter bảng hiện tại).
    - Chuyển đổi kỳ bằng component chuẩn `<PillTabs<"month" | "quarter" | "custom">>` (`variant="pill"`, `size="sm"`): `[Theo tháng] | [Theo quý] | [Tùy chỉnh]` khớp với thiết kế sub-tabs trong Detail Drawer.
    - Lựa chọn Tháng/Quý tự động tính `dateFrom` - `dateTo`.
    - Nút bấm chính "Xuất Excel" kích hoạt tác vụ nền.
- **Tác vụ nền & Lịch sử tải lại**: Hỗ trợ Server-Sent Events (SSE) theo dõi tiến độ nền, cơ chế tái sử dụng file đã xuất trong 24h và bảng lịch sử có thể resize cột.
- **Kiến trúc Atomic Refactor (< 180 LoC, No Blue Mandate)**:
  - Phân rã triệt để thành: `InvoiceExportDrawer.tsx` (~110 LoC), `InvoiceExportDrawer.columns.tsx` (158 LoC), `InvoiceExportDrawer.hook.ts` (~92 LoC), `InvoiceExportDrawer.scope.hook.ts` (~120 LoC), `InvoiceExportDrawer.sync.hook.ts` (147 LoC), `InvoiceExportDrawer.helper.tsx` (~115 LoC).
  - Molecules & Atoms: `InvoiceExportConditionSection.tsx` (~140 LoC), `InvoiceExportColumnSelector.tsx` (~160 LoC), `InvoiceExportModeSelector.tsx` (96 LoC), `InvoiceExportFilterPreview.tsx` (75 LoC), `CustomRadioIndicator.tsx` (28 LoC).
  - **No Blue Mandate**: 0% màu xanh dương. Native browser `<input type="radio">` và `<input type="checkbox">` được bọc `sr-only` và custom chuẩn tone neutral `foreground` / `background`. Badge trạng thái `RUNNING` dùng `amber` tone (`bg-amber-50 text-amber-700`).

### 3.6. Drawer Xuất PDF / Tải ZIP Hóa Đơn (`invoice-file-export-drawer`) & thành phần xuất dùng chung
- **Dùng chung với drawer Excel** (nằm trong `invoice-export-drawer/`): `InvoiceExportDrawerShell` (khung `StandardFormDrawer` 2 cột: trái = lịch sử/thông tin, phải = điều kiện), `InvoiceExportConditionSection` (props mới: `modes`, `selectedCount`, `startLabel`, `startIcon`, `children`), `InvoiceExportModeSelector` (thêm mode `selected`, data-driven theo `modes[]`), `InvoiceExportFileTypeSelector` (checkbox PDF/XML), hook `useInvoiceExportScope` (`InvoiceExportDrawer.scope.hook.ts`: state kỳ/ngày/mode + `buildScopeQuery()`).
- **`InvoiceFileExportDrawer`** (`invoice-file-export-drawer/`): nút "Tải hóa đơn" (ZIP đồng bộ, không job nền, không lịch sử). Gói chỉ chứa đúng loại đã tick: PDF → chỉ PDF thật; XML → file .xml (kể cả khi nhà cung cấp gửi zip). Mode `selected` (chỉ khi có `selectedIds`, mặc định khi có chọn) gọi `bulkDownloadSelected`; `by-period` / `by-current-filter` gọi `bulkDownloadFiles` (backend chỉ áp `date_from`, `date_to`, `direction`, `status`, `search`).
- **Điểm mở**: menu header "Xuất PDF" (`handleExportPdf`) và bulk dropdown "Xuất PDF / Tải ZIP" (tiêu đề drawer giữ nguyên); cùng state `fileExportDrawerOpen` trong `useInvoiceBulkActions`, render trong `InvoiceBulkModals`. Đã thay `DrawerModal` "Tải ZIP N hóa đơn đã chọn" cũ; drawer "Tải hàng loạt theo tháng" giữ nguyên.

### 3.7. Biểu Đồ Dashboard Tổng Quan (`InvoiceDashboard` & `V2ComboChart`)
- **`BranchInvoiceChart`**: Hiển thị biến động Hóa đơn (Doanh thu `OUT` - Cột Emerald `#059669`, Chi phí `IN` - Cột Orange `#ea580c`, Lợi nhuận gộp - Đường Line Teal `#2dd4bf` Dark / `#0d9488` Light với `tension: 0.3` mềm mại).
- **`BranchVatChart`**: Hiển thị biến động Thuế VAT (VAT Đầu vào, VAT Đầu ra, Chênh lệch).
- **Chuẩn hóa V2**: Sử dụng component `V2ComboChart` kế thừa `V2ChartFrame` hỗ trợ chuyển đổi tức thì giữa chế độ xem Biểu đồ (Chart View) và Bảng chi tiết (Table View), dot viền tương phản `theme.surface`, và tooltip gom đa chuỗi `interaction: { mode: "index" }`.

### 3.8. Đồng bộ hóa đơn: ghép drawer và luồng React Query

- **Ghép dialog (một chiều)**: `InvoiceImportSyncDrawer` không import organism anh em. Modal xem trước XML, chi tiết HĐ và bảng kết quả XML đi qua slot `renderXmlPreview`, `renderInvoiceDetail`, `renderXmlResultTables` do `ErpInvoicesTabSyncDrawers.tsx` cung cấp.
- **Một GdtPortalAuthDrawer duy nhất**: chỉ `ErpInvoicesTabSyncDrawers.tsx` mount drawer Đăng nhập Cổng Thuế (cùng với modal nâng cao). Khi token cần đăng nhập lại, hook gọi `onOpenLogin()` của tầng tab; không còn `configOpen` trùng ở hook.
- **Cấu hình Cổng Thuế**: `usePortalConfigQuery` (key `["erp-invoices","portal-config"]`) là nguồn duy nhất cho `hasToken`, `hasPassword`, `username`. Đăng nhập hoặc lưu cấu hình thành công thì invalidate key này.
- **Đồng bộ GDT**: `usePortalSync.sync(type, {dateFrom, dateTo})` là mutation. Lỗi GDT được ánh xạ sang khóa i18n qua `portalSyncError.helper.ts`.
- **Import XML**: `useInvoiceXmlUpload` giữ state file. Import qua `useInvoiceXmlImportMutation`; PDF ghép tay được gửi theo hóa đơn đã chọn. Ghép XML–PDF là helper thuần `invoiceXmlPairing.helper.ts`.
- **Modal XML**: danh sách gợi ý PDF và hóa đơn là `useQuery`; ô tìm hóa đơn ghép tay là `useQuery` + `useDebounce(300ms)`. Footer tách thành `InvoiceXmlImportFooter`.
- **Tải lại XML**: `useBulkDownloadXmlMutation`. Tiến trình hiển thị qua `useInvoiceSyncDrawerProgress` (store `useInvoiceSyncProgressStore`).
- **Modal nâng cao**: gửi yêu cầu là mutation; theo dõi tiến trình tải PDF là `useQuery` với `refetchInterval` 2.5 giây, chỉ khi trạng thái `in_progress`.

---

## 4. API Client Interface (`erpInvoicesCoreApi.ts`)

### 4.1. Các TypeScript Types chính
```typescript
export interface ErpInvoice {
  id: string;
  branchId?: string | null;
  invoiceNo: string;
  serialNo?: string | null;
  invoiceDate: string;
  direction: "IN" | "OUT";
  status: string;
  preVatAmount: string;
  vatRate?: string | null;
  vatAmount: string;
  totalAmount: string;
  postingStatus?: string | null;
  postingDate?: string | null;
  sellerName?: string | null;
  sellerTaxCode?: string | null;
  buyerName?: string | null;
  buyerTaxCode?: string | null;
  licensePlate?: string | null;
  settlementOrder?: string | null;
  items?: ErpInvoiceItem[];
  voucherNetOffs?: ErpInvoiceVoucherNetOff[];
  pdfFiles?: any[];
}
```

### 4.2. Danh sách hàm gọi API trong `erpInvoicesCoreApi`
- `list(params)`: Lấy danh sách hóa đơn phân trang, tìm kiếm, lọc đa cột.
- `get(id)`: Lấy chi tiết 1 hóa đơn kèm items, cấn trừ, files.
- `create(payload)` / `update(id, payload)`: Tạo mới hoặc cập nhật hóa đơn.
- `remove(id)` / `cancel(id)`: Xóa mềm hoặc hủy hóa đơn.
- `unpostInvoice(id)`: Gỡ bút toán sổ cũ. Không còn hàm hạch toán; drawer và màn hàng loạt V1 chỉ xem và gỡ.
- `bulkSetBranch(ids, branchId)`: Gán chi nhánh hàng loạt.
- `bulkSetNotes(ids, notes)`: Cập nhật ghi chú hàng loạt.
- `linkVouchers(id, payload)` / `unlinkVoucher(id, voucherId)`: Gán/Hủy cấn trừ sao kê.
- `syncPortal(dto)` / `loginPortal(dto)` / `getPortalCaptcha()`: Tương tác Cổng thuế GDT.
- `bulkImportBuyerXml(formData)` / `bulkImportSellerXml(formData)`: Upload hàng loạt XML/PDF.
- `bulkDownloadFiles(query, types)` / `bulkDownloadSelected(ids, types)`: Tải ZIP hàng loạt.
- Tab "Tài liệu & PDF" (`InvoiceDocumentWorkspace.helper.ts` → `normalizeInvoiceDocuments`): gộp `pdfFileKey`, `pdfFiles`, `attachments` và zip gốc từ `xmlFileKey` (nhãn theo tên file, chỉ tải, không xem trước). Zip gốc không tạo dòng attachment, nên HĐ từ cổng thuế vẫn hiện file dù không có `erp_invoice_attachments`.
- Drawer "Tải hóa đơn" có 3 loại file: PDF, XML, ZIP (gói gốc NCC). Gửi `types` tương ứng lên `bulk-download-*`.
- **Chỉnh sửa hàng loạt** (`bulk-edit-drawer/`): state phân loại/chi nhánh/ghi chú nằm ở `useBulkEditAssignments.ts`, seed snapshot một lần mỗi lần mở (không seed lại khi mảng HĐ đổi identity), nên không mất chỉnh sửa. Ghi chú bulk ghi vào `notes` (API `bulk-set-notes`).
- **Ghi chú** trên thẻ "THÔNG TIN CHUNG" đọc `notes` (không đọc `description`, vốn là diễn giải/tên hàng từ cổng thuế). Ô sửa tay chỉ ghi `notes`.
- `startExportExcelBackground(query)` / `getExportExcelBackgroundHistory()`: Quản lý xuất Excel nền.

---

### 4.1 Thông tin tra cứu & upload PDF (hóa đơn mua vào)

- Hook React Query (`hooks/`): `useOriginalPdfLookupInfo(id)` (useQuery, key `erp-invoice-lookup-info`), `useDownloadOriginalPdf()`, `useManualUploadPdf()` (useMutation, invalidate `erp-invoices`).
- Thẻ `molecules/provider-lookup-info-card/`: Chuẩn hóa bằng `<DrawerSection>` (V2) collapsible, hiển thị tên NCC + badge trạng thái PDF (`OriginalPdfStatusBadge` dùng V2 Badge & `V2Tooltip`) trên header; mã tra cứu và hints (`LookupHintRow` dùng `V2Button`), nút mở cổng (`V2Button`), tải PDF gốc (`V2Button`), tải lên PDF đã tải (`ManualPdfUploadButton` dùng `V2Button`, chỉ chấp nhận PDF ≤10MB). Props nhận dữ liệu từ parent, không gọi API trực tiếp.
- Drawer chi tiết: `ErpInvoiceInternalSidebar` hiển thị thẻ cho mọi hóa đơn mua vào, lấy dữ liệu từ `useOriginalPdfLookupInfo`.
- Danh sách: hành động "Thông tin tra cứu" trên dòng hóa đơn mua vào chưa có PDF, điều kiện trong `lookupAction.helper.ts` (`shouldShowLookupAction`).
- i18n: key `lookup*`, `downloadPdf*`, `uploadPdf*`, `invalidPdfFile` trong `locales/vi/lookup.ts` và `core/locale/accounting/erpInvoices/en.ts`.

## 5. Tích hợp Liên Module

1. **`purchase-orders-core`**:
   - Sử dụng `PurchaseInvoicePickerDrawer` để chọn và gán hóa đơn vào Đơn mua hàng PO.
   - Nhận diện `supplier_invoice_no` trên PO liên kết với `invoice_no` của hóa đơn.
2. **`accounting`**:
   - Tương tác với hệ thống chứng từ Sổ cái kép (`JournalEntry`).
   - Tích hợp với `SinvoiceDraftDrawer` và `sinvoiceApi` khi phát hành HĐĐT trực tiếp sang Viettel SInvoice.
3. **`bank-transactions-core` / `cashflow`**:
   - Xem chi tiết sao kê qua `BankTransactionDetailDrawer` ngay từ bảng cấn trừ hóa đơn.
4. **`branches`**:
   - Đồng bộ danh sách chi nhánh qua `getBranchesApi` cho bộ lọc và gán chi nhánh hóa đơn.
5. **`system / attachments`**:
   - Lưu trữ và tải tệp tin thông qua `attachmentsApi`.
6. **`module-config` (Thuộc tính động & Thuộc tính chung)**:
   - Nhúng `ModuleEntityCustomFieldsSection` vào `ErpInvoiceInternalInfo` hiển thị 2 drawer sections: `Thuộc tính chung` (Global) và `Danh mục & Thuộc tính` (Category).
   - `useErpInvoiceForm` tự động khởi tạo form state từ `customAttributes`/`globalAttributes` trả về bởi API `/api/v1/erp-invoices`, validate các trường `isRequired` trước khi lưu và hiển thị banner lỗi `setFormError` + `toast.error`.

---

## 6. Quy tắc Kiểm tra & QC UI Mandate

### 6.1. Tiêu chuẩn UI & Tương thích
- Tuân thủ cấu trúc component nguyên tử (Atomic UI components): bảng sử dụng `SpreadsheetPageTemplate`; drawer chi tiết hóa đơn dùng `V2StandardDrawer`, các drawer nghiệp vụ khác tiếp tục dùng primitive hiện hành của chúng.
- Luôn hiển thị trạng thái hạch toán `postingStatus` và trạng thái hợp lệ `isValid` bằng `Badge` màu tiêu chuẩn.
- Các cột số tiền phải format bằng font số chuẩn `tabular-nums` và căn lề phải.
- Xử lý mượt mà Server-Sent Events (SSE) với cờ keep-alive ping 15s để tránh timeout kết nối.

### 6.2. Lệnh Kiểm thử & Typecheck
```bash
# Chạy vitest cho module hóa đơn trong erp-web
bun run test src/modules/erp-invoices-core

# Kiểm tra TypeScript typecheck toàn bộ web app
bun run type:check

# Kiểm tra lint và format code
bun run lint:check
```

## Đa chi nhánh (branchIds)

- API gán chi nhánh: `erpInvoicesCoreApi.bulkSetBranch(ids, branchIds: string[])`; `[]` = bỏ gán. Hiển thị cột chi nhánh nối tên bằng ", " từ `branchIds`.
- Bộ lọc cột chi nhánh là multi-select có lựa chọn "(Trống)" = `__BLANK__`.
- Component chọn nhiều dùng chung: `V2MultiCombobox` (`src/v2/shared/components/molecules/v2-multi-combobox/`), và filter type `multi-combobox` trong `FilterPanel`.
- Form chi tiết hóa đơn (`ErpInvoiceGeneralInfoEdit`, field "Chi nhánh") dùng `V2MultiCombobox` với `branchIds`; khi đổi, đồng bộ `branchId = branchIds[0]` để `ErpInvoiceAccountingSection` đọc đúng.
- Lưu ý popover trong drawer: `V2MultiCombobox` dùng Radix Popover nằm trong `V2DrawerSheet` (Radix Dialog modal). Các package `@radix-ui/react-focus-scope`, `react-dismissable-layer`, `react-focus-guards`, `react-portal`, `react-presence` phải chỉ có 1 bản (khai báo trong `overrides` của `package.json`); nhiều bản làm focus trap đóng popover ngay khi mở (không chọn được option).
- Chưa làm: drawer bulk-edit vẫn chọn đơn (gửi 0/1 phần tử); cần chuyển sang `V2MultiCombobox`.

---

## 7. Chuẩn Hóa V2 Hóa Đơn Điện Tử (`src/v2/core/invoices/` + `src/v2/modules/invoices-finance/`)

**Trạng thái hiện tại**: Mã nguồn V2 được chuẩn hóa theo kiến trúc React V2 4 tầng và đồng bộ tên module khớp với BE (`invoices-finance`):
- **Core Family (`src/v2/core/invoices/`)**: Chứa domain types/rules (`domain/invoice.types.ts`, `invoiceLookup.rule.ts`, `invoiceShape.logic.ts`, `invoiceDashboard.logic.ts`), i18n song ngữ `v2.invoices.*` (`locales/invoices.{vi,en,locale}.ts`), Molecule `V2InvoiceNoCell` (`Eye` mở chi tiết + Số HĐ / Ký hiệu, copy riêng từng giá trị, tối đa 2 dòng hóa đơn liên quan bấm mở được), cấu hình cột (`invoiceColumns.base.tsx`, `invoiceColumns.audit.tsx`, `invoiceColumns.helper.tsx`, `invoiceShape.columns.tsx`), Context Menu 3 nhóm (`invoiceRowActions.tsx`: `Tra cứu`, `Thao tác`, `Cấu hình`), `InvoiceShapeDashboard`, `InvoiceShapeDetailDrawer` (khung hai cột như V1, xem mục "Hóa đơn V2: drawer hai cột"), `InvoiceSyncDrawer`, `InvoiceDetailDrawerById` và nhóm modal ghép chứng từ `invoice-link-selection/` (`api/linkSources/`).
- **Business Module (`src/v2/modules/invoices-finance/`)**: Đổi tên từ `src/v2/modules/finance-invoice/` thành `src/v2/modules/invoices-finance/` khớp BE; gồm `api/financeInvoiceV2Api.ts` (`invoicesFinanceApi` + alias `financeInvoiceV2Api`), query adapters, hooks (`useInvoiceBranchesQuery`, `useInvoiceMutations`, `useInvoiceShapeQuery`, `useInvoiceDetailQuery`, `useInvoiceColumnOptions`), `InvoiceShapePage` (`InvoicesFinancePage`), `InvoiceShapePage.tabs.tsx`, `InvoiceShapeOverlays.tsx`, `useInvoicePageActions.ts`. Các file composition & legacy (`src/App.tsx`, `v2PageRegistry.tsx`, `v2/app/composition/*`, `src/modules/erp-invoices-core/*`) import qua `@/v2/modules/invoices-finance` và `@/v2/core/invoices`.

### 7.1. Modal chọn chứng từ ghép nối trên V2
- `src/v2/shared/components/molecules/v2-link-selection-modal/`: khung `V2LinkSelectionModal` (bọc `V2Modal`, footer Hủy; tách sạch import locale khỏi `core/invoices`).
- `src/v2/core/invoices/components/organisms/invoice-link-selection/`: `V2LinkPickerModal`, `useV2LinkPicker`, `V2PurchaseOrderSelectionModal`, `V2SalesOrderSelectionModal`, `V2BankNetOffSelectionModal` (sao kê / sổ quỹ / gợi ý khớp qua `useV2BankNetOffPicker`), `V2InvoiceSelectionModal` (garage đợt 2 qua `api/linkSources/invoiceLinkApi.ts`).

### 7.2. Dữ liệu, Chi nhánh & API V2
- **Client**: `src/v2/modules/invoices-finance/api/financeInvoiceV2Api.ts` (`v2HttpClient`, không import từ `@/modules`).
- **Endpoints V2 đang dùng**: `GET /api/v2/invoices` (list), `GET /api/v2/invoices/column-options` (`ColumnOptionsInvoiceQueryDto`), `GET/PATCH/DELETE /api/v2/invoices/:id` (chi tiết, cập nhật `branchIds`/`notes`, xóa hóa đơn nháp), và **`GET /api/v2/branches`** (`listBranches` + `useInvoiceBranchesQuery`) thay hoàn toàn danh sách mẫu `BRANCHES` trước đây cho cột Chi nhánh, filter `branchIds` và select box trong Detail Drawer.
- **Endpoints V1 còn lại**: tải XML/PDF gốc qua `getLegacyDownloadUrl` & `downloadAttachmentsZip`.
- **Cấn trừ hóa đơn V2**: đi qua `/api/v2/netoff-flow-finance` (`api/invoiceNetoffApi.ts`): cấn bằng `POST allocations` + `Idempotency-Key`; drawer có tab "Cấn trừ" (`InvoiceDrawerWithNetoff` truyền `netoffContent` vào core, danh sách `InvoiceNetoffList`, bỏ cấn có xác nhận, ẩn khi API trả 403). Modal chọn dòng tiền nhận `maxTotal` = số còn phải cấn; chọn lại dòng đã cấn là cộng thêm. Cần quyền sửa sao kê/sổ quỹ và xem hóa đơn. Danh sách giao dịch và gợi ý trong modal vẫn đọc API V1.
- **Tham số list (`invoiceQueryAdapter.ts`)**: hỗ trợ `direction`, `sort=-key,key`, `date_ranges`, `column_operators`, `column_filters` (bao gồm `branchIds`), `column_search`, `summary_keys`.
- **Dữ liệu mẫu (`api/sampleMode.ts`, `isInvoiceSampleMode`)**: chỉ dùng khi `MODE=test` hoặc chạy Storybook (`.storybook/main.ts` đặt `VITE_STORYBOOK`). `VITE_API_BASE_URL` rỗng là bản deploy gọi API cùng địa chỉ, không phải chế độ mẫu. Lỗi API thật không tự fallback dữ liệu mẫu.

### 7.3. Bảng, Context Menu & Preference
- **Sơ đồ chứng từ liên kết V2** (KINDU-5339): `InvoiceTraceabilityPanel` mở chứng từ bằng `openV2TraceDocument`; API đọc bảng V2, không có đơn mua, đơn bán, phiếu kho. Cấn trừ và liên kết làm mới sơ đồ qua `invalidateInvoiceCash`.
- **Cột Chi nhánh & Column Options**: `invoiceShape.columns.tsx` truyền tùy chọn chi nhánh thật từ `useInvoiceBranchesQuery()` (`/api/v2/branches`), hỗ trợ `(Trống)` (`__BLANK__`) và lọc đa chi nhánh trên `branchIds`.
- **Cột Số hóa đơn (`V2InvoiceNoCell`)**: số và ký hiệu cùng một hàng, mỗi giá trị có nút copy, `Eye` mở drawer; hóa đơn liên quan ở dòng dưới (tối đa 2). **Cột Đối tác (`InvoicePartnerCell`)**: tên và MST cùng hàng, hai nút copy, tên dài thì cắt còn MST hiện đủ. Hai ô gắn `data-ellipsis-tooltip="true"`: thiếu nó `V2TableDataCell` bọc tooltip lúc rê chuột, `<td>` dựng lại và cú bấm copy bị mất.
- **Đối soát với sao kê** (2027-01-01, KINDU-7152): mục trong menu đầu trang mở `drawers/invoice-reconcile` (chọn nguồn theo quyền, chọn kỳ), rồi mở `/finance-reconciliation` ở sheet Theo hóa đơn. Trang đó thuộc skill `cashflow-vouchers-management`.
- **Mục đích và Phân loại** (2027-01-02, KINDU-7241): `categoryId` hiện là **Mục đích** (trước đây ghi "Phân loại"); **Phân loại** là `categoryGroup`, máy chủ suy từ tài khoản của mục đích, chỉ xem, lọc và xếp được. Danh sách từ `useInvoicePurposesQuery` (`GET /api/v2/invoices/purposes`), nhãn và thứ tự theo tài khoản ở `core/invoices/domain/rules/invoicePurpose.rule`: lọc theo chiều, mục chưa khai tài khoản dùng được mọi chiều và nằm cuối.
- **Context Menu 3 nhóm (`buildInvoiceRowActions`)**: Nhóm `Tra cứu` (`Chi tiết`, `Đối chiếu chứng từ`, `Tra cứu NCC`, `Tải XML`, `Tải PDF gốc`/`Tải tệp đính kèm`), Nhóm `Thao tác` (`Sửa`, `Ghép sao kê`), Nhóm `Cấu hình` (`Xóa` với xác nhận xóa nháp).
- **Table IDs**: `erp-invoices-table-IN` / `erp-invoices-table-OUT`, lưu preference qua `v2ColumnPreferencesStorage` / `v2ViewPresetStorage`.

### 7.4. Kiểm thử
- Unit & Integration tests (`vitest`) nằm co-located trong `src/v2/core/invoices/**` và `src/v2/modules/invoices-finance/**` (`V2InvoiceNoCell.test.tsx`, `invoiceLookup.rule.test.ts`, `invoiceRowActions.test.tsx`, `invoiceShape.columns.test.tsx`, `InvoiceShapeDetailDrawer.test.tsx`, `financeInvoiceV2Api.test.ts`, `ErpInvoiceV2ModulePage.test.tsx`, v.v.) cùng CI checks `bun run check:ci`.

---

## 8. Cấu trúc i18n & Cơ chế Đồng Bộ Ngôn Ngữ V1/V2 (Dual-Run Locale Bridge)

### 8.1. Cầu nối đồng bộ tự động 2 chiều (react-i18n.ts)
- **Vấn đề đã xử lý**: Trong kiến trúc Dual-Run, `ErpInvoiceDetailDrawer` (V1) nhúng `V2StandardDrawer` và `DrawerConfirmCloseModal` (V2). `V2StandardDrawer` đọc ngôn ngữ qua `useV2Translation()` (`useV2LocaleStore`), còn app V1 dùng `useAppStore` (`erp-app`) và `react-i18next`. Trước đây 2 store này bị lệch, dẫn đến việc Confirm Close Modal hiển thị tiếng Anh ("Confirm closing form") trong khi giao diện app đang là tiếng Việt.
- **Giải pháp**: Thiết lập cầu nối 2 chiều tại `src/core/i18n/react-i18n.ts`:
  1. Khi app nạp: `useV2LocaleStore` đồng bộ ngay với `useAppStore.getState().locale`.
  2. Khi `useAppStore` đổi: tự động gọi `useV2LocaleStore.getState().setLocale(state.locale)`.
  3. Khi `useV2LocaleStore` đổi (từ V2 language switcher): tự động cập nhật `useAppStore.setLocale(state.locale)` và `i18n.changeLanguage(state.locale)`.
  4. Unit test bảo vệ: `src/core/i18n/__tests__/reactI18nSync.test.ts`.

### 8.2. Chuẩn hóa i18n Drawer chi tiết hóa đơn (`erp-invoices-core`)
- **Drawer Title**: Dùng `t("internalTitle", "Thông tin nội bộ")` (khai báo tại `actions.ts` và `en.ts`).
- **Action Groups**: Menu 3 chấm dùng `t("groupSync", "ĐỒNG BỘ")`, `t("syncGdt", "Đồng bộ từ GĐT")`, `t("groupExport", "XUẤT DỮ LIỆU")`, `t("exportInvoiceExcel", "Xuất Excel hóa đơn")`.
- **Status Badges**: `formatTaxInvoiceStatus(status, t)` hỗ trợ đa ngôn ngữ linh hoạt ("Mới" / "New", "Thay thế" / "Replaced", "Điều chỉnh" / "Adjusted", "Bị thay thế" / "Was Replaced", "Bị điều chỉnh" / "Was Adjusted", "Bị hủy" / "Cancelled").
- **Toasts**: Các thao tác liên kết PO, SO, ngân hàng và vụ việc garage sử dụng các khóa `toastLinkedBankSuccess`, `toastLinkedPoSuccess`, `toastLinkedSoSuccess`, `toastLinkedCaseSuccess`.


## Hợp đồng phân trang chuẩn v2 (pagination)

- API trả `{ items, pagination, summaries? }` (list) và `{ items, pagination }` (column-options). `pagination` có `total`, `totalPages`, `next`, `previous`.
- Kiểu dùng chung: `src/v2/shared/types/v2-pagination.ts` (`V2PaginationMeta`, `V2PaginatedResponse`, `V2PaginatedResponseWithSummaries`).
- Bảng V2 vẫn nhận `V2FetchOptionsResult` (`items`, `total`, `next`). API client dùng `toFetchOptionsResult` (`src/v2/shared/utils/v2FetchOptionsAdapter.ts`) để đổi; `V2StandardTable` không đổi.
- Lớp API client V1 đổi wire sang kiểu phẳng cũ bằng `fromPaginatedWire` / `fromColumnOptionsWire` (`src/shared/types/pagination.ts`), nên màn hình V1 không đổi.

## Hóa đơn V2 (`src/v2/modules/invoices-finance`): cấn trừ, liên kết, tìm kiếm

- Drawer `InvoiceShapeDetailDrawer` (core/invoices) cỡ `MD`, tab điều khiển được; header có nút Chỉnh sửa và nút quay về chế độ xem (`onToggleEdit`/`onCancelEdit`), mobile đưa Chỉnh sửa xuống footer. Footer theo tab: tab cấn trừ chỉ có Đóng và Cấn trừ.
- Tab "Cấn trừ & liên kết" do module cấp qua `netoffTab` (`drawers/InvoiceDrawerWithNetoff.tsx`): `NetoffPanel perspective="target"` của `core/netoff` + `InvoiceVoucherLinks`. Hook `useInvoiceNetoff` (giữ `Idempotency-Key` khi gửi lại) và `useInvoiceVoucherLinks`. Không có quyền xem dòng tiền (403) thì ẩn tab.
- Menu dòng "Cấn trừ" mở drawer ngay tab này. Trang V2 không còn dùng `V2BankNetOffSelectionModal`; modal đó vẫn còn vì drawer hóa đơn V1 dùng.
- Bảng dòng hàng (tab con "Dòng hàng", key `info`/`items`, chỉ xem, nhãn kèm số dòng): core `organisms/invoice-items-section/InvoiceItemsSection` dùng `V2DrawerLinesTable` (một vùng cuộn, header dính, không phân trang). `InvoiceRow.items`: `undefined` là chưa tải, `[]` là không có dòng. Dòng từ danh sách không kèm `items`, nên `drawers/useInvoiceDrawerItems.ts` tải chi tiết khi drawer mở và truyền riêng qua prop `itemsState` (không ghép vào `invoice`, tránh reset form đang sửa). Overlay và mini view nhận `tabKey="items"`.
  - Phần "Tổng hóa đơn" lấy từ đầu hóa đơn, không cộng các dòng. Nhiều dòng cũ có thuế suất nhưng tiền thuế lưu 0: API tính bù khi đọc và đánh dấu trong `computedFields`.
  - Bảng luôn đủ 10 cột, vừa khung ở màn 1440. Dòng ghi chú (số lượng, đơn giá, thành tiền đều 0) hiện `—`. `vatRate` lưu `0.08` hoặc `8`, quy về phần trăm bằng `toVatPercent` (`invoiceItems.rule.ts`).
  - E2E: `bun run e2e:invoice-items`.
- Tên đối tác lấy qua `resolveInvoicePartnerName` (`core/invoices/domain/rules/invoicePartner.rule.ts`, KINDU-6703): bán ra không có tên đơn vị thì dùng `buyerPersonalName`. Không tự viết `buyerName ?? …`, vì khách cá nhân có thể lưu chuỗi rỗng.
- Hai tab danh sách có `toolbar.search` (server). `INVOICE_SEARCH_COLUMNS` phía API: cột ngày phải bọc `to_char`, không thì `lower(date)` làm mọi từ khóa lỗi 500.

## Hóa đơn V2: drawer hai cột, số tự tính, quan hệ điều chỉnh/thay thế (2026-12-19, KINDU-5288)

**Drawer** (`core/invoices/drawers/InvoiceShapeDetailDrawer`, XL, `TWO_COLUMNS`):
- Tab chính: Chi tiết | Chi tiết theo Nhà cung cấp/Khách hàng | Lịch sử & Kiểm duyệt. Tab con của Chi tiết: Dòng hàng | Hạch toán | Chứng từ liên kết | Tài liệu & PDF, một hàng duy nhất (KINDU-6496).
- Tiêu đề theo chiều: "Hóa đơn mua vào/bán ra: <số>", phụ đề "Nhà cung cấp/Khách hàng: <tên>". Đầu tab Chi tiết là `organisms/invoice-parties` (một `DrawerSection` chia đôi bằng `V2Divider`: Bên bán, Bên mua, nhãn "Công ty mình", thu gọn cùng lúc; rule `resolveInvoiceParties`). Tab theo đối tác dùng lại đúng khối này (KINDU-6758). Mỗi thông tin là một `InvoicePartyLine`: một hàng, chữ bị cắt có `…` và `AppTooltip`; dòng trống ẩn. Mobile cho xuống hàng vì `AppTooltip` tắt ở đó.
- Cột phải theo thứ tự: Giá trị & công nợ, Hóa đơn liên quan, Thông tin chung (kèm Phân loại). Không lặp tên và MST đối tác; dòng tổng tiền chỉ hiện khi hóa đơn không theo dõi công nợ riêng (`hasOwnDebt`); dòng "PDF gốc" bấm mở tab `documents`. Cột phải mở ở mọi tab con, kể cả `documents`; một `sideCollapsed` dùng chung nên thu gọn thì mọi tab con cùng thu gọn (KINDU-6758, thay quyết định thu gọn sẵn của KINDU-6496). Không dùng `hideRightPanel` trên desktop vì drawer chuẩn sẽ bỏ luôn nút. Mobile thì bỏ cột phải ở tab này, trừ khi đang sửa.
- Tab con Chứng từ liên kết (`InvoiceLinkedPane`, KINDU-6758) có ba nút Sơ đồ | Cấn trừ (n) | Liên kết tra cứu (n), mỗi lần hiện một phần. State `linkedView` ở hook drawer, không phải `InvoiceDetailTabKey`; `initialTab = netoff` mở thẳng Cấn trừ. Phần không được cấp thì ẩn nút, còn một phần thì bỏ hàng nút. Nút cấn trừ ở footer chỉ có khi mở phần Cấn trừ (hộp xác nhận nằm trong `NetoffPanel`); phiếu nháp nằm ở `useInvoiceNetoff` nên đổi phần không mất, nút Cấn trừ có chấm báo. Sơ đồ nhận `heightClassName` để vừa màn hình, nơi khác bỏ trống thì giữ chiều cao mặc định.
- Hạch toán chỉ ở tab con `accounting` (KINDU-6507): có bút toán thì hiện bút toán, chưa có thì hiện tài khoản dự kiến (`ClassificationAccounts`). Cột phải không lặp tài khoản; form sửa vẫn hiện dưới ô Phân loại.
- Trạng thái chỉ có một key `InvoiceDetailTabKey` (`info`, `items`, `documents`, `accounting`, `netoff`, `partner`, `partnerLines`, `partnerDebt`, `history`); vị trí suy ra ở `invoiceDrawerTabs.rule.ts`. Link cũ giữ nguyên key, chuỗi từ URL hoặc mini view qua `toInvoiceDetailTabKey`.
- Core không gọi API: module truyền `panels` (`accounting`, `traceability`, `partnerInvoices`, `partnerLines`, `partnerDebt`, `history`, `historyCount`), `netoffTab` (`content`, `count`, `links`, `linksCount`, `actions`, `dirty`), `menuItems`, `originalPdfSection`, `onOpenInvoice`. Thiếu panel thì tab tương ứng ẩn; tab đang chọn bị ẩn thì về Dòng hàng.
- Module ghép ở `drawers/InvoiceDrawerWithNetoff.tsx` + `drawers/panels/*`, API ở `api/invoiceDrawerApi.ts`, query key dưới `finance-invoices` để `invalidateInvoiceLists` làm mới cùng lúc. 403 cấn trừ chỉ ẩn phần cấn trừ, sơ đồ chứng từ vẫn còn.
- Lịch sử = nhật ký `audit-logs/INVOICE/:id/timeline` + mốc suy từ dữ liệu (tạo, cập nhật, duyệt hạch toán), gộp ở `invoiceHistory.helper.ts`.

**Số tiền dòng hàng:** web chỉ hiển thị `computedFields` của API (ô có ⚠ kèm công thức, `InvoiceComputedAmount`), không tự tính. Dòng `lineKind = DISCOUNT` hiện số âm (`toSignedLineAmounts`). Tổng cộng lấy từ đầu hóa đơn; cộng dòng lệch thì có ghi chú (`invoiceLinesDifference`).

**Bảng hóa đơn** (`invoiceColumns.money.tsx`): Tiền hàng − Chiết khấu = Trước thuế; Trước thuế + Thuế = Tổng tiền; dấu (−), (+) ghi ở tên cột. Cột Chiết khấu (bảng và dòng hàng) giữ đúng số của XML và DB nên lọc, sắp xếp theo số nhìn thấy. Trạng thái 4 và 6 gạch ngang, `summary.accessor` trả 0, phần đã loại hiện ở đầu bảng (`extraData.excludedInvoices` → `InvoiceExcludedNote`, qua `note` của `V2ModuleListData`). Sau Tổng tiền là (±) Điều chỉnh, Sau điều chỉnh, Đã thu/chi, Còn lại, Thu/chi vượt (xem mục dưới).

**Giá trị sau điều chỉnh** (2026-12-20, KINDU-5414): công nợ chỉ theo dõi ở HĐ gốc, công thức ở skill API `erp-invoice`. Web lấy số từ API, rule đọc ở `domain/rules/invoiceDebt.rule.ts`.
- Bảng: `getDebtInvoiceColumns` nằm trong cột cơ sở nên có ở mọi view. HĐ điều chỉnh đã ghép hiện "→ HĐ <gốc>", chưa ghép hiện "Chưa ghép", HĐ thay thế hiện phần chênh (`invoice-adjustment-cell`).
- Drawer HĐ gốc: khối "Giá trị & công nợ" (`invoice-amount-section`) và cột ± SL, SL sau ĐC, ± Tiền, Tiền sau ĐC trong bảng kê, chỉ tải `adjusted-lines` khi `adjustmentCount > 0`. Dòng không khớp liệt kê riêng ở `InvoiceAdjustedUnmatched`.
- Ghép: drawer `drawers/adjustment-match/InvoiceMatchDrawer` mở từ menu nút "Đồng bộ", từ "Cần xem lại" ở tab công nợ và từ khối "Hóa đơn liên quan". `REFERENCE`, `UNIQUE` chọn sẵn; `SAME_AMOUNT` thì không. Luôn xem trước rồi mới ghép. Bỏ ghép bắt buộc lý do.
- Tab Chứng từ liên kết, phần Cấn trừ: HĐ bị thay thế còn tiền có nút "Chuyển tiền sang HĐ …" (`drawers/cash-transfer/`), HĐ điều chỉnh đã ghép có nút mở HĐ gốc.
- E2E: `bun run e2e:invoice-adjusted-value`.

**Bảng kê HHDV trên trang** (2026-12-30, KINDU-6770): tab mua vào, bán ra có nút ba nấc `InvoiceViewSwitch` (Theo hóa đơn, Theo dòng hàng, Theo mặt hàng).
- Mỗi nấc là một tab URL: `in-lines`, `in-items`, `out-lines`, `out-items`, gộp chip bằng `groupWith`. Khóa tab và chiều hóa đơn lấy từ `domain/invoiceView.rule.ts`; đừng so chuỗi `"out"` trực tiếp. Tab dựng ở `pages/useInvoiceLinesTabs.tsx` và `pages/invoiceItemsTab.tsx`.
- Dùng lại API, query và cột của drawer. `InvoiceLinesScope.taxCode` bỏ trống là mọi đối tác, chuỗi rỗng là đối tác không có MST nên không gọi API. Cột chỉ có ở trang (đối tác, MST, trạng thái, chi nhánh, ngày HĐ gần nhất) nằm ở core `invoicePageLines.columns.tsx`; cột drawer giữ nguyên.
- Bộ lọc nhanh Tất cả, Hàng hóa, Chiết khấu ở URL `<tab>.status`, gửi thành cột `lineGroup`. Mỗi cách xem giữ bộ lọc riêng.
- Lọc `invoiceDate` ở Theo mặt hàng áp trước khi gom. Xuất Excel từ đây chỉ mang theo khoảng ngày; từ Theo dòng hàng thì mang mọi bộ lọc.
- `useInvoiceLinesExport` ghi nơi giữ từng job (`jobOwners`), vì nhiều bảng cùng mở mà không có nó thì một file tải về nhiều lần.
- Hàng đầu bảng (2026-12-31, KINDU-6917): `InvoiceViewSwitch` đi qua `note`, dùng `V2TabBar` kiểu `SUB` có biểu tượng, giống nút Garage/OJ; chỉ nút đang chọn có chữ (`activeLabelOnly`), kể cả trên điện thoại (KINDU-6990). Nút Xuất Excel là `children` của nó. Ghi chú dài (tổng đã loại, hóa đơn lệch) đi qua `footnote`, nằm dòng riêng dưới hàng bộ lọc.
- Bộ lọc ghim sẵn ở `INVOICE_DEFAULT_PINNED_FILTERS` (`InvoiceShapePage.constants.ts`): Theo hóa đơn có Kỳ, Trạng thái HĐ, Hạch toán; Theo dòng hàng có Kỳ, Trạng thái HĐ; Theo mặt hàng có Kỳ. Kỳ (`periodDate`, `invoicePeriodColumn`) theo ngày lập, mỗi chiều và mỗi cách xem mở ở tháng này (`useInvoiceMonthDefault`, KINDU-6971); lọc khoảng ngày vẫn ở tiêu đề cột. Bộ lọc nhanh `?<tab>.status=` không thay Kỳ. E2E: `bun run e2e:statement-invoice-filter-row`, `bun run e2e:period-filter-finance`.

**Bảng kê HHDV theo đối tác** (2026-12-19, KINDU-5317): tab con `partnerLines` trong tab theo đối tác, ghép ở `drawers/InvoicePartnerPane.tsx` của core.
- Cột và ghi chú ở core `organisms/invoice-partner-lines/`; bảng, query và gợi ý bộ lọc ở module `drawers/panels/InvoicePartnerLinesPanel(.hook)`. API `GET /api/v2/invoices/lines` và `/lines/column-options`, luôn gửi `direction` + `partner_tax_code`. HĐ không có MST đối tác thì báo rõ, không gọi API.
- Lọc, sắp xếp, phân trang và tổng đều ở server, theo đúng số đang hiển thị. Dòng của HĐ bị thay thế/hủy gạch ngang, không vào tổng; phần đã loại và số HĐ lệch tổng ở `extraData` → `InvoicePartnerLinesNotes`.
- Dòng chiết khấu cũ do API nhận ra và trả `lineKind = DISCOUNT`; web không tự đoán theo diễn giải.
- Hai chế độ (KINDU-5351): "Theo dòng" và "Theo mặt hàng" (`/lines/items`, gom theo mã + tên + ĐVT). Mỗi chế độ giữ query riêng ở `InvoicePartnerLinesPanel`, đổi qua lại không mất bộ lọc; khung bảng chung ở `InvoicePartnerTable`.
- Xuất Excel: `useInvoiceLinesExport` + `api/invoiceLinesExportApi.ts` (job nền `/lines/export`, hỏi lịch sử mỗi 5 giây). File theo bộ lọc của "Theo dòng" dù đang xem chế độ nào. Mở lại drawer khi job còn chạy thì theo dõi tiếp, xong tự tải.

**Phân tích công nợ theo đối tác** (2026-12-20, KINDU-5351): tab con `partnerDebt`. UI ở core `organisms/invoice-partner-debt/`, module ghép bằng `drawers/panels/InvoicePartnerDebtPanel` và `GET /api/v2/invoices/partner-debt-analytics`.
- Web không tự tính: thẻ tổng, tuổi nợ, biến động tháng lấy thẳng từ API. Mua vào đổi nhãn thu thành trả (`directionLabel`).
- Khối "Cần xem lại" chỉ hiện khoản có số: giảm trừ chưa ghép, thu vượt, tiền gắn HĐ hết hiệu lực, lệch ghép ngoài phạm vi.
- Tháng không có HĐ thì không có tỷ lệ thu, biểu đồ tỷ lệ bỏ qua tháng đó thay vì vẽ 0%. Dư cuối tháng có thể âm khi tiền về trước tháng của hóa đơn.
- Test và E2E: `bunx vitest run src/v2/core/invoices src/v2/modules/invoices-finance`, `bun run e2e:invoice-partner-insights`.

## Hóa đơn V2: nút "Đồng bộ" + dropdown (2026-12-18, Plane module `invoices-v2-actions`)

Plan: `.agents/plans/invoices-v2-header-actions/implementation_plan.md`. Toàn bộ là drawer V2, không import V1. Đồng bộ, Cổng Thuế, nhập XML, PDF gốc và SSE gọi route V2 `api/v2/einvoice-sync-finance/*` qua `api/einvoiceSyncFinanceApi.ts` (base `EINVOICE_SYNC_BASE`; xem skill API `einvoice-sync-finance`). Còn gọi V1: Excel danh sách hóa đơn (`invoiceExportApi.ts`) và list/stats (`financeInvoiceV2Api.ts`).

- Header (`pages/InvoiceShapePage.actions.header.tsx`): `V2SplitButton` "Đồng bộ" + `V2Dropdown` hai nhóm. Tra cứu: Xuất Excel, Xuất PDF. Thao tác (ẩn khi không `canUpdate`): Đăng nhập Cổng Thuế, Đồng bộ & tải PDF gốc NCC. Phân loại không nằm ở header: `invoiceBulkActions.tsx` đưa "Phân loại hóa đơn" (cần `canUpdate`) và "So sánh hóa đơn" vào menu chọn dòng của bảng (`toolbar.bulkActions`, cũng hiện ở menu chuột phải). Test id `invoices-sync` (không có quyền sửa: `invoices-actions`), menu `<id>-menu`. Trạng thái mở drawer: `useInvoiceHeaderOverlays` (chiều theo `?tab=`: in/out, Tổng quan dùng IN; từ khóa bảng `<tab>.q`); drawer gắn ở `InvoiceShapePage.header.overlays.tsx`.
- `drawers/invoice-sync/`: bọc `InvoiceSyncDrawer` của core. Tab "Từ hệ thống" (Cổng Thuế: chiều, kỳ, đồng bộ, Tải lại XML) và "Tải file lên" (XML/ZIP/PDF, gộp trùng theo tên + cỡ). `portal/sync` chạy nền nên không hiện khung Kết quả khi response có `note`; số liệu xem ở dòng tổng kết `[Lưu]` của terminal. Xong lượt thì tracker cấp trang invalidate list và chip tab.
- Theo dõi lượt (plan API `einvoice-sync-runs-v2`): `InvoiceShapePage` gọi `useInvoiceSyncRunsTracker()` một lần cho cả trang: SSE `runs/stream` luôn mở, query `runs?status=running` (refetch khi focus, khi SSE báo `runId` lạ và khi nối lại), nạp log cũ `runs/:id/lines?afterSeq` (`invoiceSyncRuns.loader.ts`), lượt xong thì `invalidateInvoiceLists`, kể cả lúc drawer đóng. State ở zustand `useInvoiceSyncRunsStore` (map theo `runId`, dòng bỏ trùng và xếp theo `seq`, helper thuần ở `invoiceSyncRuns.helper.ts`; `interrupted` hiện như lỗi).
- Drawer dùng `useInvoiceSyncRun({ kinds, direction })`: trả lượt đang chạy cùng loại và chiều (kể cả cron, tab khác) hoặc lượt vừa chạy; `start(kind)` tạo `runId` trước khi gọi route, `attach(runId)` bỏ lượt tạm rỗng rồi nối vào lượt đang giữ khóa. Không có lượt đang chạy thì hiện lượt gần nhất cùng loại và chiều, kể cả đã xong (`findLatestRun`); trang chưa theo dõi lượt nào (vừa F5) thì `useLatestSyncRun` (bật khi drawer mở) đọc `GET runs?direction&pageSize=20`, lấy lượt đầu cùng loại, `seed` + nạp log. `reset` (nút "Nhập thêm") ẩn lượt đã xong tới lượt kế tiếp. `useAttachRunningSync`: 409 `INVOICE_SYNC_RUNNING` kèm `runId` thì tự nối, dòng "Lượt đang chạy từ HH:mm · người chạy/cron" (slot `runNotice` của core `InvoiceSyncDrawer`), đóng drawer khi đang chạy không hỏi mà hiện toast "Đồng bộ vẫn chạy nền". Header: icon xoay + chấm `bg-success` trên nút "Đồng bộ" (`data-testid="invoices-sync-running"`) khi có lượt `running`. Locale `v2.invoicesSync.runs.*`.
- Terminal: Molecule `V2SyncProgress` prop `terminal`: level `warn`, nhãn bước `[stage]`, gom dòng theo hóa đơn (`group` = `invoiceId`), lọc "Tất cả / Cảnh báo & lỗi", copy log, tạm dừng tự cuộn. Không truyền `terminal` thì giữ giao diện cũ (garage).
- `drawers/portal-auth/` (captcha tự giải bằng `solveGdtSvgCaptcha` của core, mật khẩu bỏ trống dùng mật khẩu đã lưu), `drawers/original-pdf/` (không còn ô MST; chiều IN/OUT, kỳ, `V2Switch` "Thử lại cả HĐ đã lỗi" (`includeFailed`); `POST original-pdf/runs` gửi `runId`, trả `{ runId, total }`, theo dõi qua tracker như drawer đồng bộ; `total` = 0 thì `complete(runId)`), `drawers/export-excel/` (`V2ExportExcelDrawer` + export-jobs `export/excel/background`, có lịch sử), `drawers/export-files/` (ZIP PDF/XML theo dòng đang chọn hoặc theo kỳ, route V2 `POST /api/v2/invoices/files/zip`; `InvoiceFileExportPreview` đếm trước bằng `/preview`, quá 500 HĐ hoặc không có file thì khóa nút; dung lượng hiện là mức tối đa vì XML trong kho có thể là gói `.zip`; đóng drawer vẫn tải tiếp, tải lại trang thì phải bấm lại).
- Locale riêng `locales/invoicesSync.locale.ts` (namespace `invoicesSync`), nhãn drawer đồng bộ dùng `financeInvoiceSync` của core.
- Giới hạn: Xuất Excel đọc `erp_invoices` qua mirror, nên cột chỉ sửa trên V2 (ví dụ phân loại) có thể chưa có trong file.
- Không kẹt busy: `useInvoiceSyncRun().complete(runId)` đưa lượt còn `running` về `done` khi HTTP đã xong (nhập XML thành công, `bulkDownloadXml` trả `count` 0) mà lỡ sự kiện `done`. Kết quả nhập XML có dòng `pdfSkipped` (PDF ghép bị bỏ vì HĐ đã có PDF). Terminal có nhãn bước `[PDF gốc]` (stage `pdf`).
- PDF gốc trong drawer chi tiết (module `invoices-v2-hardening`): tab con "Tài liệu & PDF" của `InvoiceShapeDetailDrawer` nhận slot `originalPdfSection`, hiện thành thanh ngang trên danh sách tệp. Core `organisms/invoice-original-pdf/InvoiceOriginalPdfSection` (`V2DrawerInfoGrid`: trạng thái, nguồn, lỗi, NCC, mã tra cứu, MST TCGP, nút mở cổng; nút "Tải PDF gốc"/"Tải lại" và "Tải lên PDF gốc" khi `canEdit`; chỉ nhận props). Module ghép bằng `drawers/original-pdf/InvoiceOriginalPdfPanel` + `hooks/useInvoiceOriginalPdf` (query `["finance-invoices","original-pdf",id]` chỉ bật khi tab Tài liệu mở; mutation `download` (timeout 2 phút) và `upload` multipart ≤ 10MB, đúng PDF; xong thì invalidate list, chi tiết và danh sách tệp `v2FilesKeys.list(invoiceFilesPath(id))`; danh sách mở sẵn tệp `isOriginal`) qua `api/invoiceOriginalPdfApi.ts` (route V2 `original-pdf/invoices/:id/*`). Context menu "Tra cứu NCC" (`shouldShowInvoiceLookupAction`) áp dụng cả IN và OUT, mở thẳng tab Tài liệu.
- Loại lỗi PDF gốc (module `invoices-original-pdf-in`): `lookup-info` trả thêm `pdfFailKind` (`retryable` | `manual` | `not_found`), `pdfAttempts`, `pdfAttemptedAt`. Khi trạng thái lỗi, `InvoiceOriginalPdfSection` hiện `InvoiceOriginalPdfFailInfo` (badge "Sẽ tự thử lại" / "Cần tải tay" / "Cổng không có HĐ", gợi ý, "Đã thử tự động n lần, gần nhất …"); lỗi `manual` thì đưa nút mở cổng và ô tải lên lên trước (`data-manual-first`). Key `v2.invoices.originalPdf.failKind.*`, `originalPdf.attempts` đủ VI/EN.
- Core `InvoiceSyncConditions` khóa "Bắt đầu đồng bộ" khi kỳ "Tùy chỉnh" thiếu Từ/Đến ngày, hiện `v2.financeInvoiceSync.period.missing` (lớp chặn dự phòng: chuyển sang "Tùy chỉnh" vẫn giữ khoảng ngày của kỳ trước, ô ngày không có nút xóa). `useInvoiceSyncRunsTracker` giữ cờ đã mở bằng `useRef`, nên SSE nối lại vì đổi token cũng tải bù lượt đang chạy.
- Test: `bunx vitest run src/v2/modules/invoices-finance src/v2/shared/components/molecules/v2-sync-progress`; E2E `bun run e2e:invoices-v2-header-actions` (xem skill `erp-e2e-playwright`).

## Hóa đơn V2: tab "Hóa đơn nháp" (2026-12-22, KINDU-5891)

Plan: `erp-api/.agents/plans/einvoice-drafts-finance/implementation_plan.md`. API: `api/v2/einvoice-drafts-finance` (skill API `einvoice-drafts-finance`). Khác tab `draft` của trang V1.

- `/invoices-finance?tab=drafts`: `pages/useEinvoiceDraftsTab.tsx` (dữ liệu, bộ lọc trạng thái, hộp đang mở), `einvoiceDrafts.columns.tsx`, `einvoiceDrafts.row-actions.tsx`, `EinvoiceDrafts.overlays.tsx` (nút "Tạo hóa đơn nháp" và các hộp). Locale `v2.einvoiceDrafts.*`.
- Form nhập tay: `components/organisms/einvoice-draft-form-modal`, tính và kiểm dữ liệu ở `domain/einvoiceDraftForm.helper.ts`. `documentId` sinh một lần khi mở form và giữ nguyên khi gửi lại, để API không tạo hai nháp.
- Phần garage: module V2 không import nhau nên `src/v2/app/composition/InvoicesGaragePage.tsx` ghép `GarageCaseEinvoicePickModal` và hộp nháp của phiếu vào `InvoiceShapePage` qua prop `GarageEinvoice`. Route phải dùng `InvoicesGaragePage`, dùng thẳng `InvoiceShapePage` thì mất mục "Từ phiếu garage".
- Mở PDF base64 ở tab mới: `src/v2/shared/utils/v2PdfTab.ts`.
- Test: `bunx vitest --run src/v2/app/composition src/v2/modules/invoices-finance einvoice`; E2E `bun run e2e:invoice-drafts` (chặn POST tạo nháp ở trình duyệt, không tạo nháp thật).

## Ô tìm trong cửa sổ chọn chứng từ, nhãn chiều hóa đơn (2026-12-25, KINDU-6337)

- `V2LinkPickerModal` nhận `searchPlaceholder` và bật ô tìm trên bảng. Hóa đơn tìm theo số, đối tác, MST; đơn mua và đơn bán tìm theo số hoặc đối tác. Từ khóa đổi thì về trang 1.
- `InvoiceDirectionBadge` (`core/invoices/components/molecules`): đầu vào nền vàng mũi tên vào, đầu ra viền xanh lá mũi tên ra. Dùng nhãn này ở mọi chỗ hiện chiều hóa đơn.

## Tổng quan hóa đơn V2 (2026-12-26, KINDU-6440)

- `InvoiceShapeDashboard` (core) + `pages/InvoiceOverviewTab.tsx`, đọc `GET /api/v2/invoices/overview` theo kỳ `?period=`. Không còn gọi API thống kê V1.
- `OUT` là bán ra, `IN` là mua vào (bản cũ hiển thị ngược nhãn). Mọi tiền là trước thuế trừ thẻ và biểu đồ VAT.
- Bấm cột tháng mở `tab=in|out` lọc `invoiceDate` trọn tháng. Bấm đối tác lọc cột MST; không có MST thì tìm theo tên.
- E2E chỉ đọc: `bun run e2e:finance-overview-v2`.
