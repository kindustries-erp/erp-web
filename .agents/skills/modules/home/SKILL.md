---
name: home
description: Module tri thức Trang chủ ERP (/) và trang quy trình hai tầng (/workflow sơ đồ toàn công ty, /workflow?group= canvas quy trình phân hệ với câu "Tôi muốn…" làm nổi đường đi) trong erp-web V2 gồm bản đồ phân hệ kiểu MISA AMIS nâng tầm (HomeEcosystemChart), quy trình 5 giai đoạn hòa vào trang (HomeFlowStepper, HomeLaneList), tìm kiếm không dấu, bấm thẻ mở trang, menu chuột phải, drawer hướng dẫn 47 thẻ, tải PDF, thẻ khóa theo quyền, bản v2 cho admin, danh sách mobile cách chọn trang đích sau đăng nhập (resolveLandingPage), và trang quy trình theo phân hệ `/workflow?group=<phân hệ>` (SectionProcessPage, đợt 1 là Kế toán) kèm mục "Tôi muốn…" tìm được bằng Ctrl+K.
---

# Trang chủ ERP (`src/v2/modules/home`)

## 1. Vai trò

- PageKey `home`, URL mặc định `/` (giữ alias `/home` cũ tự chuẩn hóa về `/`). Đăng nhập và bấm nút Trang chủ đều về `/`.
- Desktop: giao diện **hòa vào trang (`page-native`)** bên trong `V2PageLayout`, hỗ trợ chuyển đổi 2 chế độ qua `useHomeViewMode` (`HomeViewMode.HUB` mặc định ↔ `HomeViewMode.CANVAS`, lưu `localStorage`):
  - **Bản đồ tổng quan (`HomePageDesktop`)**:
    - `HomeToolbar`: pill lọc luồng nghiệp vụ (`Tất cả phân hệ` + 5 luồng), ô tìm kiếm không dấu, nút **Sơ đồ Canvas**, nút tải PDF hướng dẫn.
    - `HomeEcosystemChart`: sơ đồ phân hệ + đường nối liên kết; bấm phân hệ để lọc quy trình từng bước bên dưới.
    - `HomeFlowStepper`: hiển thị 5 giai đoạn nối bước (`Danh mục & thiết lập` → `Yêu cầu & chứng từ` → `Xử lý` → `Kết quả` → `Theo dõi & báo cáo`) khi đang chọn phân hệ hoặc luồng.
    - `HomeLaneList`: danh sách các phân hệ xếp dọc khi tìm kiếm.
    - `HomeWorkflowCard`: bấm thẳng vào thẻ để mở trang, nút `?` và menu chuột phải mở `HomeGuideDrawer`.
  - **Sơ đồ Canvas (`HomePageDesktopCanvas`)**: dùng `WorkflowCanvas` với `WorkflowCanvasVariant.SEAMLESS` (bỏ viền hộp/nền đặc của khung và toolbar, nền ReactFlow trong suốt hòa trực tiếp vào bề mặt trang, `V2PageLayout` đặt `contentClassName="pb-0"`), giữ nguyên zoom/pan, vừa khung, toàn màn hình, chọn luồng làm nổi đường nối, chuột phải xem hướng dẫn, nút **Dạng bản đồ** quay lại Hub và **Tải PDF** xuất kèm ảnh sơ đồ (`exportCanvas`).
- Mobile: cùng các thẻ, xếp danh sách theo phân hệ, có ô tìm và nút hướng dẫn cạnh mỗi dòng.
- Không gọi API.

## 2. Cấu trúc

| File | Việc |
| :--- | :--- |
| `data/homeLayout.data.ts` | Phân hệ, vị trí cột giai đoạn, cặp bản đang dùng / bản v2 (`v2Id`) |
| `data/homeFlows.data.ts` | Luồng và cạnh liên kết nghiệp vụ, kèm căn cứ trong `erp-api` |
| `data/homeWorkflowView.ts` | Gom thẻ theo phân hệ/luồng và 5 giai đoạn, lọc tìm kiếm không dấu |
| `data/resolveHomeCards.ts` | Chọn trang đích và lý do khóa theo người xem |
| `hooks/useHomeCards.ts` | Thẻ kèm hành động bấm (`WorkflowCardActions`) |
| `guide/<phân hệ>.vi.data.ts`, `.en.data.ts` | Nội dung hướng dẫn theo id thẻ; gộp ở `homeGuide.data.ts` |
| `guide/buildHomeGuide.ts` | Ghép hướng dẫn với tên trang, bước trước, bước sau, luồng |
| `guide/homeGuideDocument.ts` | Đổi sang `GuideDocument` để xuất PDF |
| `hooks/useHomeGuide.ts`, `useHomeCardMenu.ts`, `useHomeExport.ts`, `useHomeViewMode.ts` | Drawer đang mở, menu chuột phải, xuất PDF hướng dẫn/Canvas, lưu chế độ xem `HomeViewMode` |
| `components/home-ecosystem-chart` | Sơ đồ phân hệ SVG + CSS hòa vào trang |
| `components/home-toolbar`, `home-flow-stepper`, `home-lane-list`, `home-workflow-card` | Thanh điều khiển, quy trình từng bước, danh sách phân hệ, thẻ nghiệp vụ |
| `components/home-guide-drawer` | Drawer hướng dẫn, dùng cho cả desktop và mobile |
| `pages/HomePage(.desktop/.desktop.canvas/.mobile).tsx` | Giao diện Desktop (Hub & Canvas `SEAMLESS`) và Mobile |
| `src/v2/app/composition/Home.tsx` | Ghép menu thật và người đăng nhập |

