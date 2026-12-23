# Trang quy trình theo phân hệ và mục "Tôi muốn…" (Đợt 1: Kế toán): Kế Hoạch Triển Khai (erp-web)

Người dùng mở ERP với câu hỏi "tôi muốn làm việc X thì vào đâu". Đợt này thêm một trang quy trình cho phân hệ Kế toán, mở bằng cách bấm tên nhóm trên menu, kèm danh sách "Tôi muốn…" tìm được bằng Ctrl+K.

Track: N/A (module V2 `home` có sẵn, không migrate V1)
Structure: /erp-ui-structure (Phần B, `src/v2/`)
Consistency Check: đạt (bảng AC → Task bên dưới, không có task mồ côi)
Hướng dẫn: `HUONG-DAN-QUY-TRINH-KE-TOAN.md` (Task 4.1.2)
Plane: Story KINDU-5999 `[home] 9.` (module `home`); Task KINDU-6000…6017 theo thứ tự Task Breakdown (1.1.1 = 6000 … 4.2.2 = 6017). Cycle 22/12–26/12 (Phase 1–2) và 29/12–02/01 (Phase 3–4).
RequestFeedback: false (OK 2026-12-23)
Slug bản chốt: `erp/erp-web/.agents/plans/section-process-accounting/implementation_plan.md`
Repo/branch: `erp-web` · `erp-master`. Không đổi DB, không đổi `erp-api`.

## Context

- Nhóm Kế toán có 11 mục menu ngang hàng, 3 cặp cũ/mới. Người dùng không biết thứ tự làm việc.
- Bấm tên nhóm trên menu hiện chỉ mở menu con (`V2TopNavBarNav.tsx#73`) hoặc thu gọn nhóm (`V2SidebarSection.tsx#39`).
- Trang chủ đã có 5 giai đoạn, thẻ bấm mở trang, hướng dẫn 47 thẻ, khóa theo quyền (`src/v2/modules/home`). Phần này dùng lại.
- Lỗi đang có: bấm Kế toán ở bản đồ Trang chủ lọc theo luồng "finance" (`HomePage.desktop.tsx#127`), nên thiếu Hệ thống tài khoản, Chi phí vận hành, Báo cáo tài chính và thừa Phụ tùng VinFast.
- Anh đã chốt: chỉ làm lối vào; bấm tên nhóm mở trang quy trình, mũi tên mở menu con; "Tôi muốn…" nằm trên trang quy trình và trong Ctrl+K.

## 🔎 Tiền lệ trên Plane

- `[home] 1` KINDU-5435 (thiết kế lại Trang chủ), `[home] 7` KINDU-5723 (Canvas), `[home] 8` KINDU-5750 (PDF): đều Done. Quyết định: tạo mới có liên kết (Story `[home] 9`).
- Không có work item nào về trang quy trình theo phân hệ hay mục "Tôi muốn…".

## 📝 Spec

**Mục tiêu**: người dùng bấm "KẾ TOÁN" là thấy quy trình 6 bước và biết bấm vào đâu; gõ việc muốn làm vào Ctrl+K là ra đúng trang.

**Phạm vi**
- Trang `/workflow?group=accounting`: 6 bước, khối Thiết lập, khối Bản cũ, khối "Tôi muốn…".
- Bấm tên nhóm trên sidebar, top-nav và danh mục mobile để mở trang này.
- Ctrl+K tìm được các câu "Tôi muốn…".
- Sửa lỗi lọc Kế toán ở bản đồ Trang chủ.
- Khung dữ liệu dùng lại được cho Garage, VinFast ở đợt sau (thêm file dữ liệu, không sửa component).

**Ngoài phạm vi (plan riêng, xem mục Việc để sau)**
- Số việc tồn trên thẻ, hộp duyệt chung, đề nghị thanh toán ngoài garage, bút toán tay/trích trước, bút toán đảo, khóa kỳ, tách sổ theo phân hệ.
- Trang quy trình của các nhóm khác.
- Gỡ mục menu cũ khỏi sidebar.

