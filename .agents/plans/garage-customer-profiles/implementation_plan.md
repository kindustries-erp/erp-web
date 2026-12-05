# Khách hàng garage: tra SĐT, tự tạo khách, màn hình quản lý (erp-api + erp-web)

Garage chưa có danh mục khách. Thêm bảng `garage_customers`, tra và gợi ý khách theo SĐT trên phiếu tiếp nhận và phiếu dịch vụ, tự tạo khách khi lưu phiếu, gắn `customer_id` vào cả hai phiếu, và trang quản lý khách garage.

Track: module mới làm theo V2
Structure: /erp-api-structure + /erp-ui-structure (/standardize-table, /standardize-drawer)
Consistency Check: đạt
Plane: không theo dõi
RequestFeedback: false (user OK ngày 2026-12-05)

## 🔎 Tiền lệ trên Plane
- Chưa quét được, vì phiên này không có công cụ Plane.
- Liên quan nhưng khác phạm vi: skill API `garage-customers` là sổ công nợ cũ gom từ `kgara_cases`, không phải danh mục khách. Slug web `garage-customers` đang chuyển hướng sang `garage-debts`.

## 📝 Spec

**Mục tiêu:** có hồ sơ khách garage tra theo SĐT. Phiếu tiếp nhận và phiếu dịch vụ đều gắn `customerId`. Có màn hình quản lý khách.

**Phạm vi:** DB, API, UI phiếu tiếp nhận, UI phiếu dịch vụ, trang khách garage, E2E.

**Ngoài phạm vi:** gán khách cho phiếu cũ (backfill), gửi tin Zalo, gộp hai khách thành một, trang `garage-debts` cũ.

**Tiêu chí chấp nhận:**
- **AC-1:** SĐT bắt buộc trên phiếu tiếp nhận và phiếu dịch vụ. Ô luôn có sẵn `+84` và chỉ nhận đúng 9 số; gõ `0` ở đầu thì tự bỏ. Lưu ở dạng Zalo OA nhận được: `84xxxxxxxxx`. Thiếu hoặc sai định dạng thì không cho lưu, và API trả 400.
- **AC-2:** đang gõ thì gọi API gợi ý (tối đa 8 khách, mỗi dòng gồm SĐT, tên, mã).
  - Chọn một khách: điền SĐT, tên, mã và gắn `customerId`.
  - Gõ đủ 9 số mà không chọn: tự tra đúng số đó và gắn khách nếu có.
  - Gõ lại số khác: bỏ khách đã gắn.
- **AC-3:** SĐT chưa có khách thì hiện nhãn "Khách mới". Khi lưu phiếu, API tạo khách `KHG-0001…` và gắn id trong cùng một transaction.
- **AC-4:** SĐT là duy nhất trên toàn bộ khách garage. Hai người lưu cùng lúc cùng một SĐT thì vẫn chỉ ra một khách.
- **AC-5:** sửa tên trên phiếu thì chỉ đổi trên phiếu, danh mục khách không đổi.
- **AC-6:** phiếu dịch vụ có SĐT và chạy cùng flow tra cứu.
  - Khi nối với phiếu tiếp nhận: phiếu nào còn trống khách thì nhận khách của phiếu kia.
  - Nếu hai phiếu đã gắn hai khách khác nhau thì báo lỗi 400.
  - Vẫn tạo được phiếu dịch vụ khi không có phiếu tiếp nhận.
- **AC-7:** đồng bộ từ KGara không tạo khách, không ghi đè `customer_id` và không bắt buộc SĐT.
- **AC-8:** trang `garage-customer-profiles` ("Khách hàng garage", chỉ mở cho `GARAGE_V2_TEST_EMAILS`) gồm:
  - Bảng có bộ lọc theo cột.
  - Drawer xem và sửa thông tin khách.
  - Tab Xe, tab Lịch sử phiếu, tab Công nợ.
- **AC-9:** phiếu cũ còn trống SĐT hoặc SĐT sai định dạng thì không lưu được cho tới khi nhập đúng số.

