# Khối thông tin nổi bên trái khi cuộn ngang bảng Phiếu dịch vụ (erp-api + erp-web)

Track: V2 (mở rộng khung có sẵn)
Structure: /erp-ui-structure + /standardize-table; API: N/A (thêm một trường vào DTO có sẵn)
Demo: làm ở Task 0.1.1, vì plan mode chặn ghi file. **Gửi link xong em dừng, chờ anh duyệt hình rồi mới sửa code.**
Trang E2E: `e2e/.artifacts/garage-cases-lead-info/index.html`
Plane: KINDU-7137

## Context

Bảng ở `/cases-garage?tab=cases` có hơn chục cột. Cuộn sang cột tiền thì mất Số chứng từ, Biển số, Khách hàng, không biết số tiền đang xem là của phiếu nào. Anh muốn một khối thông tin nổi ở mép trái, cùng kiểu với menu thao tác nổi bên phải, và có chỗ để tự chọn thông tin với số lượng giới hạn.

Anh đã chốt:
- Hiện trên **mọi dòng** khi đã cuộn ngang.
- Chọn **tối đa 3**, mặc định Số chứng từ, Biển số, Khách hàng.
- Bật cho tab **Phiếu dịch vụ** và **Phiếu dịch vụ OJ**.

## Tiền lệ trên Plane

- KINDU-6578, 6584 (ghim bộ lọc): cùng cách lưu theo người dùng, dùng lại làm mẫu.
- KINDU-7104, 7106 (cố định cột ở sheet đối soát): khác màn hình và khác component, không trùng.
- Quyết định đề xuất: tạo Story mới, liên kết KINDU-6578.

## Giải thích dễ hiểu

- **Hiện tại**: cuộn sang "Tổng phải thu" chỉ còn thấy số tiền.
- **Sau khi làm**: mép trái mỗi dòng có một khối bo góc, ví dụ `PDV-0123 · 51A-123.45 · Nguyễn Văn A`. Cuộn về đầu thì khối tự ẩn.
- **Chọn thông tin**: nút chính → Cài đặt bảng → tab Chế độ xem → mục mới "Thông tin nổi bên trái", có bộ đếm `3/3`. Đủ 3 thì các ô còn lại bị khóa, bỏ bớt một ô mới chọn được ô khác. Bỏ hết là tắt khối.
- **Danh sách được chọn (9)**: Số chứng từ, Biển số, Khách hàng, Trạng thái, Hãng xe, Loại xe, Ngày tiếp nhận, Ngày kết thúc, Phân loại. Không có cột tiền.
- Cột đang ẩn trong chế độ xem vẫn chọn được. Lựa chọn áp dụng chung cho mọi chế độ xem của bảng, tab Phiếu dịch vụ và tab OJ lưu riêng.

## Tiêu chí chấp nhận

| AC | Nội dung | Task | Kiểm bằng |
| :--- | :--- | :--- | :--- |
| AC-1 | Cột nổi đứng đầu bên trái cuộn khuất thì khối hiện ở mọi dòng; cuộn về thì ẩn | 2.1.2, 2.1.3 | unit + E2E |
| AC-2 | Chọn tối đa 3, đủ thì khóa ô còn lại; chọn rỗng thì tắt khối | 2.1.1, 2.2.1 | unit + E2E |
| AC-3 | Tải lại trang hoặc đăng nhập máy khác vẫn giữ lựa chọn | 1.1.1, 2.1.1 | unit API + E2E |
| AC-4 | Khối không đè header, hàng tổng, menu thao tác bên phải; bấm vào khối như bấm vào dòng, chuột phải vẫn ra menu | 2.1.3 | E2E 1440px, sáng và tối |
| AC-5 | Bảng V2 không bật cấu hình giữ nguyên giao diện và hành vi | 2.1.3 | test bảng hiện có |

Ngoài phạm vi: mobile (đang dùng thẻ, không cuộn ngang), các bảng V2 khác, cố định cột thật, kéo thả thứ tự trong khối (thứ tự theo lúc chọn).

## Thiết kế kỹ thuật