**Tiêu chí chấp nhận**

| AC | Nội dung | Task | Verification |
| :--- | :--- | :--- | :--- |
| `AC-1` | Bấm chữ "KẾ TOÁN" (sidebar, top-nav) mở `/workflow?group=accounting`; bấm mũi tên vẫn mở/thu menu con; nhóm chưa có quy trình giữ cách bấm cũ | 3.1.1, 3.1.2, 3.1.3 | vitest `V2SidebarSection`, `V2TopNavBar`, `useV2ShellNavSections` |
| `AC-2` | Trang hiện 6 bước đúng thứ tự; mỗi mục menu của `sec-accounting` xuất hiện đúng một lần (bước, Thiết lập hoặc Bản cũ) | 1.1.1, 1.1.2, 2.1.1, 2.2.1 | `accountingProcess.spec.ts` |
| `AC-3` | Bấm thẻ mở đúng trang và đúng tab (ví dụ Nhật ký chung mở tab "Chờ duyệt"); thẻ không có quyền thì khóa, vẫn xem được hướng dẫn | 1.2.2, 2.1.1, 2.2.2 | `buildSectionProcess.spec.ts`, E2E 4.1.1 |
| `AC-4` | Bước 6 "Khóa kỳ" và các câu "Tôi muốn…" chưa có chức năng hiện nhãn "Chưa hỗ trợ" kèm cách làm tạm, không có nút mở trang giả | 1.1.1, 1.2.1, 2.1.1, 2.1.2 | `HomeIntentList.spec.tsx` |
| `AC-5` | Khối "Tôi muốn…" có đủ 5 câu anh nêu và các câu kế toán; tìm không dấu; đủ VI và EN | 1.2.1, 1.2.3, 2.1.2 | `homeIntents.spec.ts` (đủ ngôn ngữ, đích có trong menu) |
| `AC-6` | Ctrl+K gõ "de nghi thanh toan" ra câu tương ứng; chọn thì mở trang quy trình và bung đúng câu đó | 3.2.1 | vitest `V2UniversalSearchModal.helper`, `useV2ShellSearchItems` |
| `AC-7` | Bấm Kế toán ở bản đồ Trang chủ mở trang quy trình thay vì lọc theo luồng | 2.2.3 | `HomePage.spec.tsx` |
| `AC-8` | Mobile: danh mục có dòng "Quy trình" đầu nhóm Kế toán; trang xếp dọc một cột | 2.2.1, 3.1.3 | `useV2MobileNav.test.ts`, E2E 4.1.1 |
| `AC-9` | File mới dưới 180 dòng, dùng V2 Atom, không `blue-*`, chuỗi qua `useV2Translation` | mọi task UI | `bash .agents/skills/code-quality-audit/...audit-react-v2.sh` ở 4.2.2 |

## 💡 Giải thích dễ hiểu

**Hiện tại**: kế toán mới vào thấy 11 mục, phải tự đoán "Sao kê & sổ quỹ" làm trước hay "Nhật ký chung" làm trước.

**Sau khi làm**: bấm chữ "KẾ TOÁN" là ra trang dưới đây.

```
KẾ TOÁN · Quy trình                                   [ Tìm việc muốn làm… ]

 TÔI MUỐN…
  ▸ Tạo đề nghị mua / thanh toán để sếp duyệt          [Có một phần]
  ▸ Duyệt các đề nghị đang chờ                         [Có một phần]
  ▸ Nhập kho, xuất kho                                 [Có]
  ▸ Trích trước doanh thu, chi phí                     [Chưa hỗ trợ]
  ▸ Sửa hoặc hủy một bút toán                          [Có]

 ① Chứng từ   →  ② Phân loại  →  ③ Cấn trừ   →  ④ Hạch toán  →  ⑤ Báo cáo  →  ⑥ Khóa kỳ
 [Hóa đơn]       [Hóa đơn]       [Công nợ]      [Nhật ký chung] [BCTC]        Chưa hỗ trợ
 [Sao kê & quỹ]  [Sao kê & quỹ]                 [Chi phí VH]    [B03]

 THIẾT LẬP: [Hệ thống tài khoản] [Quy tắc hạch toán] [Ngân hàng] [Quỹ]
 BẢN CŨ (chỉ xem): [Dòng tiền (legacy)] [Nhật ký chung cũ]
```

