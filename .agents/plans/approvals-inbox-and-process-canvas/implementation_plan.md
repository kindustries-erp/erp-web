# Hộp "Chờ tôi duyệt" và trang quy trình dạng canvas hai tầng: Kế Hoạch Triển Khai (erp-api + erp-web)

Track: N/A (module V2 mới `approvals-inbox`; module V2 `home` có sẵn)
Structure: /erp-api-structure (Phần B, module v2 mỏng) và /erp-ui-structure (Phần B, `src/v2/`)
Consistency Check: đạt (bảng AC → Task bên dưới, không có task mồ côi)
Hướng dẫn: `HUONG-DAN-HOP-DUYET.md` và cập nhật `HUONG-DAN-QUY-TRINH-KE-TOAN.md` (Task 5.1.2)
Plane: Story A `[approvals-inbox] 1. Hộp "Chờ tôi duyệt"` (module mới `approvals-inbox`), Story B `[home] 10. Trang quy trình dạng canvas hai tầng` (module `home`). Tạo sau `OK`, trước khi sửa file.
RequestFeedback: true
Slug bản chốt: `erp/erp-web/.agents/plans/approvals-inbox-and-process-canvas/implementation_plan.md` (bản API trỏ về file này)
Repo/branch: `erp-api` rồi `erp-web`, cùng `erp-master`. Không đổi schema DB.

## Context

- Đợt trước (KINDU-5999) đã có trang `/workflow?group=accounting` dạng danh sách và thẻ. Anh muốn nhìn ra "dòng chảy": doanh nghiệp bước vào, có những phân hệ nào, muốn làm gì thì rẽ vào đâu, chạy từ trái sang phải.
- Câu "Sếp muốn duyệt thì vào đâu" hiện mang nhãn "Có một phần": sếp phải vào từng danh sách và lọc "Chờ duyệt". Chưa có nơi gom.
- Anh đã chốt: canvas **hai tầng** (toàn công ty → Kế toán); hộp duyệt gom **4 loại** (đề nghị mua Garage, đơn mua Garage, bút toán chờ duyệt, phiếu thu chi Garage); hộp **liệt kê và mở chứng từ** ở trang gốc để duyệt; tính chứng từ **chỉ định tôi + chứng từ không chỉ định mà tôi có quyền**.

## 🔎 Tiền lệ trên Plane

| Item | State | Giống / khác |
| :--- | :--- | :--- |
| `[approval-core-base-only]` KINDU-1726…1735 | Done | Lõi duyệt và `approval-management` (nhật ký, cài đặt, danh bạ người duyệt). Chưa có danh sách chờ duyệt xuyên chứng từ. Dùng lại, không sửa. |
| `[Notifications v2]` KINDU-716…739 | Done | `notifications-inbox` có `target_module`, `target_id`, `action`. Chỉ đề nghị mua Garage gửi thông báo. Hộp duyệt đọc trạng thái thật của chứng từ, không dựa vào thông báo. |
| `[home] 9` KINDU-5999 | Done | Trang quy trình dạng danh sách. Đợt này vẽ lại phần desktop, giữ dữ liệu và URL. |
| DNTT KINDU-535…557, cycle "Cashflow P4 - UI" | Backlog/Cancelled | Đề nghị thanh toán ngoài garage: ngoài phạm vi, khi làm sẽ thêm một nguồn vào hộp duyệt. |

Quyết định: tạo mới có liên kết (hai Story trên).

## 📝 Spec

**Mục tiêu**
1. Sếp mở một trang là thấy mọi chứng từ đang chờ mình duyệt, bấm một dòng là tới đúng chứng từ có nút Duyệt / Từ chối.
2. Người mới mở "Quy trình" là thấy sơ đồ chạy trái sang phải; chọn một việc muốn làm thì đường đi sáng lên.

**Phạm vi**
- API chỉ đọc `GET /api/v2/approvals-inbox` và `/count`, gom 4 nguồn.
- Trang `/approvals`, số đếm trên thanh trên và trên menu, link mở thẳng chứng từ cho đơn mua Garage và bút toán (hai loại này chưa có).
- `/workflow` (không tham số): sơ đồ toàn công ty. `/workflow?group=accounting`: canvas Kế toán. Mobile giữ dạng danh sách hiện có.

**Ngoài phạm vi**
- Duyệt / từ chối ngay trong hộp; duyệt hàng loạt.
- Thêm bước duyệt cho loại chứng từ chưa có (chứng từ kho, sao kê, cấn trừ, đề nghị mua và đơn mua ERP chưa có màn hình web).
- Đổi luật duyệt, quyền, công tắc duyệt của từng loại. Thêm nút Từ chối cho phiếu thu chi Garage.
- Canvas riêng cho Garage, VinFast và các nhóm khác (tầng 1 bấm vào là mở trang chính của nhóm).
- Gửi thông báo cho các loại chứng từ chưa gửi.

**Tiêu chí chấp nhận**