| AC | Task | Verification |
| :--- | :--- | :--- |
| AC-1 | 2.1.1, 2.3.1, 2.3.2, 3.1.1, 3.1.3 | spec helper, spec DTO, test V2AutocompleteInput / CustomerPhoneField |
| AC-2 | 2.2.1, 3.1.2, 3.1.3, 3.2.1 | spec suggest/lookup, test hook, E2E |
| AC-3 | 2.1.2, 2.3.1, 3.1.3 | spec resolver, E2E |
| AC-4 | 1.1.1, 2.1.2 | spec trùng SĐT (23505) |
| AC-5 | 2.3.1, 3.2.1 | spec command |
| AC-6 | 2.3.2, 3.2.2 | spec đồng bộ khách, E2E |
| AC-7 | 2.3.3 | spec case-sync |
| AC-8 | 2.2.1, 2.2.2, 3.3.1, 3.3.2, 3.4.1 | spec controller, test bảng/drawer, E2E |
| AC-9 | 2.3.1, 2.3.2, 3.2.1, 3.2.2 | spec DTO, test form |

## ⚠️ User Review Required
- DB thực tế: `erp-api/.env` đang trỏ vào `erp_greenway_staging`. Chạy `SELECT current_database();` và báo trước khi migrate.

## 🏛️ Thiết kế kỹ thuật

```mermaid
flowchart LR
  A[Gõ số sau +84] --> S[GET /garage-customers/suggest?q=]
  S --> P{Chọn gợi ý?}
  P -- có --> C[Điền mã + tên, giữ customerId]
  P -- không, đủ 9 số --> B{GET /lookup?phone=84...}
  B -- có --> C
  B -- không --> D[Nhãn Khách mới]
  C --> E[Lưu phiếu]
  D --> E
  E --> F[API resolveCustomer trong transaction<br/>id có sẵn hoặc tạo khách, bắt trùng SĐT thì lấy khách cũ]
  F --> G[Ghi customer_id vào phiếu<br/>đồng bộ customer_id giữa phiếu tiếp nhận và phiếu dịch vụ]
```

**DB:**
- Bảng `garage_customers`:
  - `id` uuid, `code` (unique khi `is_deleted = false`)
  - `name`, `phone` (unique khi `is_deleted = false`, kèm index `varchar_pattern_ops` phục vụ tìm theo phần đầu số)
  - `email`, `address`, `tax_code`, `notes`
  - `extra_data`, `is_deleted`, `created_by`, `updated_by`, `created_at`, `updated_at`
- `vehicle_receptions_garage.customer_id`, `cases_garage.customer_id`: khóa ngoại tới `garage_customers`, có index.
- `cases_garage.customer_phone`.
- Rollback: lệnh `down` xóa các cột và bảng mới.

**API, base `/api/v2/garage-customers`:**

| Endpoint | Mô tả |
| :--- | :--- |
| `GET /suggest?q=&limit=8` | Gợi ý theo phần đầu SĐT (`0912` hay `912` đều tìm theo `84912…`) hoặc theo tên (không phân biệt hoa thường và dấu) |
| `GET /lookup?phone=` | Trả về khách tìm được hoặc `null` |
| `GET /`, `GET /column-options` | Danh sách theo chuẩn bảng V2 |
| `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id` | Xem, tạo, sửa, xóa mềm |
| `GET /:id/vehicles` | Biển số lấy từ các phiếu đã gắn khách |
| `GET /:id/documents` | Phiếu tiếp nhận và phiếu dịch vụ của khách |
| `GET /:id/debt` | Công nợ tính trên `cases_garage` theo `customer_id` |

- DTO phiếu thêm `customerId?: uuid | null`. `customerPhone` bắt buộc khi tạo, đúng định dạng `^84\d{9}$`, và không được xóa trống khi sửa. Phiếu `KGARA_SYNC` được miễn.
- Quyền: resource `garage_customers` (READ, CREATE, UPDATE, DELETE).

**Web:**
- Shared:
  - `V2AutocompleteInput` thêm prop `prefix` và `inputMode`.
  - Atom mới `V2PhoneInput` cho ô SĐT không cần gợi ý.
- Core `src/v2/core/garage-customers/`:
  - Helper SĐT.
  - Hook `useCustomerPhoneSuggest` và `useCustomerPhoneLookup`.
  - `CustomerPhoneField`.
  - Bảng, drawer, các tab, locale VI/EN.
- Module `src/v2/modules/garage-customers/`: API client, trang, cấu hình.