**Ví dụ**: chị Lan muốn mua văn phòng phẩm 2 triệu và cần sếp duyệt. Chị bấm Ctrl+K, gõ "de nghi thanh toan". Kết quả đầu là "Tạo đề nghị mua / thanh toán để sếp duyệt". Chị chọn, trang quy trình mở và bung câu này:
1. Hàng cho xưởng: mở "Mua hàng Garage", tab "Đề nghị mua", bấm "Tạo mới", thêm dòng loại Dịch vụ hoặc Hàng hóa, chọn người duyệt, bấm "Gửi duyệt".
2. Mua ngoài garage (văn phòng phẩm): nhãn "Có một phần", ghi rõ hiện chưa có đề nghị thanh toán riêng và cách làm tạm.

Nội dung từng bước chỉ ghi điều đọc được trên màn hình thật (rule của module `home`); Task 1.2.1 đối chiếu từng nhãn nút trước khi viết.

**Kết quả khảo sát 5 câu của anh** (căn cứ để gắn nhãn):

| Câu | Hiện có | Nhãn |
| :--- | :--- | :--- |
| Đề nghị mua / thanh toán | Garage: `/garage-procurement?tab=requests`, dòng `GOODS`/`SERVICE`, có duyệt. Ngoài garage: API `procurement-requests-erp` có, web V2 chưa có màn hình; chưa có chứng từ "đề nghị thanh toán" | Có một phần |
| Sếp duyệt ở đâu | Duyệt trong từng danh sách (lọc "Chờ duyệt"); chưa có hộp duyệt chung | Có một phần |
| Nhập, xuất kho | "Chứng từ kho Garage" (V2), "Chứng từ kho" (V1) | Có |
| Trích trước | Chưa có. Nút "Tạo bút toán" chỉ dựng bút toán từ chứng từ; API bút toán tay chỉ mở cho số dư đầu kỳ | Chưa hỗ trợ |
| Điều chỉnh, revert bút toán | Chờ duyệt: sửa dòng, Từ chối, Xóa. Đã ghi sổ: "Hủy bút toán". Chưa có bút toán đảo | Có |

## ⚠️ User Review Required

> - **Đổi thói quen bấm**: chữ tên nhóm không còn thu gọn nhóm (sidebar) hay mở menu con (top-nav); việc đó chuyển sang mũi tên. Chỉ áp cho nhóm có trang quy trình, đợt này là Kế toán.
> - **Thêm PageKey `workflow`** (URL `/workflow?group=accounting`): chạm `App.tsx` và `pageUrl.ts` của V1, sửa tại chỗ như lúc thêm `home`.
> - **Menu sidebar chưa gọn lại**: 11 mục vẫn còn. Gỡ mục cũ là việc đợt sau, cần anh duyệt riêng.
> - **Không có số việc tồn trên thẻ** ở đợt này, vì cần API mới.

## ❓ Open Questions

- [ ] `[CẦN LÀM RÕ]` Thứ tự làm các phần thiếu sau đợt này. Giả định nếu anh không trả lời: hộp duyệt chung → bút toán tay và trích trước → bút toán đảo → đề nghị thanh toán ngoài garage.
- [ ] Ba câu từ lần review (tách phân hệ phương án 1 hay 2, "xưởng" là chi nhánh hay đơn vị con, garage lấy phụ tùng VinFast ghi thế nào) không chặn đợt này.