```mermaid
graph LR
  P["Người dùng chọn trong Cài đặt bảng"] --> H["useV2LeadInfo (tối đa 3)"]
  H --> S["views.leadInfoKeys"] --> API["PATCH table-preferences"]
  H --> G["V2TableGrid → V2TableRow"] --> L["V2TableRowLeadInfo"]
  SC["Vị trí cuộn ngang"] -->|data-lead-visible| L
```

**Lưu cấu hình**: thêm `leadInfoKeys?: string[]` cạnh `pinnedFilters`. `undefined` là theo mặc định của trang, `[]` là đã tắt. Cột `views` là jsonb nên **không cần migration**.

**API phải lên trước web.** `src/main.ts:64` bật `forbidNonWhitelisted`, gửi trường lạ là bị 400; mà `v2TablePreferences.sync.ts` bỏ qua lỗi, nên nếu web lên trước thì cấu hình bảng mất đồng bộ mà không ai biết.

**Vẽ khối**: không thêm cột mới, tránh phải sửa colgroup, header, hàng tổng, skeleton và `colSpan`. Ô cuối mỗi dòng đã `sticky right-0` và khung cuộn đã có `container-type:inline-size`, nên đặt trong ô đó một lớp `absolute right-0 w-[100cqw] pointer-events-none`; khối nằm ở đầu trái của lớp này và nhận chuột.
- Kiểu dáng lấy theo `V2TableRowHoverActions` (bo góc, viền, nền popup, bóng), nền đặc hơn để chữ không lẫn với cột bên dưới. Không blur từng dòng vì bảng có thể tới 200 dòng.
- Khối rộng tối đa khoảng 420px, chữ dài thì cắt "…" và có `title`. Nội dung là bản lặp nên đặt `aria-hidden`.
- Ô cuối đang `z-20`, ngang header và cao hơn hàng tổng (`z-10`). Hạ xuống `z-[5]` để khối và cả menu thao tác hiện có chui dưới header và hàng tổng.

**Khi nào hiện**: hook cuộn đo cột nổi nằm trái nhất đang hiển thị; cột đó khuất hẳn thì gắn `data-lead-visible` lên khung cuộn, CSS lo ẩn hiện. Không dùng React state nên cuộn không vẽ lại các dòng. Nếu mọi cột đã chọn đều đang ẩn thì hiện ngay khi bắt đầu cuộn.

**Cấu hình theo trang** (không có thì bảng không đổi):
`leadInfo?: { max: number; defaultKeys: string[]; items: { key: string; label: string; render: (row: T) => ReactNode }[] }`

## Task Breakdown

### Phase 0: Demo
- [x] **0.1.1 Trang demo HTML** · `e2e/.artifacts/plan-garage-cases-lead-info/index.html`
  - DoD: ảnh hiện tại cạnh mô phỏng bấm thử được (cuộn ngang, chọn tối đa 3), số liệu ví dụ; không lỗi JS ở 1440 và 390px, sáng và tối. Gửi link `http://100.75.67.115:5172/...` rồi **dừng chờ anh duyệt**.

### Phase 1: API
- [x] **1.1.1 Nhận và lưu `leadInfoKeys`** · `table-preference.types.ts`, `update-table-preference.dto.ts`, `table-preference-limits.ts` (`leadInfoMax: 10`), `table-preference-command.service.ts` (`pickViews`), kèm spec
  - DoD: lưu và đọc lại đúng, giữ được mảng rỗng, quá giới hạn trả 400, client cũ không gửi vẫn chạy.
  - Verify: `bunx jest src/v2/modules/table-preferences`

### Phase 2: Web
- [x] **2.1.1 Trạng thái chọn** · mới `leadinfo/V2StandardTable.leadinfo.hook.ts`; sửa `V2StandardTable.type.ts`, `V2StandardTable.toolbar.type.ts`, `v2ViewPresets.ts` (parse), `V2StandardTable.views.hook.ts`, `v2TablePreferenceStorages.ts` (`applyV2SystemView` phải giữ trường mới)
  - DoD: bỏ khóa lạ, chặn quá `max`, `undefined` khác `[]`.