## 3. Quy tắc

- **Thêm, bỏ hoặc đổi tên mục trong `V2_SHELL_SECTIONS` thì phải sửa `HOME_LANES`.**
- Tên, icon, đường dẫn và quyền chỉ lấy từ menu, không khai báo lại ở module.
- Chức năng có hai bản thì một thẻ: mục v2 có `adminOnly` thì chỉ admin (`isAdminEmail`) tới `v2Id`, người khác tới `id`; mục v2 không có `adminOnly` thì mọi người tới `v2Id`.
- Chỉ vẽ mũi tên / liên kết khi quan hệ có thật trong `erp-api`.
- Hướng dẫn chỉ ghi điều đọc được từ màn hình thật; đủ VI và EN (`buildHomeGuide.spec.ts` kiểm tra).
- Thẻ khóa vẫn xem được hướng dẫn.
- Xuất PDF hướng dẫn dùng `jsPDF` vector (`guidePdfVector.ts` + font subset `DejaVuSans` tải lazy từ `/fonts/` trong `v2PdfFonts.ts`, không dựng DOM ẩn / không chụp 47 ảnh PNG); khi xuất kèm sơ đồ Canvas, `captureGraph` bật `skipFonts: true` và `pixelRatio: 1.5`.

## 4. Trang đích

- `resolveLandingPage` (`navigation/defaultPermittedPage.ts`) trả `home` khi có ít nhất một trang được phép, ngược lại trả `"dashboard"`.
- Người không có trang nào mở `/` cũng thấy 403 (`Home.tsx`).

## 5. Trang quy trình hai tầng (`/workflow`, `/workflow?group=<phân hệ>`)

- PageKey `workflow`. Không gọi API. Cả hai tầng dùng `WorkflowCanvas` của `@/v2/core/workflow` (`fit="width"`, `SEAMLESS`) trên desktop; mobile là danh sách.
- **Tầng 1, không có `group`** (`CompanyFlowPage`, mục menu "Quy trình" ở nhóm đầu mở thẳng `/workflow`): sơ đồ toàn công ty dạng ma trận. Cột là phòng ban công ty (Kinh doanh, Mua hàng, Kho, Sản xuất lắp ráp, Hành chính nhân sự). Hàng trên là "Công ty (tổng)" (hàng `company`), mỗi ô xếp chồng các phân hệ của phòng ban. Bên dưới là khung "Đơn vị con" (`units`, `headerPassThrough`) bao các hàng đơn vị thụt vào trong (`unit-lane/<id>`: Garage `garage`, Đào Trí `dao-tri`, Lê Văn Lương `le-van-luong`); thẻ của đơn vị nằm thẳng cột với phòng ban công ty khai ở `column`. Dưới cùng là dải "Kế toán trung tâm" (`hub`): thẻ sổ của từng đơn vị (mở quy trình con), "Kế toán công ty" (mở `?group=accounting`) và báo cáo hợp nhất. Trang của bộ phận kế toán đơn vị (không có `column`) gộp vào thẻ sổ. Phòng ban hoặc đơn vị không mở được trang nào thì không vẽ; Kế toán công ty luôn có mặt (khóa nếu thiếu quyền).
  - Cập nhật 2026-12-23 (KINDU-6070): Kế toán không còn là dải ngang dưới cùng mà là cột cuối (lane `hub`, vẽ trước các hàng, cao từ đầu tới hết khung đơn vị con). Mỗi hàng kéo dài qua cột này; ô giao chứa thẻ sổ của hàng (`CompanyRowDraft.ledger`: kế toán công ty ở hàng `company`, `unit/<đơn vị>` ở hàng đơn vị) và các thẻ xếp dưới nó (`books`: báo cáo hợp nhất ở hàng công ty, nhóm con của sổ ở hàng đơn vị). Hàng `company` luôn có vì mang thẻ kế toán công ty. Nhóm con khai ở `ORG_UNITS[].books` (`{ id, card, tab }`, tên `v2.home.company.org.books.<id>`, id thẻ `unit/<đơn vị>/<book>`), nối nét chấm từ thẻ sổ, bấm mở trang kèm tab (`onNavigate(pageId, tab)`). Mô tả "dải Kế toán" ở dòng trên và trong bảng file là bố cục cũ.