## 🏛️ Thiết kế kỹ thuật

```mermaid
graph LR
  Menu["Bấm tên nhóm<br/>(sidebar / top-nav / mobile)"] --> Nav["navigate('workflow', group)"]
  CtrlK["Ctrl+K: câu 'Tôi muốn…'"] --> Nav
  HomeMap["Bản đồ Trang chủ: Kế toán"] --> Nav
  Nav --> Page["SectionProcessPage"]
  Data["accounting.process.data.ts<br/>+ intents VI/EN"] --> Build["buildSectionProcess<br/>(quyền, bản v2, khóa)"]
  MenuCfg["V2_SHELL_SECTIONS"] --> Build
  Build --> Page
  Page --> Card["HomeWorkflowCard → mở trang + tab"]
  Page --> Guide["HomeGuideDrawer (dùng lại)"]
```

**Nơi đặt code**: trong `src/v2/modules/home` (module không được import module khác; dữ liệu thẻ, hướng dẫn, khóa quyền đều ở đây). Component dùng chung của shell sửa ở `src/v2/shared`.

**Dữ liệu quy trình** (`data/process/`): mỗi phân hệ một file, khai báo bước, thẻ (id mục menu, tab tùy chọn), khối Thiết lập, khối Bản cũ. Tên, icon, đường dẫn, quyền vẫn lấy từ menu.

| Bước | Thẻ (id menu → tab) |
| :--- | :--- |
| 1 Chứng từ | `erp-invoices` (v2: `invoices-v2`), `cashflow-management` → `bank` |
| 2 Phân loại | cùng hai trang trên, mô tả khác (gán phân loại, chi nhánh, có/không HĐ) |
| 3 Cấn trừ | `invoice-debts` |
| 4 Hạch toán | `journal-entries-finance` → `pending`, `opex` |
| 5 Báo cáo | `financial-statements-finance`, `cashflow-management` → `b03` |
| 6 Khóa kỳ | không có thẻ, trạng thái `missing` |
| Thiết lập | `settings-accounts`, `posting-rules-finance`, `settings-bank`, `settings-cash-fund` |
| Bản cũ | `cashflow-legacy`, `journal-entry` |

Một trang có thể xuất hiện ở hai bước với tab khác nhau, nên spec AC-2 đếm theo mục menu, không theo thẻ. Key tab lấy từ config thật của trang (`JournalEntriesPage.tabs.ts`, `cashflowManagementList.config.ts`); Task 1.1.2 khóa bằng spec.

**Dữ liệu "Tôi muốn…"** (`intents/`): `{ id, groups[], status: available | partial | missing, targets[{pageId, tab?}], keywords[] }`, nội dung `question`, `steps[]`, `workaround?` tách file VI và EN như `guide/*.vi.data.ts`.

**Dùng lại**
- `resolveHomeCards`, `lockReason`, `flattenMenu` (`data/resolveHomeCards.ts`): tách phần chọn trang đích thành hàm dùng chung cho cả Trang chủ và trang quy trình.
- `HomeWorkflowCard`, `HomeGuideDrawer`, `useHomeGuide`, `useHomeCardMenu`.
- `V2PageLayout`, `V2OverviewSectionHeader`, `V2Badge`, `V2EmptyState`, `normalizeSearchText`.
- `flattenNavSectionsToSearchItems`, `mergeOpenTabsFirst` cho Ctrl+K.

**Lối vào trên menu**
- `V2ShellSectionDef` thêm `processGroup?: string`; `sec-accounting` đặt `"accounting"`.
- `V2NavSectionData` thêm `processGroup?`; `V2SidebarSection` và `V2TopNavBarNav` nhận `onLabelClick?`. Có `onLabelClick` thì nhãn và mũi tên là hai nút riêng (có `aria-label`), không có thì giữ nguyên hành vi.
- `V2AppLayout` nhận `onSectionOpen(sectionId)`; `V2ShellLayout` gọi `navigate("workflow", …, { group })`.
- Mobile: `useV2MobileNav` thêm dòng "Quy trình" đầu nhóm có `processGroup`.