- [x] **2.1.2 Theo dõi cuộn ngang** · mới `leadinfo/V2StandardTable.leadinfo.scroll.hook.ts`
  - DoD: bật tắt đúng ngưỡng; tính lại khi đổi chế độ xem, độ rộng cột hoặc kích thước cửa sổ.
- [x] **2.1.3 Vẽ khối nổi** · mới molecule `v2-table-row-lead-info/` (component, test, story, index); nối qua `desktop.hook.ts`, `desktop.tsx`, `grid.tsx`, `body.tsx`, `row.tsx`
  - DoD: AC-1, AC-4, AC-5. `row.tsx` và `desktop.hook.ts` đều đang 248 dòng (ngưỡng chặn 250) nên tách phần ô cuối dòng và phần nối cấu hình ra file riêng trước khi thêm.
- [x] **2.2.1 Mục chọn trong Cài đặt bảng** · mới `filterdrawer/V2TableFilterDrawer.leadinfo-section.tsx`; sửa `views-tab.tsx`, `V2TableFilterDrawer.type.ts`, `vi.table.ts`, `en.table.ts`
  - DoD: dùng `DrawerSection` + `Checkbox`, bộ đếm `n/3`, khóa khi đủ, nút về mặc định, i18n VI/EN.
- [x] **2.2.2 Bật cho hai tab garage** · mới `garageCaseLeadInfo.config.tsx` trong `core/cases-garage/components/garage-cases-table/`; sửa `index.ts`, `useGarageCasesListTab.ts`
  - DoD: 9 lựa chọn, mặc định 3, màu Số chứng từ theo trạng thái như cột gốc.
  - Verify Phase 2: `bunx vitest related <file> --run` và `bunx tsc --noEmit`

### Phase 3: QC
- [x] **3.1.1 E2E và trang lưu đồ** · mới `e2e/garage-cases-lead-info.e2e.mjs`, `.flows.mjs` (mẫu: `garage-cases-pinned-filters.*`)
  - DoD: đủ AC-1 đến AC-4 trên DB dev (chạy `SELECT current_database();` và báo tên trước), trả lại cấu hình của tài khoản test sau khi chạy. Xem từng ảnh trước khi gửi link.
- [x] **3.1.2 Tri thức** · `standardize-table/references/v2-table.md`, `modules/garage-cases/SKILL.md`, `modules/user-preferences` (api), rồi `/sync-agents`; cập nhật note AFFiNE tương ứng nếu có
- [ ] **3.1.3 Giao hàng** · `/erp-local-changes-audit` từng repo, sửa hết FAIL. Push `erp-api` trước, chờ CI và deploy xanh, rồi mới push `erp-web`.

## Rủi ro và rollback

- Khối che khoảng 300–420px bên trái vùng nhìn. Cuộn thêm một chút là thấy cột bị che; muốn gọn thì chọn ít thông tin hơn.
- Hạ `z-index` ô cuối ảnh hưởng mọi bảng V2: chạy lại toàn bộ test `v2-standard-table` và nhìn thêm một bảng khác (Thu chi garage).
- Rollback: revert web trước, API sau. Trường thừa trong jsonb không gây lỗi.

Consistency Check: đạt, trừ trang demo chưa có do plan mode, đã xử lý bằng cổng duyệt ở Task 0.1.1.

## ⏸️ Session Checkpoint
- Plane: Story KINDU-7137; task KINDU-7138 (0.1.1) đến KINDU-7147 (3.1.3).
- Anh chốt: khối rộng đều, đứng yên khi cuộn, không có viền chạy theo cột.
- Active Task: 3.1.3 giao hàng. API đã push (5eb8aa6f), chờ CI rồi push web.
- AC-3 mới đạt một phần: server lưu đúng và tải lại trang vẫn giữ, nhưng khung chính của app không tải cấu hình bảng từ server về (`loadV2ServerPreferences` chỉ gọi trong `AppProviders`, không dùng ở `src/App.tsx`). Lỗi có sẵn cho mọi bảng, chờ anh quyết.