- **Mũi tên tầng 1** có ba loại. (1) Chứng từ, suy từ `HOME_EDGES` theo từng phạm vi hạch toán (công ty, từng đơn vị): hai trang cùng có mặt thì nối thẻ với thẻ, trang đích thuộc Kế toán thì nối vào thẻ sổ của phạm vi đó; đơn vị chưa có liên kết thật, hoặc bộ phận ghi `note: "noInvoice"`, nối về sổ bằng nét đứt. (2) Hợp nhất: sổ đơn vị → Kế toán công ty → báo cáo. (3) "Cùng phân hệ" (`dotted`, id `family/<đơn vị>/<bộ phận>`): nối phân hệ tổng khai ở `parent` với trang riêng của đơn vị, không phải chứng từ chuyển đi. Chứng từ của phòng ban công ty không chạy sang đơn vị con và ngược lại.
- **Tầng 2, có `group`** (`SectionProcessPage`): `accounting`, `garage`, `vinfast`, `lvl`. Desktop: cột Nguồn chứng từ (chỉ khi có nguồn) rồi các bước; ô chọn "Tôi muốn…" phía trên; khung các bước của câu đang chọn phía dưới; chuột phải vào thẻ để xem hướng dẫn. Phân hệ khai `departments` thì mỗi phòng ban là một hàng (thẻ đặt theo `department`), không thì một hàng "Các bước"; sau đó là hàng Thiết lập, Bản cũ. Cột Nguồn của Kế toán xếp phòng ban công ty trước, đơn vị con sau, chữ nhỏ trên thẻ ghi "Công ty" hoặc tên chi nhánh. Mobile giữ danh sách.
- **Chọn câu "Tôi muốn…"**: mỗi câu có trang đích trên sơ đồ là một `WorkflowCanvasFlow` (id = id câu, `nodes` = thẻ đích). Chọn câu thì thẻ đích, thẻ nguồn của mũi tên dẫn tới và các mũi tên đó sáng, phần còn lại mờ. Câu `missing` không có luồng nhưng vẫn chọn được để đọc cách làm tạm. Câu đang chọn ghi vào `?intent=` bằng `replaceState`; Ctrl+K mở trang kèm `intent` nên câu được chọn sẵn.
- Lối vào: bấm chữ tên nhóm trên sidebar hoặc top-nav (mũi tên bên cạnh mới mở/thu menu con), dòng "Quy trình" đầu nhóm trong danh mục mobile, ô phân hệ trên bản đồ Trang chủ, Ctrl+K, và nút "Sơ đồ toàn công ty" trên tầng 2. Phần shell: skill `v2-layout` mục 4.3a.

| File | Việc |
| :--- | :--- |
| `data/process/<phân hệ>.process.data.ts` | Bước, thẻ (`id` mục menu, `tab` tùy chọn), Thiết lập, Bản cũ |
| `data/process/sectionProcesses.data.ts` | Danh sách phân hệ có trang quy trình (`findSectionProcess`) |
| `data/process/buildSectionProcess.ts` | Dựng trang theo người xem: trang đích, tab, khóa quyền, câu hỏi |
| `intents/homeIntents.def.ts` | Mỗi câu: `id`, `groups`, `status` (`available` / `partial` / `missing`), `targets` |
| `intents/<phân hệ>.vi.data.ts`, `.en.data.ts` | Câu hỏi, từ khóa tìm, các bước, phần chưa làm được |
| `intents/listHomeIntents.ts` | Câu theo phân hệ người xem vào được, cấp cho Ctrl+K |
| `data/process/orgStructure.data.ts` | Cơ cấu tổ chức: `ORG_DEPARTMENTS` (phòng ban công ty, nhóm menu, thẻ), `ORG_UNITS` (đơn vị con: `branchNo`, `processGroup`, phòng ban và trang đại diện) |
| `data/process/companyFlow.ts`, `.lanes.ts`, `.edges.ts`, `.layout.ts` | Tầng 1: ô ma trận theo người xem, mũi tên, toạ độ (hàng `company`, khung `units`, dải `hub`). Id thẻ: `dept/<phòng ban>/<trang>`, `unit-lane/<đơn vị>/<bộ phận>`, `unit/<đơn vị>`, `sec-accounting`, `reports` |
| `data/process/companyGroups.ts` | Liên kết giữa các nhóm menu, dùng cho cột Nguồn của tầng 2 |
| `data/process/garage.process.data.ts`, `units.process.data.ts` | Quy trình con của Garage, VinFast, Lê Văn Lương |
| `data/process/sectionProcessCanvas.ts`, `.layout.ts`, `.flows.ts` | Tầng 2: thẻ (`<bước>/<trang[:tab]>`, `source/<nhóm>`, `setup/…`, `legacy/…`), toạ độ, mũi tên, luồng theo câu |
| `data/process/sectionProcessView.ts` | `toCardAction`, `toCanvasActions`: hành động bấm của thẻ |
| `components/home-process-stepper`, `home-intent-list` | Các bước và danh sách "Tôi muốn…" (mobile) |
| `components/home-intent-picker`, `home-intent-detail` | Ô chọn câu (tìm không dấu) và nội dung một câu; `HomeIntentList` dùng lại `HomeIntentDetail` |
| `hooks/useHomeCanvasT.ts` | Hàm dịch cho `WorkflowCanvas` (`workflow.*` → `v2.workflowCanvas.*`) |
| `pages/CompanyFlowPage(.hook/.desktop/.mobile).tsx` | Trang tầng 1 |
| `pages/SectionProcessPage(.hook/.desktop/.desktop.hook/.mobile).tsx`, `src/v2/app/composition/SectionProcess.tsx` | Trang tầng 2 và chỗ ghép menu, người đăng nhập, URL (`group`, `intent`) |