**State**: không gọi API, không React Query. Tham số `group` và `intent` đọc từ URL; ô tìm là `useState`.

**Rollback**: chỉ là code web; revert commit là xong, không có dữ liệu.

**Bảo mật**: trang `workflow` mở cho mọi người đăng nhập có ít nhất một trang trong nhóm; thẻ khóa theo đúng quyền menu. Không lộ dữ liệu vì trang không gọi API.

## 📋 Task Breakdown 3 Cấp & DoD

Đường dẫn tính từ `erp/erp-web/`. Ngày: Cycle 22/12–26/12 (Phase 1–2), Cycle 29/12–02/01 (Phase 3–4).

### Phase 1 — Dữ liệu và hợp đồng

- [x] **Task 1.1.1: Kiểu và dữ liệu quy trình Kế toán**
  - **Phân hệ**: `Web` | **Ưu tiên**: `P0` | **Plane**: `[home] 1.1.1` | **Ngày**: 23/12 → 23/12
  - **Files**: `[NEW]` `src/v2/modules/home/data/process/sectionProcess.type.ts`, `[NEW]` `src/v2/modules/home/data/process/accounting.process.data.ts`
  - **DoD**: 6 bước, Thiết lập, Bản cũ theo bảng trên; bước 6 `missing`.
  - **Verification**: `bunx tsc --noEmit`
- [x] **Task 1.1.2: Spec đối chiếu với menu và tab thật**
  - **Plane**: `[home] 1.1.2` | **Ngày**: 23/12 → 23/12
  - **Files**: `[NEW]` `src/v2/modules/home/data/process/accountingProcess.spec.ts`
  - **DoD**: mọi id có trong `V2_SHELL_SECTIONS`; mỗi mục `sec-accounting` xuất hiện ít nhất một lần; tab khai báo có trong config trang.
  - **Verification**: `bunx vitest run src/v2/modules/home/data/process/accountingProcess.spec.ts`
- [x] **Task 1.2.1: Dữ liệu "Tôi muốn…" VI và EN**
  - **Plane**: `[home] 1.2.1` | **Ngày**: 24/12 → 24/12
  - **Files**: `[NEW]` `src/v2/modules/home/intents/homeIntent.type.ts`, `[NEW]` `src/v2/modules/home/intents/accounting.vi.data.ts` (+ `.en.data.ts`, `homeIntents.data.ts` gộp)
  - **DoD**: 5 câu của anh và các câu kế toán (nhập sao kê, lấy hóa đơn, ghép tiền với hóa đơn, duyệt bút toán, xem B01/B02/B03, nhập số dư đầu kỳ, thêm tài khoản, thêm quy tắc). Mỗi nhãn nút đã mở màn hình thật để đối chiếu.
  - **Verification**: `bunx tsc --noEmit`
- [x] **Task 1.2.2: Hàm dựng trang theo người xem**
  - **Plane**: `[home] 1.2.2` | **Ngày**: 24/12 → 24/12
  - **Files**: `[NEW]` `src/v2/modules/home/data/process/buildSectionProcess.ts` (+ `.spec.ts`), `[MODIFY]` `src/v2/modules/home/data/resolveHomeCards.ts`
  - **DoD**: tách `resolveCardTarget` dùng chung; trả bước, thẻ (đích, tab, khóa), câu hỏi theo nhóm; spec cho admin, người thường, người không quyền, đăng nhập hộ.
  - **Verification**: `bunx vitest run src/v2/modules/home/data`