**Bảo mật và đồng thời:**
- Unique index một phần trên `phone`; gặp lỗi 23505 thì đọc lại và gắn vào khách cũ.
- Sinh mã khách trong transaction.
- Kiểm tra `customerId` có tồn tại và chưa bị xóa.
- Mọi endpoint đều kiểm quyền.

## 📋 Task Breakdown 3 Cấp & DoD

### Phase 1: DB (erp-api)
- [x] **Task 1.1.1: Migration garage_customers + customer_id + customer_phone**: Verify: migrate rồi revert trên DB đã báo tên.
- [x] **Task 1.1.2: Entity GarageCustomer, sửa entity phiếu tiếp nhận và phiếu dịch vụ**: Verify: `bunx tsc --noEmit`.

### Phase 2: API (erp-api)
- [x] **Task 2.1.1: Helper normalizeVnPhone + spec** (AC-1)
- [x] **Task 2.1.2: GarageCustomerResolverService + spec trùng SĐT** (AC-3, AC-4)
- [x] **Task 2.2.1: Module garage-customers: CRUD, suggest, lookup, list, column-options + spec** (AC-2, AC-8)
- [x] **Task 2.2.2: Endpoint vehicles, documents, debt + spec** (AC-8)
- [x] **Task 2.3.1: Phiếu tiếp nhận: DTO SĐT bắt buộc, resolver, đồng bộ khách với phiếu dịch vụ + spec** (AC-1, AC-3, AC-5, AC-6, AC-9)
- [x] **Task 2.3.2: Phiếu dịch vụ: DTO, resolver, đồng bộ khách với phiếu tiếp nhận + spec** (AC-1, AC-6, AC-9)
- [x] **Task 2.3.3: Đồng bộ KGara không ghi customer_id + spec** (AC-7)
- [/] **Task 2.4.1: Seed quyền garage_customers** (migration 20261205100100 đã viết + spec; chờ chạy trên DB)

### Phase 3: UI (erp-web)
- [x] **Task 3.1.1: V2AutocompleteInput thêm prefix/inputMode; atom V2PhoneInput + test** (AC-1)
- [x] **Task 3.1.2: Core garage-customers: types, helper SĐT, API client, useCustomerPhoneSuggest/useCustomerPhoneLookup + test** (AC-2)
- [x] **Task 3.1.3: CustomerPhoneField + test** (AC-1, AC-2, AC-3)
- [x] **Task 3.2.1: Form phiếu tiếp nhận dùng CustomerPhoneField, chặn lưu khi SĐT không hợp lệ** (AC-2, AC-5, AC-9)
- [x] **Task 3.2.2: Đầu phiếu dịch vụ thêm SĐT + tra cứu** (AC-6, AC-9)
- [x] **Task 3.3.1: Bảng khách garage (V2StandardTable)** (AC-8)
- [x] **Task 3.3.2: Drawer khách: Thông tin, Xe, Lịch sử phiếu, Công nợ** (AC-8)
- [x] **Task 3.4.1: Đăng ký PageKey garage-customer-profiles, menu, App.tsx, quyền** (AC-8)

### Phase 4: QC
- [ ] **Task 4.1.1: E2E e2e/garage-customers.e2e.mjs**
- [ ] **Task 4.1.2: Commit, pull --rebase, push 2 repo, CI xanh**
- [ ] **Task 4.2.1: Skill garage-customer-profiles (api + web), cập nhật skill vehicle-receptions-garage và garage-cases, chạy /sync-agents**

## ⏸️ Session Checkpoint
- **Active Task**: `Task 2.4.1` (chờ anh cho chạy seed quyền) rồi `Task 4.1.1`
- **Tiến độ chi tiết**: Xong DB + API (migration bảng đã chạy trên erp_greenway_staging). API: tsc sạch, eslint sạch, jest 3 module 828 pass. Web: 3.1.x, 3.2.1 (form tiếp nhận), 3.2.2 (đầu phiếu dịch vụ) xong; vitest phạm vi liên quan 687 pass, tsc sạch phần em sửa.
- **Ghi chú**: luồng thêm nhanh xe ở bảng xưởng (case-workshop-track) tạo phiếu không SĐT nên không gắn khách; bắt buộc SĐT chỉ áp ở HTTP POST /cases-garage.
- **Hành động tiếp theo khi Resume**: review màn hình khách garage (3.3.x, 3.4.1); hỏi anh trước khi chạy seed quyền 20261205100100; E2E 4.1.1.