Quy tắc:

- **Thêm, bỏ hoặc đổi mục menu của `sec-accounting` thì sửa `accounting.process.data.ts`**: mỗi mục phải nằm ở một bước, Thiết lập hoặc Bản cũ (`accountingProcess.spec.ts` chặn nếu thiếu). Đổi key tab của trang đích cũng phải sửa ở đây.
- **Thêm chi nhánh hoặc đơn vị con mới**: thêm một mục vào `ORG_UNITS` (mã `branchNo`; mỗi bộ phận khai trang đại diện, `column` là phòng ban công ty nó thuộc về và `parent` là phân hệ tổng tương ứng; bộ phận kế toán của đơn vị bỏ trống `column`), một `SectionProcessDef` cùng `group` vào `SECTION_PROCESSES` (có `titleKey`, `departments`), và khóa locale `v2.home.company.org.units.<id>` (`name`, `branch`, `lane`, `books`) cùng `v2.home.process.<group>.steps.*`. Đơn vị không có nhóm menu riêng thì bỏ `sectionId` (mẫu: `lvl`). `orgStructure.spec.ts` và `unitProcesses.spec.ts` chặn khi thiếu.
- **Thêm phòng ban công ty hoặc nhóm menu vận hành mới**: xếp nhóm menu vào đúng một phòng ban trong `ORG_DEPARTMENTS` hoặc một đơn vị trong `ORG_UNITS`; nhóm ngoài dòng chảy thì thêm vào `ORG_OUTSIDE_SECTIONS`. Tên phòng ban ở `v2.home.company.org.departments.<id>`, dùng chung cho công ty và đơn vị con.
- Thêm, bỏ mục menu của `sec-garage` thì sửa `garage.process.data.ts` (`unitProcesses.spec.ts` chặn nếu thiếu).
- Garage và VinFast có `processGroup` trên menu, nên bấm tên nhóm trên menu hoặc ô phân hệ trên bản đồ Trang chủ sẽ mở trang quy trình của đơn vị thay vì lọc tại chỗ.
- **Thêm phân hệ mới**: tạo `data/process/<phân hệ>.process.data.ts`, thêm vào `SECTION_PROCESSES`, đặt `processGroup` cho section trong `v2ShellNavigation.config.ts`, thêm khóa locale `v2.home.process.<phân hệ>.steps.*` đủ VI và EN. Không sửa component.
- **Thêm câu "Tôi muốn…"**: thêm vào `homeIntents.def.ts` và cả hai file nội dung VI, EN. Câu `missing` không có `targets` và phải ghi cách làm tạm; câu `partial` ghi rõ phần chưa làm được. Nhãn nút, tên tab chép đúng chữ trên màn hình thật.
- Bước chưa có chức năng đặt `status: "missing"`, không gắn thẻ mở trang giả. Trên sơ đồ bước này là một thẻ khóa ghi "Chưa hỗ trợ".
- Không tự vẽ thêm mũi tên giữa các phân hệ: muốn có liên kết mới thì thêm cạnh vào `homeFlows.data.ts`, cả Trang chủ và hai tầng quy trình đều đọc từ đó.
- Sơ đồ tầng 1 và tầng 2 đặt `fitMinZoom: 0.6` và cột hẹp hơn Trang chủ để bảy cột hiện trọn trên màn hình 1366px. Thêm bước thì kiểm lại bằng ảnh chụp của `e2e:workflow`.
- Bố cục tầng 1 cần khe đủ rộng cho bộ định tuyến (`PAD_X` 20, `STACK_GAP` 40, `REGION_GAP` 56 trong `companyFlow.layout.ts`); thu hẹp thì mũi tên rơi về đường chéo dự phòng. Đổi bố cục thì soát lại bằng ảnh `00-so-do-cong-ty.png` và `00a-so-do-cong-ty-toi.png` của `e2e:workflow`.
- Hộp duyệt: thẻ `approvals` nằm ở bước Hạch toán; câu `approve-pending` là `available`, đích `approvals` (skill module `approvals-inbox`).
- Lõi `core/workflow`: `activeFlowId` và `onActiveFlowChange` cho host giữ luồng đang làm nổi; `WorkflowCanvasFlow.nodes` cho thẻ luôn sáng theo luồng; `WorkflowCanvasDefinition.fitMinZoom` hạ mức phóng nhỏ nhất. Không truyền thì hành vi như cũ. Thêm cho sơ đồ ma trận: `WorkflowCanvasEdge.dotted` (quan hệ cùng phân hệ, nét chấm, ưu tiên đi thẳng rồi mới ra cùng một phía chạy dọc khe cột), `WorkflowCanvasLane.headerPassThrough` (khung bao nhiều hàng con, tiêu đề không chặn mũi tên). Biến thể `SEAMLESS` không vẽ nền chấm, ô tiêu đề cột trong suốt (`toSeamlessTheme`), mép trái sơ đồ trùng mép trái nội dung trang (`canvasBounds({ flush })`, `useFitWidth(..., alignStart)`), nên dùng được ở cả giao diện sáng và tối.
- Mở trang kèm tab hoặc tham số dùng `openAppPath` (`src/core/config/appStore/openAppPath.ts`), vì `navigate` của app store không nhận tab.