- [x] **Task 1.2.3: Locale và spec đủ ngôn ngữ**
  - **Plane**: `[home] 1.2.3` | **Ngày**: 24/12 → 24/12
  - **Files**: `[MODIFY]` `src/v2/modules/home/home.locale.ts`, `[NEW]` `src/v2/modules/home/intents/homeIntents.spec.ts`
  - **DoD**: key `v2.home.process.*`, `v2.home.intents.*` đủ VI và EN; spec kiểm VI/EN cùng id, đích có trong menu, câu `missing` không có đích.
  - **Verification**: `bunx vitest run src/v2/modules/home/intents`

### Phase 2 — Trang quy trình

- [x] **Task 2.1.1: Component các bước**
  - **Plane**: `[home] 2.1.1` | **Ngày**: 25/12 → 25/12
  - **Files**: `[NEW]` `src/v2/modules/home/components/home-process-stepper/HomeProcessStepper.tsx` (+ `index.ts`, `.stories.tsx`, `.spec.tsx`)
  - **DoD**: số bước, tên, thẻ `HomeWorkflowCard`; bước `missing` hiện nhãn "Chưa hỗ trợ"; một cột trên mobile; dưới 180 dòng.
  - **Verification**: `bunx vitest run src/v2/modules/home/components/home-process-stepper`
- [x] **Task 2.1.2: Component "Tôi muốn…"**
  - **Plane**: `[home] 2.1.2` | **Ngày**: 25/12 → 25/12
  - **Files**: `[NEW]` `src/v2/modules/home/components/home-intent-list/HomeIntentList.tsx` (+ `index.ts`, `.stories.tsx`, `.spec.tsx`)
  - **DoD**: danh sách bung/thu, nhãn trạng thái, các bước, nút mở trang cho từng đích, khối cách làm tạm; lọc không dấu; `initialIntentId` tự bung và cuộn tới.
  - **Verification**: `bunx vitest run src/v2/modules/home/components/home-intent-list`
- [x] **Task 2.2.1: Trang và hook**
  - **Plane**: `[home] 2.2.1` | **Ngày**: 26/12 → 26/12
  - **Files**: `[NEW]` `src/v2/modules/home/pages/SectionProcessPage.tsx`, `[NEW]` `src/v2/modules/home/pages/SectionProcessPage.hook.ts` (+ `.spec.tsx`), `[MODIFY]` `src/v2/modules/home/index.ts`
  - **DoD**: `V2PageLayout`, ô tìm, "Tôi muốn…", các bước, Thiết lập, Bản cũ, `HomeGuideDrawer`; `group` lạ hiện `V2EmptyState` có nút về Trang chủ.
  - **Verification**: `bunx vitest run src/v2/modules/home/pages/SectionProcessPage.spec.tsx`
- [x] **Task 2.2.2: Đăng ký trang `workflow`**
  - **Plane**: `[home] 2.2.2` | **Ngày**: 26/12 → 26/12
  - **Files**: `[NEW]` `src/v2/app/composition/SectionProcess.tsx` (+ `.test.tsx`), `[MODIFY]` `src/App.tsx`, `src/shared/utils/pageUrl.ts` (và kiểu `PageKey`)
  - **DoD**: `/workflow?group=accounting` mở trang; bấm thẻ gọi `navigate(pageId, tab)`; người không có trang nào trong nhóm thấy `V2ForbiddenState`.
  - **Verification**: `VITEST_ALL=1 bunx vitest run src/shared/utils/pageUrl.test.ts src/v2/app/composition/SectionProcess.test.tsx`
- [x] **Task 2.2.3: Sửa bản đồ Trang chủ**
  - **Plane**: `[home] 2.2.3` | **Ngày**: 26/12 → 26/12
  - **Files**: `[MODIFY]` `src/v2/modules/home/pages/HomePage.desktop.tsx`, `src/v2/modules/home/pages/HomePage.type.ts` (+ `HomePage.spec.tsx`, `app/composition/Home.tsx`)
  - **DoD**: lane có trang quy trình thì gọi `onOpenProcess(group)`; lane khác giữ nguyên. `HomePage.desktop.tsx` đang 179 dòng: tách phần chọn lane sang hook để không vượt 180.
  - **Verification**: `bunx vitest run src/v2/modules/home/pages/HomePage.spec.tsx`