| AC | Nội dung | Task | Verification |
| :--- | :--- | :--- | :--- |
| `AC-1` | API trả danh sách gộp 4 nguồn, mỗi dòng có loại, id, số chứng từ, nội dung, số tiền, người gửi, chi nhánh, ngày gửi; sắp mới nhất trước, có phân trang và lọc theo loại | 1.1.1, 1.2.1, 1.2.2, 1.3.1 | jest `src/v2/modules/approvals-inbox` |
| `AC-2` | Chỉ hiện: chứng từ đang chờ duyệt, (người duyệt = tôi **hoặc** không chỉ định ai), không do tôi tạo (với loại cấm tự duyệt), thuộc chi nhánh đang chọn | 1.2.1, 1.2.2 | spec từng nguồn |
| `AC-3` | Nguồn nào tôi không có quyền duyệt thì không truy vấn và không lộ số đếm; không có quyền nào thì trả rỗng, không 403 | 1.3.1 | spec service + smoke |
| `AC-4` | `/count` trả tổng và số theo loại, khớp với danh sách | 1.3.1, 1.3.2 | spec + smoke |
| `AC-5` | Trang `/approvals`: bảng chuẩn V2, tab theo loại kèm số đếm, bấm dòng mở đúng chứng từ ở trang gốc; duyệt xong quay lại thì dòng biến mất | 2.1.1, 2.2.1, 2.3.1, 2.3.2 | vitest module, E2E 5.1.1 |
| `AC-6` | Số đếm hiện trên thanh trên và mục menu "Chờ duyệt"; người không có quyền duyệt loại nào thì không thấy mục này | 2.4.1 | vitest shell, E2E |
| `AC-7` | `/workflow` vẽ sơ đồ toàn công ty: nút "Doanh nghiệp" bên trái, các phân hệ ở giữa, Kế toán và Báo cáo bên phải; mũi tên giữa phân hệ chỉ vẽ khi `homeFlows.data.ts` có liên kết thật | 3.1.1, 3.1.2, 3.2.1 | `companyFlow.spec.ts` |
| `AC-8` | `/workflow?group=accounting` vẽ canvas: nguồn chứng từ → 6 bước → báo cáo; bấm nút trên thẻ mở đúng trang và tab; bước Khóa kỳ khóa với lý do "Chưa hỗ trợ" | 4.1.1, 4.1.2, 4.2.1 | `accountingCanvas.spec.ts`, E2E |
| `AC-9` | Chọn một câu "Tôi muốn…" (trên trang hoặc từ Ctrl+K) thì các thẻ đích và mũi tên dẫn tới sáng lên, phần còn lại mờ | 4.1.3, 4.2.2 | vitest `workflowFocus`, E2E |
| `AC-10` | Câu "Duyệt các đề nghị và bút toán đang chờ" đổi nhãn thành "Có", đích là `/approvals`; canvas có thẻ "Chờ duyệt" | 4.3.1 | `homeIntents.spec.ts` |
| `AC-11` | Mobile vẫn dùng danh sách hiện có; E2E cũ `e2e:workflow` chỉnh theo giao diện mới và PASS | 4.2.1, 5.1.1 | E2E |
| `AC-12` | File mới dưới 180 dòng (web), service dưới 500 dòng (api), V2 Atom, không `blue-*`, chuỗi đủ VI và EN | mọi task | audit ở 5.2.2 |

## 💡 Giải thích dễ hiểu

**Hộp duyệt.** Hiện tại anh Hùng (quản lý) muốn duyệt phải mở Mua hàng Garage, lọc Chờ duyệt, rồi mở Nhật ký chung, lọc tiếp. Sau khi làm, góc trên có biểu tượng kèm số `5`. Bấm vào ra trang:

```
CHỜ TÔI DUYỆT        [Tất cả 5] [Đề nghị mua 2] [Đơn mua 0] [Bút toán 2] [Phiếu thu chi 1]

 Loại          Số chứng từ   Nội dung                 Số tiền     Người gửi   Ngày gửi
 Đề nghị mua   PR-0012       Dầu máy 5W30, lọc dầu    3.200.000   Lan         22/12
 Bút toán      JE-0098       Hóa đơn 0001234          12.000.000  (hệ thống)  22/12
 Phiếu chi     PC-0045       Tiền điện tháng 12       4.500.000   Mai         21/12
```

Bấm dòng `PR-0012` thì trang Mua hàng Garage mở sẵn đề nghị đó, anh Hùng xem dòng hàng, tệp đính kèm rồi bấm Duyệt hoặc Từ chối như hiện nay. Quay lại hộp, còn 4.

Ba điều cần biết trước:
- **Đơn mua Garage** thường trống: công tắc duyệt của loại này đang tắt mặc định (gửi là tự duyệt). Muốn có thì bật ở cài đặt duyệt.
- **Phiếu thu chi Garage** chỉ có Duyệt, không có Từ chối, và hệ thống vẫn cho đi thẳng sang "Đã chi" không cần duyệt. Hộp liệt kê phiếu ở trạng thái Chờ; phiếu "Dự chi" không tính.
- **Bút toán** không ghi người duyệt cụ thể, nên ai có quyền duyệt bút toán cũng thấy cùng một danh sách.

**Canvas hai tầng.**

```
Tầng 1  /workflow
 [Doanh nghiệp] ─┬─▶ [Bán hàng] ───────┐
                 ├─▶ [Mua hàng] ─▶ [Kho]├─▶ [KẾ TOÁN] ─▶ [Báo cáo]
                 ├─▶ [Garage] ─────────┤      │
                 └─▶ [VinFast] ────────┘      └─ bấm vào ─▶ tầng 2

Tầng 2  /workflow?group=accounting          Tôi muốn: [Ghép tiền với hóa đơn ▾]
 NGUỒN          ① Chứng từ   ② Phân loại   ③ Cấn trừ   ④ Hạch toán    ⑤ Báo cáo   ⑥ Khóa kỳ
 [Garage]  ─▶   [Hóa đơn]═══▶[Hóa đơn] ──▶ [Công nợ] ─▶ [Nhật ký]  ─▶ [BCTC]   ─▶ (chưa hỗ trợ)
 [Bán hàng]─▶   [Sao kê]════▶[Sao kê]                    [Chi phí VH]  [B03]
                                                         [Chờ duyệt]
 THIẾT LẬP      [Hệ thống tài khoản] [Quy tắc hạch toán] [Ngân hàng] [Quỹ]
```