### 5.x Sơ đồ công ty gọn, quy trình chi tiết theo phòng ban (KINDU-6087)

- Sơ đồ công ty (tầng 1) giữ **mỗi trang một thẻ**. Kế toán và Ban giám đốc là hai cột phòng ban thường trong `ORG_DEPARTMENTS` (`ORG_ACCOUNTING_COLUMN`, `ORG_MANAGEMENT_COLUMN`), không còn cột Kế toán đứng riêng hay ô giao. Thẻ sổ ("Kế toán công ty", "Hạch toán <đơn vị>") đứng đầu ô Kế toán của mỗi hàng. Mỗi ô xếp tối đa `COMPANY_MAX_STACK` (6) thẻ; vượt thì chia cột con, hiện không ô nào vượt.
- Muốn chi tiết thì **bấm tên cột hoặc tên hàng**: `WorkflowCanvas` nhận `headerActions` (khóa là id cột hoặc id lane, kiểu `WorkflowHeaderActions`), tên render bằng `WorkflowHeaderTitle` (liên kết thật, bấm kèm phím để trình duyệt xử lý `href`, tắt khi xuất file). `CompanyFlowPage.hook.ts` dựng từ `lane.headerId`, `lane.processGroup`, `lane.page`: cột phòng ban mở `/workflow?group=<id cột>`, hàng đơn vị mở `?group=garage|vinfast|lvl`, cột Ban giám đốc mở thẳng `/approvals`. Nhóm người xem không mở được trang nào thì tên là chữ thường. Bản điện thoại: tên nhóm là liên kết tới cùng đích.
- Quy trình chi tiết của phòng ban công ty: `departments.process.data.ts` (`sales`, `purchasing`, `inventory`, `production`, `hr`), `group` trùng id cột, không gắn `sectionId` nên tên nhóm trên thanh bên và Trang chủ giữ hành vi cũ. `departmentProcesses.spec.ts` chặn khi một trang trong nhóm menu của phòng ban chưa có thẻ, thẻ trỏ mục menu không có, tab không có trong `PAGE_TABS`, hoặc thiếu chuỗi VI/EN.
- Thẻ tách theo tab chỉ nằm ở tầng 2: quy trình Kế toán (Hóa đơn mua vào/bán ra, Sao kê ngân hàng/Sổ quỹ, Công nợ khách hàng/nhà cung cấp, ba báo cáo), Garage, VinFast. Danh mục tab ở `pageTabs.data.ts` (`PAGE_TABS`); thẻ tab mang tên tab, id thẻ `<bước>/<trang>:<tab>`. Câu "Tôi muốn…" trỏ cả trang (không nêu tab) thì sáng mọi thẻ tab của trang đó (`buildIntentFlows`).
- Ban giám đốc **không duyệt hạch toán** (anh chốt 2026-12-23). `ORG_APPROVAL_SOURCES` chỉ còn Mua hàng Garage (đề nghị mua hàng, dịch vụ) và Thu chi Garage (phiếu chi), vẽ nét chấm `approve/<thẻ>` tới hộp Chờ duyệt của đơn vị. Không thêm Nhật ký chung hay Đơn mua hàng vào đây. Quyền duyệt thật trong phần mềm không đổi.
- Tiêu đề cố định khi cuộn (đợt 4): mọi sơ đồ `fit="width"` có lớp `WorkflowFrozenHeaders` (lõi `core/workflow`, vị trí tính ở `frozenHeaders.ts`). Tên cột dính mép trên khi tiêu đề gốc cuộn khuất, tên hàng (lane có tiêu đề bên trái) dính mép trái, ô góc che phần giao; chưa cuộn thì không vẽ, tắt khi xuất file. Tên trên lớp này vẫn bấm được. Ô cố định lót `bg-background` vì bản hòa vào trang có nền tiêu đề trong suốt. Node gốc và lớp cố định dùng chung `WorkflowHeaderCells.tsx`.
- Trang chủ, chế độ "Sơ đồ Canvas" (`HomePage.desktop.canvas.tsx`) dùng lại `useCompanyFlowPage` + `CompanyFlowPageDesktop`, tức đúng sơ đồ công ty của trang Quy trình, chỉ thêm nút "Dạng bản đồ". Không còn Xem hướng dẫn, menu chuột phải, Tải PDF ở chế độ này (vẫn có ở Bản đồ phân hệ). `data/homeCanvas.ts` không còn trang nào dùng, giữ lại vì `homeCanvas.spec.ts` đang canh `homeLayout.data.ts`.
- Thẻ khóa (thiếu quyền, chưa hỗ trợ, `planned`) không bấm và không chọn được: không có liên kết hay nút, `aria-disabled`, `useWorkflowGraph` bỏ qua bấm.
- Mỗi đơn vị con có thẻ ở mọi cột phòng ban (`orgStructure.spec.ts` chặn khi thiếu). `OrgUnitDepartmentDef.scope`:
  - `own` (mặc định): trang riêng của đơn vị.
  - `branch`: trang chung của công ty mở kèm `?branch=<branchUnit>` (khóa nhóm, ví dụ `garage`), nhãn "Theo chi nhánh". Thẻ mang `query`; `cardHref` và `onNavigate(pageId, tab, query)` (App `openPageAtTab`) ghép vào URL. Hiện có: Nhân sự cho Garage, VinFast, Lê Văn Lương.
  - `planned`: chưa có bản theo đơn vị; thẻ khóa, lý do "Chưa tách theo đơn vị", không tính là trang mở được, không có mũi tên.
