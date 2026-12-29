---
name: approvals-inbox
description: Module tri thức hộp "Chờ tôi duyệt" (/approvals) trong erp-web V2 - bảng gom chứng từ đang chờ người đăng nhập duyệt (đề nghị mua Garage, đơn mua Garage, bút toán, phiếu thu chi Garage), tab theo loại kèm số đếm, bấm dòng mở chứng từ ở trang gốc qua deep link ?open=, nút số đếm cạnh chuông thông báo và mục menu Chờ duyệt. Dùng khi thêm loại chứng từ vào hộp duyệt, sửa deep link mở chứng từ hoặc số đếm trên shell.
---

# Hộp "Chờ tôi duyệt" (`src/v2/modules/approvals-inbox`)

## 1. Vai trò

- PageKey `approvals`, URL `/approvals`. Chỉ liệt kê; duyệt và từ chối làm ở trang gốc của chứng từ.
- API: `GET /api/v2/approvals-inbox` (`{ items, pagination, extraData: { truncatedTypes, sourceLimit } }`) và `/count` (`{ total, byType, types }`). Chi tiết phía server: skill `approvals-inbox` của `erp-api`.
- Lọc ở server: chứng từ đang chờ, người duyệt là tôi hoặc không chỉ định ai, không do tôi tạo (đề nghị mua, đơn mua), loại tôi có quyền duyệt. Web không tự lọc.
- Chi nhánh: web gửi header `x-erp-branch-id` theo chi nhánh đang chọn (`v2HttpClient` không tự gắn). Bút toán và phiếu thu chi lọc theo chi nhánh; đề nghị mua và đơn mua Garage thì không.

## 2. Cấu trúc

| File | Việc |
| :--- | :--- |
| `api/approvalsInbox.dto.ts`, `api/approvalsInboxApi.ts` | Kiểu và hai lời gọi `list`, `count`. `count` đặt `_silentError` vì tự làm mới ở nền |
| `api/queries/*` | `useApprovalsInboxQuery` (luôn tải lại khi mở trang, khi cửa sổ lấy lại focus), `useApprovalsInboxCountQuery` (60 giây một lần) |
| `data/approvalTargets.ts` | `resolveApprovalHref(docType, id)`: loại chứng từ → đường dẫn trang gốc kèm `open=<id>` |
| `data/approvalPermissions.ts` | `APPROVAL_INBOX_PERMISSIONS`: mảng quyền (OR) để hiện mục menu |
| `components/approvals-inbox-table` | Cột bảng |
| `pages/ApprovalsInboxPage(.hook).tsx` | `V2ModulePage`, tab "Tất cả" và tab theo `types` kèm số đếm, ghi chú khi một loại bị cắt ở `sourceLimit` |

Đích mở chứng từ:

| Loại | Đường dẫn | Nơi đọc `open` |
| :--- | :--- | :--- |
| `GARAGE_PROCUREMENT_REQUEST` | `/garage-procurement?tab=requests&open=<id>` | `useProcurementDeepLink` (core procurement) |
| `GARAGE_PROCUREMENT_ORDER` | `/garage-procurement?tab=orders&open=<id>` | cùng hook, bật theo `tab=orders` |
| `JOURNAL_ENTRY` | `/journal-entries-finance?tab=pending&open=<id>` | `JournalEntriesPage.hook.tsx` (`useV2UrlParam("open")`) |
| `GARAGE_CASHFLOW_VOUCHER` | `/cashflow-garage?open=<id>` | trang thu chi Garage |

## 3. Nối vào shell

- Menu: mục `approvals` trong `sec-dashboard` của `v2ShellNavigation.config.ts`, cờ `inbox: true` (không bao giờ làm trang mặc định sau đăng nhập, xem `defaultPermittedPage.ts`), `permission: APPROVAL_INBOX_PERMISSIONS`.
- Số đếm: `useV2ShellApprovals` (`src/core/components/layout/hooks/`) gọi `/count` khi người dùng có quyền, gắn `badgeCount` cho mục menu và dựng `V2ShellApprovalsNode` cạnh chuông thông báo. `types` rỗng thì ẩn cả hai.
- Trang ghép thẳng trong `App.tsx` (`ApprovalsInboxWithBranch` truyền `branchId` và `onOpenPath={openAppPath}`).
- Trang chủ và trang quy trình: thẻ `approvals` trong `HOME_LANES` và ở bước Hạch toán của `accounting.process.data.ts`; câu "Tôi muốn…" `approve-pending` trỏ về đây (skill `home`).

## 4. Quy tắc

- **Thêm loại chứng từ có duyệt**: thêm nguồn ở API (skill `approvals-inbox` của `erp-api`), rồi ở web thêm loại vào `APPROVAL_DOC_TYPES`, một dòng trong `approvalTargets.ts`, quyền duyệt trong `approvalPermissions.ts`, nhãn `types.<LOẠI>` đủ VI và EN. Trang gốc phải đọc được `?open=<id>`.
- Loại lạ từ API không làm vỡ trang: hiện nhãn "Chứng từ khác", dòng không bấm được.
- Không thêm nút duyệt vào hộp khi chưa có yêu cầu: luật duyệt, lý do từ chối và kiểm tra dòng hàng nằm ở trang gốc.

## 5. Kiểm tra

- `bunx vitest run src/v2/modules/approvals-inbox`
- `VITEST_ALL=1 bunx vitest run src/core/components/layout` (số đếm trên shell)
- `bun run e2e:approvals` (17 kiểm tra, API thật, CÓ GHI DB thử): xem skill `erp-e2e-playwright`. Khi PASS hết, script ghi `e2e/.artifacts/approvals-inbox/HUONG-DAN-HOP-DUYET.md` kèm ảnh.