Chọn "Ghép tiền đã thu, đã chi với hóa đơn" thì hai thẻ Sao kê và Hóa đơn cùng mũi tên nối chúng sáng lên (đường `═`), phần khác mờ đi; các bước chữ của câu đó hiện ở khung bên dưới sơ đồ.

## ⚠️ User Review Required

> - **Trang `/workflow?group=accounting` trên desktop đổi hẳn sang canvas**; danh sách 14 câu "Tôi muốn…" chuyển thành ô chọn phía trên sơ đồ. Mobile giữ nguyên.
> - **Sửa lõi dùng chung `src/v2/core/workflow`**: thêm prop điều khiển luồng đang làm nổi từ bên ngoài. `WorkflowCanvas.tsx` đang 234 dòng (trên ngưỡng cảnh báo 180, dưới ngưỡng chặn 250); phần thêm đặt vào hook để không vượt 250. Trang chủ dạng Canvas dùng chung lõi này nên được kiểm lại bằng `e2e:home`.
> - **Thêm PageKey `approvals`** và mục menu "Chờ duyệt" cạnh Trang chủ: chạm `App.tsx`, `pageUrl.ts` của V1, sửa tại chỗ.
> - **Hộp duyệt không cần quyền riêng**: ai đăng nhập cũng gọi được API, nhưng chỉ nhận dữ liệu của loại mình có quyền duyệt. Không thêm resource RBAC mới, không migration.
> - **Phân trang gộp trong bộ nhớ**: mỗi nguồn lấy tối đa 200 dòng chờ duyệt mới nhất rồi trộn. Số đếm vẫn đúng tuyệt đối; nếu một loại tồn hơn 200 dòng thì danh sách ghi rõ "hiện 200 dòng mới nhất".

## ❓ Open Questions

- [ ] `[CẦN LÀM RÕ]` Phiếu thu chi Garage ở trạng thái "Dự chi" có tính là chờ duyệt không. Giả định: không, chỉ tính "Chờ".
- [ ] `[CẦN LÀM RÕ]` Có bật công tắc duyệt cho đơn mua Garage không. Giả định: giữ nguyên, hộp chỉ hiện khi có đơn chờ.
- [ ] Tầng 1 lấy những phân hệ nào: giả định lấy đủ các nhóm trong `V2_SHELL_SECTIONS` mà người xem có ít nhất một trang (trừ Cá nhân, Quản trị).

## 🏛️ Thiết kế kỹ thuật

```mermaid
graph LR
  subgraph erp-api
    PRG[procurement-requests-garage] --> SRC
    POG[procurement-orders-garage] --> SRC
    JE[posting-flow-finance / journal entries] --> SRC
    CF[cashflow-garage vouchers] --> SRC
    SRC["4 ApprovalInboxSource<br/>(lọc: chờ duyệt, người duyệt, không tự duyệt, chi nhánh)"] --> SVC["ApprovalsInboxService<br/>kiểm quyền từng nguồn, trộn, phân trang"]
    SVC --> API["GET /api/v2/approvals-inbox<br/>GET /api/v2/approvals-inbox/count"]
  end
  subgraph erp-web
    API --> PAGE["/approvals (bảng + tab)"]
    API --> BADGE["Số đếm: thanh trên, menu"]
    PAGE --> LINK["openAppPath → trang gốc ?open=id"]
    DATA["process + intents + homeFlows"] --> BUILD["buildCompanyCanvas / buildAccountingCanvas"]
    BUILD --> CANVAS["WorkflowCanvas (core/workflow)"]
    INTENT["Chọn 'Tôi muốn…' / Ctrl+K"] --> CANVAS
  end
```

### API (`erp-api`)

- Module mới `src/v2/modules/approvals-inbox`, dựng bằng `bun run plop api-thin-module` (chỉ đọc, không entity). Theo mẫu gom nhiều module đã có: `procurement-process-garage`, `inventory-movements-garage-vouchers`.
- Hợp đồng nguồn đặt ở lõi `src/v2/core/engines/approval/contracts/approval-inbox.contract.ts`: `ApprovalInboxSource { docType; permission; list(ctx, limit); count(ctx) }`, `ApprovalInboxItem { docType, id, docNo, summary, amount, requesterId, requesterName, branchId, submittedAt, approverId }`, `ctx = { userId, branchId }`.
- Mỗi nguồn là một provider nhỏ trong module, đọc qua service/repository mà module chứng từ đã export:

| Nguồn | Điều kiện chờ | Người duyệt | Cấm tự duyệt | Quyền cần |
| :--- | :--- | :--- | :--- | :--- |
| `GARAGE_PROCUREMENT_REQUEST` (`proc_requests_garage`) | `PENDING_APPROVAL` | `approver_id = tôi` hoặc null | có | `GARAGE_PROCUREMENT_REQUESTS` + `APPROVE` |
| `GARAGE_PROCUREMENT_ORDER` (`proc_orders_garage`) | `PENDING_APPROVAL` | như trên | có | `GARAGE_PROCUREMENT_ORDERS` + `APPROVE` |
| `JOURNAL_ENTRY` (`journal_entries_finance`) | `PENDING` | không có | không áp | `JOURNAL_ENTRIES` + `APPROVE` |
| `GARAGE_CASHFLOW_VOUCHER` (`cashflow_vouchers_garage`) | `PENDING` | không có | không áp | `GARAGE_CASHFLOW` + `UPDATE` (quyền duyệt hiện tại của loại này) |