- Rule hai chiều (anh chốt 2026-12-23): nhập ở đơn vị con thì công ty tổng hợp lại, nhập ở công ty có chọn đơn vị thì đơn vị cũng thấy. Với phân hệ dùng một bảng chung có chi nhánh, làm bằng lọc `?branch=` như Nhân sự. Lộ trình các phân hệ còn lại:

| Phân hệ | Dữ liệu hiện tại | Việc cần để đạt rule hai chiều |
| :--- | :--- | :--- |
| Khách hàng, Nhà cung cấp | bảng chung | thêm lọc `?branch=` như Nhân sự, đổi `scope` sang `branch` |
| Hóa đơn, Thu chi kế toán, Nhật ký | bảng chung, có chi nhánh | thêm lọc `?branch=` |
| Đơn bán, Đơn mua, Kho, Sản xuất (công ty) | bảng chung, chưa lọc theo chi nhánh trên trang | thêm lọc `?branch=`, đổi các thẻ `planned` sang `branch` |
| Mua hàng, Kho, Phiếu dịch vụ Garage | bảng riêng của Garage | API tổng hợp ở trang công ty |
| Phụ tùng VinFast | bảng riêng | API tổng hợp ở trang công ty |


### 5.y Nhóm Đào Trí (KINDU-6105)

