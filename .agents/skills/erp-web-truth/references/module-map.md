<!-- GENERATED FILE - DO NOT EDIT. Sinh bởi .agents/scripts/gen-module-map.sh từ frontmatter modules/*/SKILL.md. Muốn đổi dòng nào: sửa `description` trong frontmatter của module đó rồi chạy /sync-agents. -->
# Bản đồ module

Tra module cần sửa ở bảng dưới, rồi đọc `../../modules/<module>/SKILL.md` của module đó (đường dẫn tính từ thư mục chứa file này).

| Module | Mô tả |
| :--- | :--- |
| `ai-hub` | Tri thức AI Hub phía erp-web V2 (core/ai-hub, bộ component chat nổi dùng chung trong v2/shared, trợ lý AI đọc hóa đơn gắn vào trang garage-p… |
| `app-store` | Module tri thức Quản lý App State, Multi-tab Navigation, Routing, Themes & Core Stores (useAppStore) trong erp-web (core/config/appStore) |
| `approvals-inbox` | Module tri thức hộp "Chờ tôi duyệt" (/approvals) trong erp-web V2 - bảng gom chứng từ đang chờ người đăng nhập duyệt (đề nghị mua Garage, đơ… |
| `attendance-management` | Module tri thức Chấm công V2 trong erp-web (route /attendance-management, lõi src/v2/core/attendance, module src/v2/modules/attendance-manag… |
| `audit-logs` | Module tri thức Nhật ký hoạt động V2 trong erp-web gồm lõi src/v2/core/audit và module src/v2/modules/audit-logs (route /v2/admin/audit-logs… |
| `bank-statements` | Tri thức frontend cho drawer xuất Excel sao kê ngân hàng / sổ quỹ tiền mặt (bản V2 trong src/v2/modules/bank-statements) |
| `bom-core` | Module tri thức Định mức vật tư (BOM - Bill of Materials) trong erp-web |
| `business-partners` | Module tri thức Đối tác (Khách hàng & Nhà cung cấp) bản V2 trong erp-web gồm V2 Core (src/v2/core/business-partners) và 2 thin modules (src/… |
| `calendar-events-management` | Module Web V2 Footer Calendar Popover & Event Widget (`CalendarPopoverWidget`), tích hợp Multi Attachments V2 (`V2AttachmentsPanel`, `V2File… |
| `cash-vouchers` | Tri thức frontend cho drawer tạo mới phiếu thu/chi tiền mặt (bản V2 trong src/v2/modules/cash-vouchers), được cầu nối V1 mở từ tab Sao kê ti… |
| `cashflow-vouchers-garage` | Module tri thức Thu chi Garage V2 trong erp-web gồm lõi src/v2/core/cashflow-vouchers (kiểu phiếu, rule trạng thái và lệnh theo trạng thái, … |
| `cashflow-vouchers-management` | Module tri thức Sao kê & sổ quỹ V2 trong erp-web (src/v2/modules/cashflow-vouchers-management, route /cashflow-management theo quyền bank_st… |
| `chart-of-accounts-management` | Trang Hệ thống tài khoản kế toán V2 (/settings-accounts) và ô chọn tài khoản |
| `company-profile-management` | Hồ sơ công ty V2 (Web Drawer-Only): core `src/v2/core/company-profile/` + module `src/v2/modules/company-profile-management/`, `shortName` c… |
| `customer-care-garage` | Module Frontend V2 Chăm sóc khách garage qua Zalo OA (customer-care-garage) trong erp-web, ghép lõi họ customer-care-garage (`src/v2/core/cu… |
| `debts-garage` | Module tri thức Công nợ Garage V2 trong erp-web gồm lõi src/v2/core/debts (kiểu, rule tuổi nợ/mốc/gộp/phạm vi, KPI, mốc thời gian, top list,… |
| `employees-core` | Module tri thức Nhân viên V2 trong erp-web gồm lõi src/v2/core/employees và thin module src/v2/modules/employees-management (route /v2/emplo… |
| `erp-inventory-adjustments` | Module tri thức Quản lý Kiểm kê & Điều chỉnh Kho trong ERP |
| `erp-inventory-items` | Module tri thức Danh mục Mặt hàng & Master Data Kho trong ERP |
| `erp-inventory-stock` | Module tri thức Sổ Tồn kho Thực tế & Định giá Tồn kho trong ERP |
| `erp-inventory-tracking` | Module tri thức Quản lý Định danh & Truy xuất Nguồn gốc Tồn kho (Serials, VINs, Lots, Custom Barcodes, Serial Lifecycle) trong ERP |
| `erp-inventory-transactions` | Module tri thức Sổ Nhật ký Giao dịch Kho & Sổ cái Phẳng (Inventory Flat Ledger) trong ERP |
| `erp-inventory-vouchers` | Module tri thức Trung tâm Tra cứu Chứng từ Kho Tổng hợp (Warehouse Vouchers Hub) trong ERP |
| `erp-invoice` | Module tri thức Quản lý Hóa đơn Điện tử & Dashboard Hóa đơn (ERP Invoices & Dashboard) trong erp-web |
| `erp-suppliers` | Module tri thức Quản lý Đối Tác Kinh Doanh (Khách Hàng & Nhà Cung Cấp / Business Partners) trong erp-web |
| `file-attachments` | Module web V2 file đính kèm dùng chung - client/hook src/v2/shared/files, organism V2AttachmentsPanel, tab "Tài liệu" ở drawer hóa đơn V2 và… |
| `financial-statements-finance` | Trang Báo cáo tài chính /financial-statements-finance - 4 tab kết quả kinh doanh (B02), lưu chuyển tiền tệ (B03), cân đối kế toán (B01), cân… |
| `fixed-assets-finance` | Module tri thức Tài sản và công cụ dụng cụ V2 trong erp-web (route /fixed-assets-finance, lõi src/v2/core/fixed-assets, module src/v2/module… |
| `garage-cases` | Module tri thức Quản lý Vụ việc Dịch vụ Garage & Sửa chữa xe trên erp-web (Frontend) |
| `garage-customers` | Module Frontend V2 Khách hàng garage (garage-customers, PageKey garage-customer-profiles) và ô SĐT khách dùng trên phiếu tiếp nhận, phiếu dị… |
| `garage-dashboard` | Module tri thức Dashboard, Báo cáo Hiệu quả Garage, Quản lý Chi phí vận hành (OPEX) & Báo cáo Lợi nhuận (P&L) trong erp-api (kgara-api-core)… |
| `garage-procurement-requests` | Module tri thức Frontend V2 cho Quản lý Đề nghị Mua hàng Garage (Garage Procurement Requests) trong erp-web |
| `home` | Module tri thức Trang chủ ERP (/) và trang quy trình hai tầng (/workflow sơ đồ toàn công ty, /workflow?group= canvas quy trình phân hệ với c… |
| `inventory-dashboard` | Module tri thức Dashboard Phân tích & Báo cáo Tồn kho Tổng quan trong ERP |
| `inventory-movements-garage` | Module tri thức Frontend V2 cho Chứng từ kho Garage (danh sách gộp nhập mua hàng, nhập khác, xuất, điều chỉnh; thay trang Nhập kho Garage cũ… |
| `items-garage` | Danh mục hàng Garage trong erp-web (trang /garage-items, core src/v2/core/items-garage gồm API, bảng, drawer xem/sửa) và gợi ý mã hàng cho b… |
| `journal-entries-finance` | Trang Nhật ký chung V2 (/journal-entries-finance) - duyệt, từ chối, hủy, tạo bút toán chờ duyệt |
| `loans-tool` | Module tri thức Frontend Quản lý Khoản Vay & Mô Phỏng Dòng Tiền (Loans & Cashflow Simulator V2) trong erp-web (v2/core/loans và v2/modules/l… |
| `operating-expenses-garage` | Module tri thức Chi phí vận hành Garage V2 trong erp-web gồm lõi src/v2/core/operating-expenses (kiểu, rule nhóm chi phí, số tiền/OJ, kỳ, lặ… |
| `payroll-finance` | Module tri thức Tính lương V2 trong erp-web (route /payroll-finance, lõi src/v2/core/payroll, module src/v2/modules/payroll-finance) gồm tab… |
| `posting-rules-finance` | Trang Quy tắc hạch toán V2 (/posting-rules-finance) |
| `production-core` | Module tri thức Quản lý Lệnh sản xuất (Production Orders / Manufacturing Orders) trong erp-web |
| `rbac-core` | Module tri thức Quản lý Phân quyền, Vai trò & RBAC Core (Roles, Permissions & User Role Assignments) trong erp-api (rbac-core) và erp-web |
| `social-insurance-finance` | Module tri thức Bảo hiểm xã hội V2 trong erp-web (route /social-insurance-finance, lõi src/v2/core/social-insurance, module src/v2/modules/s… |
| `spreadsheet-personal` | Module Frontend V2 Bảng tính cá nhân giống Excel (/spreadsheet-personal, slug cũ /personal-spreadsheets chuyển hướng) thuộc nhóm CÁ NHÂN (se… |
| `transfer-qr` | Tri thức frontend cho drawer tạo mã QR chuyển khoản VietQR (lõi transfer-qr-core, module transfer-qr-bank-statements, nối vào dropdown Thao … |
| `users-management` | Module tri thức Quản lý tài khoản V2 trong erp-web gồm lõi src/v2/core/users và thin module src/v2/modules/users-management (route /v2/users… |
| `v2-admin-layout` | Module tri thức Kiến trúc Cổng Quản trị & Điều hành ERP V2 (/v2/admin/*) và phân tách hai luồng định tuyến (Nghiệp vụ thường /v2/* vs Cổng q… |
| `v2-auth` | Module tri thức Đăng nhập V2 (V2LoginPage) theo kiến trúc ERP Web v2 (Atomic Design 5 tầng, Platform Split Desktop/Mobile, < 180 LoC, No Blu… |
| `v2-foundation` | Module tri thức nền tảng V2 để dựng một module hoàn chỉnh (lấy erp-invoice làm chuẩn đối chiếu) trong erp-web: router và guard quyền, hook U… |
| `v2-layout` | Module tri thức Kiến trúc Layout V2 (Floating 2-Cards, Platform Split Desktop/Mobile, Topbar 36px, Right Panel, TabBar, Sidebar) trong erp-w… |
| `vat-rate-settings` | Trang Thuế suất VAT (`/vat-rate-settings`, Thiết lập chung) và mức VAT mặc định dùng chung cho phiếu dịch vụ, hóa đơn nháp - core `src/v2/co… |
| `vehicle-receptions-garage` | Module Frontend V2 Phiếu tiếp nhận và bàn giao xe Garage (vehicle-receptions-garage) trong erp-web, ghép lõi họ vehicle-receptions (`src/v2/… |
| `vinfast-parts-dashboard` | Module tri thức Giao diện Dashboard Tổng quan Phụ tùng VinFast trong erp-web |
| `vinfast-parts-stock` | Module tri thức Giao diện Kho Phụ tùng VinFast (Tổng quan, Ô tô & Xe máy) trong erp-web |