- Luật lọc người duyệt và tự duyệt lấy đúng từ lõi (`approval-gate.helper.ts` `assertCanDecide`, `approval.engine.ts` `assertNotSelfApproval`): viết thành một hàm điều kiện dùng chung, có spec đối chiếu với hai hàm đó để hộp không lệch với nút Duyệt.
- Controller: `@UseGuards(JwtAuthGuard)`, người dùng từ `req.user.sub`, chi nhánh từ `@CurrentBranchId()`. Service dùng `RbacAccessService.hasAllPermissions` để bỏ nguồn không có quyền.
- Query: `page`, `pageSize` (mặc định 20, tối đa 100), `docType?`. Response theo DTO v2: `{ data, meta: { total, page, pageSize, truncatedTypes } }`. `/count`: `{ total, byType, types }` (`types` là các loại người dùng có quyền, web dùng để ẩn mục menu).
- Không migration. Trước khi viết truy vấn, chạy `SELECT current_database();` trên `DATABASE_URL_TEST` và xem `EXPLAIN` của 4 điều kiện lọc; nếu thiếu chỉ mục cho `(status, branch)` thì báo anh và tách thành việc riêng, không tự thêm.

### Web: hộp duyệt (`erp-web`)

- Module `src/v2/modules/approvals-inbox` (plop `v2-module`): `api/approvalsInboxApi.ts`, `hooks/useApprovalsInbox.ts`, `useApprovalsInboxCount.ts` (React Query, `refetchInterval` 60 giây, làm mới khi cửa sổ lấy lại focus), `pages/ApprovalsInboxPage.tsx`, `data/approvalTargets.ts`.
- Bảng theo skill `standardize-table` (V2): cột Loại, Số chứng từ, Nội dung, Số tiền, Người gửi, Chi nhánh, Ngày gửi; STT từ 1; phân trang phía server; tab theo loại dùng `V2TabBar variant="page"` kèm số đếm.
- `approvalTargets.ts` ánh xạ loại → trang gốc, theo mẫu `src/v2/app/router/notificationTargetRoutes.ts`; mở bằng `openAppPath` (`src/core/config/appStore/openAppPath.ts`):

| Loại | Đích | Hiện trạng link |
| :--- | :--- | :--- |
| Đề nghị mua Garage | `/garage-procurement?tab=requests&open=<id>` | đã có (`useProcurementDeepLink`); không truyền `action=APPROVE` để sếp xem trước |
| Đơn mua Garage | `/garage-procurement?tab=orders&open=<id>` | **thêm**: nối `useProcurementDeepLink` cho tab đơn mua |
| Bút toán | `/journal-entries-finance?tab=pending&open=<id>` | **thêm**: đọc `open` vào `detailId` |
| Phiếu thu chi Garage | `/cashflow-garage?open=<id>` | đã có |

- Lối vào: PageKey `approvals` (URL `/approvals`); mục menu "Chờ duyệt" trong nhóm đầu cạnh Trang chủ, ẩn khi `/count` trả `types` rỗng; nút có số đếm trên thanh trên cạnh chuông thông báo; Ctrl+K tự có vì lấy từ menu.

### Web: canvas hai tầng (`src/v2/modules/home`)

- Dùng lại `WorkflowCanvas` (`@/v2/core/workflow`, `fit="width"`, `variant=SEAMLESS`) như `HomePage.desktop.canvas.tsx`. Bố cục toạ độ tay theo công thức của `data/homeCanvas.ts` (cột cách 260, hàng cách 108).
- **Tầng 1** `data/process/companyFlow.ts` → `buildCompanyCanvas(sections, viewer)`: cột `Bắt đầu | Vận hành | Kế toán | Báo cáo`; mỗi nhóm menu là một thẻ `kind: "module"`. Mũi tên giữa hai nhóm suy ra từ `homeFlows.data.ts`: có ít nhất một cạnh nối thẻ của nhóm này sang thẻ của nhóm kia thì vẽ, không tự nghĩ thêm. Mũi tên từ "Doanh nghiệp" tới các nhóm vận hành là mũi tên dẫn nhập, vẽ nét đứt. Nút trên thẻ: Kế toán mở tầng 2; nhóm khác mở trang đầu tiên người xem có quyền; không có quyền thì khóa.
- **Tầng 2** `data/process/accountingCanvas.ts` → `buildAccountingCanvas(view, intents)`: nhận `SectionProcessView` sẵn có từ `buildSectionProcess`. Cột = Nguồn + 6 bước; hàng (lane) = Quy trình, Thiết lập, Bản cũ. Thẻ lấy từ `steps[].cards`, id thẻ là `<stepId>/<card.key>` vì một trang xuất hiện ở hai bước. `cardActions` dựng từ `toCardAction` (`data/process/sectionProcessView.ts`). Bước `missing` thành một thẻ khóa, `lockedReason` = "Chưa hỗ trợ".
- **"Tôi muốn…" làm nổi đường đi**: mỗi câu là một `WorkflowCanvasFlow`; cạnh nào nối tới thẻ đích của câu thì mang id câu trong `flows`. Thêm vào `WorkflowCanvasProps` hai prop tùy chọn `activeFlowId` và `onActiveFlowChange`; khi có thì `focus` trong `useWorkflowGraph` theo prop (dùng `workflowFocus.ts` sẵn có). Ô chọn phía trên sơ đồ dùng `V2Combobox` tìm không dấu; khung dưới sơ đồ hiện các bước, phần chưa làm được và nút mở trang của câu đang chọn (tách phần thân từ `HomeIntentList` thành `HomeIntentDetail` để dùng chung với mobile).
- **Trang**: `SectionProcessPage` chia theo nền tảng như `HomePage`: `.desktop.tsx` (canvas), `.mobile.tsx` (stepper + danh sách hiện có). `src/v2/app/composition/SectionProcess.tsx`: không có `group` thì dựng `CompanyFlowPage`.
- **Nối với hộp duyệt**: `accounting.process.data.ts` thêm thẻ `approvals` ở bước Hạch toán; `homeIntents.def.ts` đổi `approve-pending` thành `available`, đích `approvals`; cập nhật hai file nội dung VI/EN.
- **Lối vào tầng 1**: nút "Xem sơ đồ toàn công ty" trên tầng 2, và mục "Quy trình" trong breadcrumb. Bấm chữ KẾ TOÁN trên menu vẫn vào thẳng tầng 2.