- Đơn vị `vinfast` trên sơ đồ công ty hiện tên "Đào Trí" (id `vinfast`, `?group=vinfast` và `data-id="unit-lane/vinfast/..."` giữ nguyên). Thêm thẻ `finance` ở cột Kế toán, `scope: "branch"`, mở `cashflow-management?branch=dao-tri`.
- Mục menu theo chi nhánh (`branch:<mã>:<pageKey>`) không có thẻ riêng trên trang chủ: `homeCanvas.spec.ts` bỏ qua các mục này.
- Nhóm GARAGE có thêm các mục `branch:garage:<pageKey>` (KINDU-6105 đợt 2: năm mục; KINDU-6134 thêm Công nợ `invoice-debts-finance`); `unitProcesses.spec.ts` và `useV2ShellNavSections.test.ts` bỏ qua id `branch:` khi kiểm thẻ và processGroup.
- Canvas quy trình phân hệ (KINDU-6105 đợt 3): `fitWhole: true` trên định nghĩa sơ đồ, "Vừa khung" không phóng quá 100% và thu theo chiều dọc tối đa tới 75% (`wholeFitZoom` trong `core/workflow/WorkflowCanvasFit.tsx`); hàng cao 92px thay vì 108. Không hạ hàng dưới 92: thử 84 thì bộ dẫn mũi tên hết khe, đường nối rối. Sơ đồ toàn công ty giữ vừa chiều ngang như cũ.
- Bố cục quy trình phân hệ (KINDU-6129): phân hệ có `departments` (Garage, Đào Trí, Lê Văn Lương) xếp cột là phòng ban (`dept/<id>`), hàng là bước (`step/<id>`), chứng từ đi từ trên xuống; hàng Nguồn (nếu có), Thiết lập, Bản cũ giữ nguyên. Cột phòng ban rộng `WORKFLOW_NODE_WIDTH + 64` để mũi tên có khe đi dọc (hẹp hơn thì bộ dẫn vẽ đường chéo). Phân hệ không chia phòng ban (Kế toán tổng) giữ cột là bước. Mô tả trang dùng `canvasDescByDepartment`, góc bảng `cornerByDepartment`.
- Vùng kéo canvas (`panExtent` / `usePanExtent` trong `core/workflow/WorkflowCanvasFit.tsx`): sơ đồ nhỏ hơn khung thì nới `translateExtent` tới mép khung, neo mép trái và mép trên. Nếu để extent đúng bằng sơ đồ, thư viện tự canh giữa khi kéo và sơ đồ giật.
- Mũi tên quy trình phân hệ chia phòng ban (KINDU-6133): `buildCellEdges` trong `sectionProcessCanvas.flows.ts` gom theo ô, mỗi cặp (phòng ban bước trước, phòng ban bước sau) một mũi tên từ thẻ cuối ô nguồn tới thẻ đầu ô đích; thẻ cùng trang với bước trước vẫn nối một-một. `covers` (id mũi tên → các thẻ nó đại diện) truyền cho `buildIntentFlows` để câu "Tôi muốn…" trỏ tới thẻ bất kỳ trong ô vẫn làm sáng mũi tên. Garage từ hơn 40 còn 9 mũi tên. Phân hệ không chia phòng ban vẫn dùng `buildProcessEdges` (nối từng thẻ).

### 5.z Lưu đồ kèm hướng dẫn có hình (Kế toán, KINDU-7282)

`/workflow?group=accounting` không còn vẽ sơ đồ thẻ. Phân hệ có trong `LOADERS` của `data/guides/guides.data.ts` thì `SectionProcessPage` mở `ProcessGuideContent`; phân hệ khác giữ sơ đồ cũ. Bỏ dòng `accounting` trong `LOADERS` là về sơ đồ cũ.

| Nơi | Việc |
| :--- | :--- |
| `src/v2/core/process-guide/` | Sơ đồ (làn là người làm, cột là giai đoạn), danh sách bước trên điện thoại, ảnh đánh số, khung hướng dẫn. Không biết tên module. `processGuideCheck.ts` bắt mũi tên xuyên ô, ô trùng chỗ, nhánh thiếu nhãn |
| `data/guides/<phân hệ>/*.data.ts`, `*.text.data.ts` | Bước, mũi tên, thẻ mở trang; lời VI và EN |
| `data/guides/<phân hệ>/guide.generated.json` | Tên nút thật, ảnh, bước lỗi thời. Kịch bản chụp ghi, **không sửa tay** |
| `public/guides/<phân hệ>/*.webp` | Ảnh. Ai có link cũng mở được nên chỉ dùng số liệu mẫu |
| `e2e/process-guide/` | API giả lập, kịch bản từng bước (`accounting.scenes.mjs`), `drift.mjs` |

- **Trang chỉ có tab và lưu đồ.** Ảnh, thao tác, kết quả, nút mở trang, ví dụ (`example`) và trường hợp hay gặp (`cases`) khai theo từng bước, chỉ hiện trong khung mở khi bấm bước. Không thêm ô "Tôi muốn…" vào trang này: hai cách chọn cạnh nhau làm người dùng rối.
- **Số liệu mẫu chỉ nằm trong khung Ví dụ** (`lead`, `example`). Tiêu đề, dòng phụ `brief`, thao tác, kết quả viết chung cho mọi chứng từ; spec chặn tên và số tiền mẫu lọt ra ngoài.
- Khung hướng dẫn: dải các bước bấm được ở đầu, từng thao tác bấm được, một cặp Trước / Sau đi lần lượt từng thao tác rồi sang bước kế. Tab lưu đồ dùng `V2TabBarVariant.HEADER` như trang Hoạt động garage, biểu tượng khai ở `icon` của lưu đồ.
- Bước đang mở nằm trên URL (`flow`, `step`), đóng khung thì bỏ `step`. Câu "Tôi muốn…" từ Ctrl+K mở thẳng bước; câu chưa có bước thì hiện cách làm tạm phía trên lưu đồ.
- Trong lời, tên nút viết `{tên}` và khai khóa i18n ở `labels`. Không gõ thẳng tên nút.
- Mỗi bước khai `watch.web` và `watch.api`: thư mục mà bước phụ thuộc.