### Phase 3 — Lối vào

- [x] **Task 3.1.1: Sidebar: tách nhãn và mũi tên**
  - **Plane**: `[home] 3.1.1` | **Ngày**: 29/12 → 29/12
  - **Files**: `[MODIFY]` `src/v2/shared/components/molecules/v2-sidebar-section/V2SidebarSection.tsx` (+ `.type.ts`, `.test.tsx`), `src/v2/shared/components/organisms/v2-sidebar/V2Sidebar.tsx`
  - **DoD**: có `onLabelClick` thì nhãn mở trang, mũi tên thu/mở; không có thì hành vi cũ; test cả hai nhánh và bàn phím.
  - **Verification**: `bunx vitest run src/v2/shared/components/molecules/v2-sidebar-section`
- [x] **Task 3.1.2: Top-nav: tách nhãn và mũi tên**
  - **Plane**: `[home] 3.1.2` | **Ngày**: 29/12 → 29/12
  - **Files**: `[MODIFY]` `src/v2/shared/components/organisms/v2-top-nav-bar/V2TopNavBarNav.tsx` (+ `V2TopNavBar.tsx`, `.type.ts`, `.test.tsx`)
  - **DoD**: như 3.1.1 cho thanh trên; rê chuột khi đang mở menu vẫn chuyển nhóm.
  - **Verification**: `bunx vitest run src/v2/shared/components/organisms/v2-top-nav-bar`
- [x] **Task 3.1.3: Nối config menu tới layout**
  - **Plane**: `[home] 3.1.3` | **Ngày**: 30/12 → 30/12
  - **Files**: `[MODIFY]` `src/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config.ts`, `useV2ShellNavSections.ts`, `V2AppLayout.desktop.tsx`, `hooks/useV2MobileNav.ts`, `src/core/components/layout/V2ShellLayout.tsx` (+ test đi kèm, kiểu `V2NavSectionData`)
  - **DoD**: `sec-accounting.processGroup = "accounting"`; nhóm bị lọc hết mục thì không có lối vào; mobile có dòng "Quy trình".
  - **Verification**: `bunx vitest run src/v2/app/layouts/v2-app-layout`
- [x] **Task 3.2.1: Ctrl+K tìm "Tôi muốn…"**
  - **Plane**: `[home] 3.2.1` | **Ngày**: 31/12 → 31/12
  - **Files**: `[MODIFY]` `src/v2/shared/components/organisms/v2-universal-search-modal/V2UniversalSearchModal.type.ts`, `.helper.ts` (+ test), `src/core/components/layout/adapters/useV2ShellSearchItems.ts`
  - **DoD**: thêm section `intent` có tiêu đề nhóm riêng, xếp sau menu; chọn thì mở `/workflow?group=…&intent=<id>`; câu thuộc nhóm người dùng không có quyền thì ẩn.
  - **Verification**: `bunx vitest run src/v2/shared/components/organisms/v2-universal-search-modal`

### Phase 4 — QC

- [x] **Task 4.1.1: E2E**
  - **Plane**: `[home] 4.1.1` | **Ngày**: 31/12 → 31/12
  - **Files**: `[NEW]` `e2e/workflow-accounting.e2e.mjs`, `[MODIFY]` `package.json` (script `e2e:workflow`)
  - **DoD**: API giả lập trong trình duyệt như `e2e/home.e2e.mjs`; kịch bản: bấm tên nhóm → thấy 6 bước → bấm Nhật ký chung ra tab Chờ duyệt → Ctrl+K "de nghi thanh toan" → bung đúng câu → mobile. PASS.
  - **Verification**: `bun run e2e:workflow` và `bun run e2e:home`