**Rollback**: không có dữ liệu; revert commit từng repo. API mới không ai khác gọi nên revert web trước, API sau.

**Bảo mật**: API lọc theo quyền từng nguồn và theo người dùng ở phía server; web không tự lọc. Spec bắt buộc có ca "người không quyền không nhận được dòng nào và không thấy số đếm".

## 📋 Task Breakdown 3 Cấp & DoD

Đường dẫn API tính từ `erp/erp-api/`, web từ `erp/erp-web/`. Cycle 04/01–08/01 (Phase 1–2), Cycle 12/01–16/01 (Phase 3–5), dùng lại hai cycle đã có trên KINDU.

### Phase 1 — API hộp duyệt (Story A)

- [x] **Task 1.1.1: Hợp đồng nguồn và điều kiện lọc dùng chung**
  - **Phân hệ**: `API` | **Ưu tiên**: `P0` | **Plane**: `[approvals-inbox] 1.1.1` | **Ngày**: 04/01 → 04/01
  - **Files**: `[NEW]` `src/v2/core/engines/approval/contracts/approval-inbox.contract.ts`, `[NEW]` `src/v2/core/engines/approval/approval-inbox-filter.helper.ts` (+ `.spec.ts`)
  - **DoD**: kiểu `ApprovalInboxSource`, `ApprovalInboxItem`; hàm điều kiện "người duyệt = tôi hoặc null, không do tôi tạo"; spec đối chiếu với `assertCanDecide` và `assertNotSelfApproval`.
  - **Verification**: `bunx jest src/v2/core/engines/approval --forceExit`
- [x] **Task 1.2.1: Hai nguồn mua hàng Garage**
  - **Plane**: `[approvals-inbox] 1.2.1` | **Ngày**: 05/01 → 05/01
  - **Files**: `[NEW]` `src/v2/modules/approvals-inbox/sources/garage-procurement-request.source.ts`, `garage-procurement-order.source.ts` (+ spec)
  - **DoD**: `list` và `count` đúng AC-2; số đếm đề nghị mua khớp `awaitingMyApproval` của `/stats` khi chỉ tính chứng từ chỉ định tôi.
  - **Verification**: `bunx jest src/v2/modules/approvals-inbox/sources --forceExit`
- [x] **Task 1.2.2: Nguồn bút toán và phiếu thu chi Garage**
  - **Plane**: `[approvals-inbox] 1.2.2` | **Ngày**: 06/01 → 06/01
  - **Files**: `[NEW]` `sources/journal-entry.source.ts`, `sources/garage-cashflow-voucher.source.ts` (+ spec)
  - **DoD**: bút toán `PENDING`, phiếu `PENDING` (không tính `EXPECTED`); lọc chi nhánh theo cách của từng module gốc.
  - **Verification**: như 1.2.1
- [x] **Task 1.3.1: Service gộp, controller, DTO, đăng ký module**
  - **Plane**: `[approvals-inbox] 1.3.1` | **Ngày**: 07/01 → 07/01
  - **Files**: `[NEW]` `src/v2/modules/approvals-inbox/approvals-inbox.module.ts`, `services/approvals-inbox.service.ts`, `controllers/approvals-inbox.controller.ts`, `dto/*.ts` (+ spec), `[MODIFY]` `src/app.module.ts`
  - **DoD**: kiểm quyền từng nguồn, trộn theo ngày gửi, phân trang, `docType`, `truncatedTypes`; `/count`; AC-3, AC-4 có spec.
  - **Verification**: `bunx jest src/v2/modules/approvals-inbox --forceExit && bun run type:check`
- [x] **Task 1.3.2: Smoke trên DB test và Gate 0**
  - **Plane**: `[approvals-inbox] 1.3.2` | **Ngày**: 07/01 → 07/01
  - **Files**: `[NEW]` `test/smoke/approvals-inbox.smoke.ts` (+ script `test:smoke:approvals-inbox`)
  - **DoD**: báo tên DB (`current_database()`), dùng tài khoản `ai-test-*`; tạo một đề nghị mua tiền tố `E2E`, gửi duyệt, thấy trong hộp của người duyệt và không thấy ở người tạo, duyệt xong thì biến mất; `EXPLAIN` 4 truy vấn ghi vào báo cáo. Skill `erp-gate-0-precheck` PASS.
  - **Verification**: `bun run test:smoke:approvals-inbox`