**Tự theo dõi thay đổi**

1. Push lên `erp-master` đụng thư mục đang theo dõi, hoặc sáng thứ Hai: `.github/workflows/process-guide.yml` build web, đi lại từng bước và chụp lại. Màn hình không đổi thì giữ ảnh cũ (so bằng chữ ký `look`, không so điểm ảnh).
2. Có khác thì CI mở hoặc cập nhật PR nhánh `bot/process-guide`, kèm danh sách bước nên đọc lại. CI không tự merge và không chặn deploy. Repo phải bật "Allow GitHub Actions to create and approve pull requests"; chưa bật thì CI chỉ đẩy nhánh và in link mở PR.
3. Bước không đi lại được giữ ảnh cũ, lý do nằm trong `outdated`, trang hiện "Đang cập nhật" sau khi merge. Sửa lời và `accounting.scenes.mjs` rồi chạy `bun run e2e:process-guide-shots`.
4. API đổi: `erp-api/.github/workflows/process-guide-notice.yml` cảnh báo theo bảng `.github/process-guide-watch.json`.

**Thêm phân hệ mới**: tạo `data/guides/<phân hệ>/` theo mẫu `accounting/`, thêm vào `LOADERS`, viết API mẫu và kịch bản chụp, thêm `watch.web` vào `paths` của workflow, rồi chạy `node e2e/process-guide/drift.mjs --write-api`. Hiện `GROUP` trong kịch bản chụp và `drift.mjs` đang cố định là Kế toán, phải mở rộng khi có phân hệ thứ hai. Không sửa component.

## 6. Kiểm tra

- `bun run e2e:process-guide-shots` (chụp lại ảnh, tự build), `bun run e2e:process-guide-accounting` (đi thử trang)

- `bunx vitest run src/v2/modules/home src/v2/app/composition/Home.test.tsx`
- `VITEST_ALL=1 bunx vitest run src/shared/utils/pageUrl.test.ts`
- `bun run e2e:home`, `bun run e2e:workflow`: API giả lập trong trình duyệt, không cần `E2E_PASSWORD`.
- `VITEST_ALL=1 bunx vitest run src/core/components/layout`: điều hướng shell và Ctrl+K.

## Thẻ Công nợ trên quy trình Đào Trí và Garage (2026-12-24, KINDU-6174)
- `units.process.data.ts` (VinFast, bước `handover`) và `garage.process.data.ts` (bước `handover`) có hai thẻ Công nợ theo sổ cái: tab `receivable` và `payable`, phòng ban `finance`.
- Thẻ trỏ mục menu theo chi nhánh: `DAO_TRI_DEBTS_ID` = `branch:dao-tri:invoice-debts-finance`, `GARAGE_DEBTS_ID` = `branch:garage:invoice-debts-finance` (khai ở `pageTabs.data.ts`, tab `ledgerReceivable`, `ledgerPayable`). `unitProcesses.spec.ts` chặn khi mã chi nhánh lệch menu.
- `openPageAtTab` trong `App.tsx` hiểu id `branch:<mã>:<trang>`: mở trang gốc kèm `?branch=<mã>`. Trước đó bấm thẻ loại này bị đưa về trang chủ.

## Mục Garage legacy chỉ admin thấy (2026-12-24, KINDU-6198)
- Bốn mục `garage-cases-legacy`, `garage-cashflow-legacy`, `garage-opex-legacy`, `garage-debts-legacy` có `adminOnly: true` trong `v2ShellNavigation.config.ts` (như `cashflow-legacy`). Người thường không thấy trên menu; thẻ `legacy/…` của quy trình Garage hiện khóa theo quyền (`resolveHomeCards`); trang mặc định của người chỉ có quyền Garage là `cases-garage`.
- Route trong `App.tsx` bọc `adminOnly(legacyView(...), GARAGE_LEGACY_TEST_EMAILS)`: người thường gõ URL nhận `NotFound`; khi chạy dev, `ai-test-admin` và `ai-test-tao` vẫn mở được bằng URL để chạy E2E.
- Công nợ V2 có công tắc "Gộp đối tác liên kết" (KINDU-6200, `data-testid="invoice-debts-group-links"`, mặc định tắt): gửi `group_links=1`, dòng nhóm có nhãn `+n liên kết`, drawer hiện bảng thành viên (`PartnerDebtMembers`) và sổ chi tiết của cả nhóm; phần phân tích và hóa đơn không hiện ở dòng nhóm.

## Nhật ký chung chỉ còn bản mới (2026-12-25, KINDU-6360)
- Thẻ, mũi tên và hướng dẫn dùng khóa `journal-entries-finance`, không còn cặp `journal-entry` + `v2Id`. Nhóm bản cũ của quy trình Kế toán chỉ còn `cashflow-legacy`.