- [x] **Task 4.1.2: Hướng dẫn có hình**
  - **Plane**: `[home] 4.1.2` | **Ngày**: 01/01 → 01/01
  - **Files**: `[NEW]` `HUONG-DAN-QUY-TRINH-KE-TOAN.md` theo `.agents/skills/erp-e2e-playwright/references/user-guide.md`
  - **DoD**: ảnh từng bước lấy từ E2E đã PASS, ví dụ xuyên suốt.
  - **Verification**: mở file, đủ ảnh và link.
- [x] **Task 4.2.1: Đồng bộ tri thức**
  - **Plane**: `[home] 4.2.1` | **Ngày**: 01/01 → 01/01
  - **Files**: `[MODIFY]` `.agents/skills/modules/home/SKILL.md`, `.agents/skills/modules/v2-layout/SKILL.md`, `.agents/skills/erp-e2e-playwright/SKILL.md`
  - **DoD**: ghi quy tắc "thêm mục menu Kế toán thì sửa `accounting.process.data.ts`", cách thêm phân hệ mới, cách thêm câu "Tôi muốn…"; chạy `/sync-agents`; tìm note AFFiNE tương ứng, có thì cập nhật, không có thì ghi rõ trong báo cáo.
  - **Verification**: `bash .agents/scripts/validate-agent-system.sh`
- [ ] **Task 4.2.2: Final Gate**
  - **Plane**: `[home] 4.2.2` | **Ngày**: 02/01 → 02/01
  - **DoD**: audit cấu trúc V2 PASS; commit trong `erp/erp-web` → `git pull --rebase github-industries erp-master` → push → CI xanh. Sync downstream chỉ khi anh yêu cầu.
  - **Verification**: script `audit-react-v2.sh` của skill `code-quality-audit`; CI GitHub xanh trên commit cuối.

## Việc để sau (mỗi việc một plan riêng)

1. Số việc tồn trên thẻ và mở sẵn bộ lọc (cần API đếm ở `erp-api`).
2. Hộp duyệt chung "Chờ tôi duyệt" (đề nghị mua, đơn mua, chứng từ kho, bút toán).
3. Bút toán tay, trích trước doanh thu và chi phí, bút toán đảo.
4. Đề nghị mua / thanh toán ngoài garage trên web V2.
5. Khóa kỳ, kết chuyển 911.
6. Tách sổ theo phân hệ; trang quy trình cho Garage, VinFast và các nhóm còn lại.

## ⏸️ Session Checkpoint
- **Active Task**: `4.2.2 Final Gate` (KINDU-6017)
- **Tiến độ chi tiết** (2026-12-23): Task 1.1.1 → 4.2.1 đã Done trên Plane. Kiểm tra lần cuối: `bun run type:check` PASS; vitest `src/v2/modules/home`, `src/v2/app`, các component shell đã sửa PASS; `VITEST_ALL=1` cho `src/core/components/layout` và `pageUrl.test.ts` PASS; `bun run e2e:workflow` 14/14, `bun run e2e:home` 10/10; eslint và prettier sạch trên file đã sửa trong `src/`.
- **Phát sinh so với plan**: danh sách "Tôi muốn…" hiện trước 6 câu, có nút "Xem tất cả" (để 6 bước nằm trong màn hình đầu). Thêm `openAppPath`, `useV2ShellNavigate`, `listHomeIntents`. File hướng dẫn do `e2e:workflow` ghi ra `e2e/.artifacts/workflow-accounting/` (gitignore).
- **Hành động tiếp theo khi Resume**: commit trong `erp/erp-web` → `git pull --rebase github-industries erp-master` → push → theo dõi CI; xong thì chuyển KINDU-6017 và Story KINDU-5999 sang Done.