### Phase 2 — Web hộp duyệt (Story A)

- [x] **Task 2.1.1: API client, hook, ánh xạ đích**
  - **Phân hệ**: `Web` | **Plane**: `[approvals-inbox] 2.1.1` | **Ngày**: 08/01 → 08/01
  - **Files**: `[NEW]` `src/v2/modules/approvals-inbox/api/approvalsInboxApi.ts`, `hooks/useApprovalsInbox.ts`, `hooks/useApprovalsInboxCount.ts`, `data/approvalTargets.ts`, `approvalsInbox.locale.ts` (+ spec)
  - **DoD**: kiểu khớp DTO của 1.3.1; mỗi loại có đích; loại lạ không làm vỡ trang.
  - **Verification**: `bunx vitest run src/v2/modules/approvals-inbox`
- [x] **Task 2.2.1: Trang `/approvals`**
  - **Plane**: `[approvals-inbox] 2.2.1` | **Ngày**: 08/01 → 08/01
  - **Files**: `[NEW]` `pages/ApprovalsInboxPage.tsx`, `ApprovalsInboxPage.hook.ts`, `components/approvals-inbox-table/*` (+ spec, stories), `src/v2/app/composition/ApprovalsInbox.tsx`, `[MODIFY]` `src/App.tsx`, `src/shared/utils/pageUrl.ts`, `src/shared/types/index.ts`
  - **DoD**: bảng, tab có số đếm, trạng thái trống ("Không có gì đang chờ bạn duyệt"), ghi chú khi một loại bị cắt ở 200 dòng; bấm dòng gọi `openAppPath`.
  - **Verification**: `bunx vitest run src/v2/modules/approvals-inbox src/v2/app/composition`
- [x] **Task 2.3.1: Link mở thẳng đơn mua Garage**
  - **Plane**: `[approvals-inbox] 2.3.1` | **Ngày**: 08/01 → 08/01
  - **Files**: `[MODIFY]` trang đơn mua trong `src/v2/modules/garage-procurement*` (hook trang), dùng lại `src/v2/core/procurement/hooks/useProcurementDeepLink.ts` (+ spec)
  - **DoD**: `?tab=orders&open=<id>` mở drawer đơn mua; tham số được xóa sau khi xử lý như bên đề nghị mua.
  - **Verification**: `bunx vitest run src/v2/core/procurement` và spec trang
- [x] **Task 2.3.2: Link mở thẳng bút toán**
  - **Plane**: `[approvals-inbox] 2.3.2` | **Ngày**: 08/01 → 08/01
  - **Files**: `[MODIFY]` hook trang trong `src/v2/modules/journal-entries-finance` (+ spec)
  - **DoD**: `?tab=pending&open=<id>` đặt `detailId`; id không tồn tại thì báo lỗi nhẹ, không vỡ trang.
  - **Verification**: `bunx vitest run src/v2/modules/journal-entries-finance`
- [x] **Task 2.4.1: Menu và số đếm trên shell**
  - **Plane**: `[approvals-inbox] 2.4.1` | **Ngày**: 08/01 → 08/01
  - **Files**: `[MODIFY]` `src/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config.ts`, `useV2ShellNavSections.ts`, `src/core/components/layout/V2ShellLayout.tsx` (+ hook `useV2ShellApprovals.ts`, test), locale nav
  - **DoD**: mục "Chờ duyệt" kèm số; nút số đếm cạnh chuông; ẩn khi `types` rỗng; `V2ShellLayout.tsx` (172 dòng) không vượt 180.
  - **Verification**: `bunx vitest run src/v2/app/layouts/v2-app-layout && VITEST_ALL=1 bunx vitest run src/core/components/layout`

### Phase 3 — Tầng 1: sơ đồ toàn công ty (Story B)

- [x] **Task 3.1.1: Dữ liệu và hàm dựng sơ đồ công ty**
  - **Phân hệ**: `Web` | **Plane**: `[home] 3.1.1` | **Ngày**: 12/01 → 12/01
  - **Files**: `[NEW]` `src/v2/modules/home/data/process/companyFlow.ts` (+ `companyFlow.spec.ts`), locale `v2.home.company.*`
  - **DoD**: cạnh giữa nhóm suy ra từ `HOME_FLOW_EDGES`; spec: mọi cạnh có căn cứ, nhóm không có trang nào thì không vẽ, Kế toán luôn ở cột riêng.
  - **Verification**: `bunx vitest run src/v2/modules/home/data/process`
- [x] **Task 3.1.2: Prop điều khiển luồng làm nổi trong lõi workflow**
  - **Plane**: `[home] 3.1.2` | **Ngày**: 12/01 → 12/01
  - **Files**: `[MODIFY]` `src/v2/core/workflow/WorkflowCanvas.type.ts`, `useWorkflowGraph.ts`, `WorkflowCanvas.tsx` (+ spec)
  - **DoD**: `activeFlowId`, `onActiveFlowChange` tùy chọn; không truyền thì hành vi cũ; `WorkflowCanvas.tsx` không quá 250 dòng.
  - **Verification**: `bunx vitest run src/v2/core/workflow src/v2/modules/home/pages/HomePage.spec.tsx`
- [x] **Task 3.2.1: Trang tầng 1**
  - **Plane**: `[home] 3.2.1` | **Ngày**: 13/01 → 13/01
  - **Files**: `[NEW]` `src/v2/modules/home/pages/CompanyFlowPage.tsx`, `.hook.ts`, `.mobile.tsx` (+ spec), `[MODIFY]` `src/v2/app/composition/SectionProcess.tsx`, `src/v2/modules/home/index.ts`
  - **DoD**: `/workflow` không tham số hiện sơ đồ; bấm Kế toán sang tầng 2; mobile là danh sách nhóm theo cùng thứ tự.
  - **Verification**: `bunx vitest run src/v2/modules/home src/v2/app/composition/SectionProcess.test.tsx`

### Phase 4 — Tầng 2: canvas Kế toán (Story B)

- [x] **Task 4.1.1: Hàm dựng canvas Kế toán**
  - **Plane**: `[home] 4.1.1` | **Ngày**: 13/01 → 13/01
  - **Files**: `[NEW]` `src/v2/modules/home/data/process/accountingCanvas.ts` (+ `accountingCanvas.spec.ts`)
  - **DoD**: cột Nguồn + 6 bước, lane Quy trình / Thiết lập / Bản cũ; id thẻ duy nhất; bước `missing` thành thẻ khóa; không thẻ nào chồng toạ độ.
  - **Verification**: `bunx vitest run src/v2/modules/home/data/process`
- [x] **Task 4.1.2: Hành động trên thẻ**
  - **Plane**: `[home] 4.1.2` | **Ngày**: 14/01 → 14/01
  - **Files**: `[MODIFY]` `src/v2/modules/home/data/process/sectionProcessView.ts` (+ spec)
  - **DoD**: `cardActions` cho canvas từ `toCardAction`; thẻ khóa có lý do; thẻ nguồn mở trang của nhóm nguồn.
  - **Verification**: như 4.1.1
- [x] **Task 4.1.3: "Tôi muốn…" thành luồng làm nổi**
  - **Plane**: `[home] 4.1.3` | **Ngày**: 14/01 → 14/01
  - **Files**: `[MODIFY]` `accountingCanvas.ts`, `[NEW]` `src/v2/modules/home/components/home-intent-detail/*` (tách từ `HomeIntentList`, + spec, stories), `components/home-intent-picker/*`
  - **DoD**: mỗi câu có đích là một flow; câu `missing` không có flow nhưng vẫn chọn được và hiện cách làm tạm; `HomeIntentList` dùng lại `HomeIntentDetail`, test cũ PASS.
  - **Verification**: `bunx vitest run src/v2/modules/home/components`
- [x] **Task 4.2.1: Trang tầng 2 theo nền tảng**
  - **Plane**: `[home] 4.2.1` | **Ngày**: 15/01 → 15/01
  - **Files**: `[NEW]` `src/v2/modules/home/pages/SectionProcessPage.desktop.tsx`, `SectionProcessPage.mobile.tsx`, `[MODIFY]` `SectionProcessPage.tsx`, `SectionProcessPage.hook.ts` (+ spec)
  - **DoD**: desktop là canvas + ô chọn + khung chi tiết + hướng dẫn (chuột phải như Trang chủ); mobile giữ giao diện cũ; nút "Xem sơ đồ toàn công ty".
  - **Verification**: `bunx vitest run src/v2/modules/home/pages`
- [x] **Task 4.2.2: Nối `intent` trên URL và Ctrl+K với canvas**
  - **Plane**: `[home] 4.2.2` | **Ngày**: 15/01 → 15/01
  - **Files**: `[MODIFY]` `SectionProcessPage.hook.ts` (+ spec)
  - **DoD**: `?intent=<id>` chọn sẵn câu và làm nổi đường đi; đổi câu thì URL đổi theo (`replaceState`), nút Back hoạt động đúng.
  - **Verification**: `bunx vitest run src/v2/modules/home/pages src/v2/app/composition/SectionProcess.test.tsx`
- [x] **Task 4.3.1: Đưa hộp duyệt vào quy trình**
  - **Plane**: `[home] 4.3.1` | **Ngày**: 15/01 → 15/01
  - **Files**: `[MODIFY]` `data/process/accounting.process.data.ts`, `intents/homeIntents.def.ts`, `intents/accounting.vi.data.ts`, `intents/accounting.en.data.ts`, `data/homeLayout.data.ts` (thẻ mới trên Trang chủ theo rule "đổi menu thì sửa `HOME_LANES`") (+ spec đi kèm)
  - **DoD**: thẻ "Chờ duyệt" ở bước Hạch toán; `approve-pending` là `available`; các spec dữ liệu của `home` PASS.
  - **Verification**: `bunx vitest run src/v2/modules/home`

### Phase 5 — QC

- [x] **Task 5.1.1: E2E**
  - **Plane**: `[approvals-inbox] 5.1.1` | **Ngày**: 16/01 → 16/01
  - **Files**: `[NEW]` `e2e/approvals-inbox.e2e.mjs` (+ script `e2e:approvals`), `[MODIFY]` `e2e/workflow-accounting.e2e.mjs`
  - **DoD**: (a) hộp duyệt trên API thật, DB test, tài khoản `ai-test-*`, dữ liệu tiền tố `E2E`: người tạo gửi duyệt → người duyệt thấy số đếm → bấm dòng → duyệt ở trang gốc → hộp giảm một; (b) canvas với API giả lập: tầng 1 → bấm Kế toán → tầng 2 → chọn câu → thẻ đích có trạng thái nổi → bấm nút trên thẻ ra đúng tab → mobile. `e2e:home` vẫn PASS.
  - **Verification**: `bun run e2e:approvals && bun run e2e:workflow && bun run e2e:home`
- [x] **Task 5.1.2: Hướng dẫn có hình**
  - **Plane**: `[approvals-inbox] 5.1.2` | **Ngày**: 16/01 → 16/01
  - **Files**: sinh từ E2E vào `e2e/.artifacts/` theo `references/user-guide.md`
  - **DoD**: `HUONG-DAN-HOP-DUYET.md` và bản mới của `HUONG-DAN-QUY-TRINH-KE-TOAN.md`; lệnh `diff` ảnh trong skill không báo lệch.
  - **Verification**: mở file, đủ ảnh
- [x] **Task 5.2.1: Đồng bộ tri thức**
  - **Plane**: `[approvals-inbox] 5.2.1` | **Ngày**: 16/01 → 16/01
  - **Files**: `[NEW]` `erp-api/.agents/skills/modules/approvals-inbox/SKILL.md`, `erp-web/.agents/skills/modules/approvals-inbox/SKILL.md`; `[MODIFY]` skill `approval-management` (api), `home`, `v2-layout`, `erp-e2e-playwright` (web)
  - **DoD**: ghi quy tắc "thêm loại chứng từ có duyệt thì thêm một `ApprovalInboxSource` và một dòng trong `approvalTargets.ts`"; `/sync-agents`; tìm note AFFiNE tương ứng, có thì cập nhật, không có thì ghi rõ.
  - **Verification**: `bash .agents/scripts/validate-agent-system.sh`
- [x] **Task 5.2.2: Final Gate**
  - **Plane**: `[approvals-inbox] 5.2.2` | **Ngày**: 16/01 → 16/01
  - **DoD**: audit `audit-react-v2.sh` không có dòng nào thuộc file của đợt này; `bun run type:check` hai repo. Commit và push `erp-api` trước, CI xanh, rồi `erp-web` (commit → `git pull --rebase github-industries erp-master` → push → CI xanh). Sync downstream chỉ khi anh yêu cầu.
  - **Verification**: CI GitHub xanh trên commit cuối của từng repo

## Việc để sau

1. Duyệt / từ chối ngay trong hộp và duyệt hàng loạt.
2. Thêm nguồn: đề nghị mua và đơn mua ERP (khi có màn hình web), đề nghị thanh toán ngoài garage (nối KINDU-535…557).
3. Gửi thông báo khi có chứng từ mới chờ duyệt cho đơn mua, bút toán, phiếu thu chi.
4. Quyền duyệt riêng và nút Từ chối cho phiếu thu chi Garage.
5. Canvas tầng 2 cho Garage, VinFast và các nhóm còn lại.

## ⏸️ Session Checkpoint
- **Plane**: Story A KINDU-6018 (Task 6020–6033), Story B KINDU-6019 (Task 6034–6042); module `approvals-inbox`; cycle 04/01–08/01 và 12/01–16/01.
- **Active Task**: `None` (xong 2026-12-23: erp-api `88725af2`, erp-web `e7d28cd5`, CI hai repo xanh; chưa sync downstream)
- **Tiến độ chi tiết**: Phase 1 đến 5.2.1 xong ngày 2026-12-23. Web: vitest `src/v2/modules/home src/v2/app/composition src/v2/core/workflow src/v2/modules/approvals-inbox` 333 test PASS; `check:ci` hai repo sạch; `e2e:workflow` 20/20, `e2e:approvals` 17/17, `e2e:home` 10/10 trên API local (DB `erp_demo`). API: jest module 34 test, smoke `test:smoke:approvals-inbox` 49/49. Hướng dẫn sinh ở `e2e/.artifacts/approvals-inbox/` và `e2e/.artifacts/workflow-accounting/` (thư mục không commit).
- **Khác với plan (Phase 2 đến 5)**:
  - Hàm dựng canvas tầng 2 tên `sectionProcessCanvas.ts` (dùng chung cho mọi phân hệ), không phải `accountingCanvas.ts`.
  - Lõi workflow thêm `WorkflowCanvasFlow.nodes` (thẻ luôn sáng theo luồng) và `WorkflowCanvasDefinition.fitMinZoom` ngoài hai prop đã nêu.
  - Trang `/approvals` ghép thẳng trong `App.tsx`; mục menu thêm cờ `inbox` để không thành trang mặc định sau đăng nhập.
  - Nút số đếm nằm cạnh chuông thông báo ở thanh dưới (chỗ `notificationNode` của shell), không phải thanh trên.
  - Đề nghị mua Garage gửi duyệt bắt buộc có người duyệt, nên nhánh "không chỉ định ai" chỉ xảy ra với bút toán và phiếu thu chi.
  - Link bút toán ghi `open` bằng replace nên nút Back không đóng drawer.
- **Khác với plan (đã làm ở Phase 1)**:
  - Response list theo chuẩn v2 của repo: `{ items, pagination, extraData: { truncatedTypes, sourceLimit } }`, không phải `{ data, meta }`.
  - Bốn nguồn dùng chung một lớp `SqlApprovalInboxSource` và khai báo trong `config/approvals-inbox.config.ts`, không tách bốn file nguồn.
  - Đề nghị mua và đơn mua Garage không lọc theo chi nhánh đang chọn (danh sách gốc cũng không lọc); bút toán và phiếu thu chi có lọc.
  - Phiếu thu chi Garage: `created_by` là chuỗi tên/email nên không có `requesterId`.
  - Smoke là `test/smoke/approvals-inbox.smoke.mjs` (repo dùng `.mjs`).
- **Hành động tiếp theo khi Resume**: Task 2.1.1 (API client, hook, ánh xạ đích ở erp-web)
