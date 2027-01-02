# Lưu đồ kèm hướng dẫn có hình cho trang quy trình Kế toán (erp-web)

- **Repo / nhánh**: `erp-web` · `erp-master`. Không đổi DB. `erp-api` chỉ thêm cảnh báo CI ở 4.2.2.
- **Track**: N/A (module V2 `home` có sẵn)
- **Structure**: `/erp-ui-structure` Phần B (`src/v2/`, core theo họ)
- **Demo**: `e2e/.artifacts/plan-process-guide-accounting/index.html`, làm ở Task 1.1.1. Plan mode không cho ghi file nên trang demo là **cổng duyệt thứ hai**: anh xem và `OK` thì em mới viết code.
- **Trang E2E**: `e2e/.artifacts/process-guide-accounting/index.html`
- **Plane**: Story KINDU-7282; task KINDU-7283 (1.1.1) … KINDU-7298 (4.1.3), 2.1.2 tách a-d = 7285…7288. Module `process-guide-accounting`.
- **Consistency Check**: đạt, trừ trang demo nói trên.

## Context

`/workflow?group=accounting` đang nối mọi thẻ của bước trước với mọi thẻ của bước sau. Riêng cột Hạch toán → Báo cáo đã có hơn chục mũi tên chéo, đè lên chữ, hình thu còn 62%. Trang chỉ cho biết "có những màn hình nào", không chỉ cách làm. Nguyên nhân nằm ở `buildProcessEdges` (`sectionProcessCanvas.flows.ts`): mũi tên được sinh tự động, không phải người vẽ.

Anh muốn thay bằng lưu đồ kèm hướng dẫn có hình, thử ở Kế toán trước, sau này nhân ra các phân hệ khác.

**Anh đã chốt**
1. Thay luôn cho mọi người ở Kế toán. Garage, Đào Trí, Mua hàng... giữ sơ đồ cũ.
2. Đủ 4 lưu đồ: Bán ra và thu tiền, Mua vào và chi tiền, Sao kê và sổ quỹ, Hạch toán và báo cáo.
3. Ảnh chụp giao diện thật với dữ liệu mẫu giả lập, không ghi DB.

## Tiền lệ trên Plane

`[home] 9` KINDU-5999 (trang quy trình Kế toán, Done) và `[home] 2` KINDU-6133 (gom mũi tên cho phân hệ chia phòng ban, Done). Chưa có việc nào đưa hướng dẫn có hình vào trong ERP. Quyết định: tạo mới, liên kết KINDU-5999.

## Giải thích dễ hiểu

**Trang mới, từ trên xuống**
1. Ô "Tôi muốn…" như hiện nay. Chọn một việc thì mở đúng lưu đồ và đúng bước.
2. Bốn tab, mỗi tab một lưu đồ.
3. Sơ đồ: hàng là người làm, cột là giai đoạn, mỗi lưu đồ tối đa 8 cột. Mũi tên khai báo từng cái, chỉ đi ngang hoặc dọc, không đè lên ô.
4. Thẻ từng bước: ảnh cắt sát có số, thao tác đánh số khớp ảnh, kết quả, nút **Mở trang**. Bấm ảnh để xem cả màn hình, có nút Trước / Sau.
5. Ví dụ bằng số và các trường hợp hay gặp.
6. Thiết lập và trang khác: Hệ thống tài khoản, Quy tắc hạch toán, Tài sản, Chi phí vận hành, Chờ duyệt, bản cũ.

Trên điện thoại bỏ sơ đồ, hiện thẻ từng bước theo thứ tự.

**Ví dụ đi suốt trang**: bán cho "Công ty ABC (mẫu)" 11.000.000đ gồm VAT. Khách chuyển 8.000.000đ. Ghép tiền với hóa đơn thì công nợ còn 3.000.000đ. Bút toán: Nợ 131 11.000.000, Có 511 10.000.000, Có 3331 1.000.000. Báo cáo B02 có doanh thu 10.000.000đ.

**Khung nội dung** (nhãn nút và thứ tự được đối chiếu trên màn hình thật lúc chụp, chỗ nào khác thì sửa theo màn hình)

| Lưu đồ | Các bước chính | Rẽ nhánh |
|---|---|---|
| Bán ra và thu tiền | Lấy hóa đơn bán ra → gán phân loại → ghép tiền khách trả → xem công nợ khách hàng | Khách trả đủ chưa? |
| Mua vào và chi tiền | Lấy hóa đơn mua vào → gán phân loại → ghép tiền đã chi → xem công nợ nhà cung cấp | Có hóa đơn chưa? |
| Sao kê và sổ quỹ | Nhập sao kê → ghi phiếu thu chi tiền mặt → phân loại → đối soát | Ngân hàng hay tiền mặt? |
| Hạch toán và báo cáo | Tạo bút toán → kiểm tra Nợ, Có → duyệt → xem cân đối phát sinh, B02, B01, B03 | Bút toán đúng chưa? |

Khóa kỳ, số dư đầu kỳ và trích trước chưa có trong phần mềm: ghi ở "Trường hợp hay gặp" kèm cách làm tạm đang có, không vẽ thành bước.

## Spec

| AC | Nội dung | Task | Kiểm bằng |
|---|---|---|---|
| AC-1 | Kế toán hiện 4 lưu đồ; không mũi tên nào xuyên qua ô | 2.1.1, 3.1.1, 3.2.1 | spec hình học chạy trên dữ liệu thật của 4 lưu đồ |
| AC-2 | Mỗi bước do người làm có ảnh, số trên ảnh khớp số thao tác | 2.2.1, 2.2.2, 3.1.2 | spec nội dung, xem từng ảnh |
| AC-3 | Nút Mở trang mở đúng trang và tab; thiếu quyền thì khóa, kèm lý do, vẫn đọc được hướng dẫn | 3.2.1 | spec trang, E2E |
| AC-4 | `?intent=` và Ctrl+K cũ vẫn chạy, mở đúng lưu đồ và bước; link chia sẻ được | 3.2.2 | spec, E2E |
| AC-5 | Phân hệ khác và sơ đồ toàn công ty không đổi | 3.2.1, 4.1.1 | spec hiện có, `e2e:workflow` |
| AC-6 | Dùng được ở 1366px, 390px, nền sáng và tối; đủ VI và EN | 3.1.x, 4.1.1 | E2E, nhìn ảnh |
| AC-7 | Ảnh không có dữ liệu thật; tổng dung lượng tối đa 4 MB, chỉ tải khi mở trang | 2.2.2 | script kiểm dung lượng, nhìn từng ảnh gốc |

**Ngoài phạm vi**: các phân hệ khác, sơ đồ toàn công ty, trang soạn lưu đồ trong ERP, chức năng khóa kỳ.

## Điểm cần anh biết

- **Hóa đơn có hai màn hình.** Người dùng thường thấy `/erp-invoices`, chỉ admin thấy `/invoices-finance`. Ảnh chụp theo màn hình của người dùng thường. Khi anh mở bản mới cho mọi người thì chạy lại script chụp.
- **Ảnh là file tĩnh trong bản web**, ai có link đều mở được mà không cần đăng nhập. Vì vậy chỉ dùng dữ liệu mẫu.
- **Bản tiếng Anh** dịch chữ, ảnh vẫn là giao diện tiếng Việt.
- **Giao diện đổi thì ảnh cũ đi.** Chụp lại bằng một lệnh; kịch bản báo lỗi khi không tìm thấy nút đã ghi trong hướng dẫn.

## Thiết kế kỹ thuật

```mermaid
graph TD
  P[SectionProcessPage] -->|group có lưu đồ| G[ProcessGuidePage]
  P -->|chưa có| C[Sơ đồ cũ, giữ nguyên]
  G --> K[core/process-guide: sơ đồ, thẻ bước, khung ảnh lớn]
  D[data/guides/accounting: cấu trúc + lời VI, EN] --> G
  S[e2e:process-guide-shots] --> M[public/guides/accounting/*.webp + shots.json]
  M --> G
```

- **Vẽ bằng React trong ERP**, không nhúng file HTML: theo được nền sáng/tối, ngôn ngữ, quyền và nút Mở trang.
- **Core mới `src/v2/core/process-guide/`**, không chứa tên module. Chuyển cách tính toạ độ của `.agents/skills/process-flowchart/scripts/build-flowchart.mjs` (làn, cột, `via`, phát hiện mũi tên xuyên ô) thành hàm thuần có test. Không dùng `WorkflowCanvas`.
- **Dữ liệu một lưu đồ**: `lanes`, `phases`, `nodes` (`kind`, `col`, `lane`, `card` trỏ thẻ quy trình), `edges`. Lời để riêng VI và EN. Thêm phân hệ mới chỉ cần thêm dữ liệu và kịch bản chụp, không sửa component.
- **Quyền và đích mở trang** lấy từ `buildSectionProcess` và `toCardAction` đang có. `ACCOUNTING_PROCESS` giữ nguyên.
- **URL**: thêm `flow` và `step`, ghi bằng `replaceState` như `writeIntent` trong `SectionProcess.tsx`. Mỗi câu "Tôi muốn…" trỏ tới một bước; câu chưa có bước thì hiện `HomeIntentDetail` như nay.
- **Ảnh**: dùng `captureStep`, `newSharpPage`; API giả lập theo cách của `workflow-accounting.e2e.mjs`, DTO lấy từ fixture có sẵn. Chuyển webp bằng `ffmpeg`. Service worker không tải trước webp nên app không nặng thêm.
- **Dùng lại**: `V2Modal`, `V2PageLayout`, `V2Button`, `V2Text`, `V2Badge`, `HomeIntentPicker`.
- **Rollback**: bỏ đăng ký `accounting` trong danh sách lưu đồ là về sơ đồ cũ.

## Task Breakdown

### Phase 1. Demo và cổng duyệt
- [x] **1.1.1 Trang demo HTML**: ảnh hiện tại cạnh bản mô phỏng trang mới, có 1 lưu đồ bấm thử được và khung của 3 lưu đồ còn lại.
  - Files: `[NEW]` `e2e/.artifacts/plan-process-guide-accounting/index.html` (ngoài git)
  - DoD: soát 1440px và 390px, nền sáng và tối; gửi link Tailscale. **Dừng chờ anh `OK`.**

### Phase 2. Dữ liệu và ảnh
- [x] **2.1.1 Kiểu dữ liệu và hàm tính sơ đồ**
  - Files: `[NEW]` `src/v2/core/process-guide/processGuide.type.ts`, `processGuideLayout.ts` + spec
  - DoD: spec bắt được mũi tên xuyên ô, hai ô trùng vị trí, nhánh rẽ thiếu nhãn
  - Verification: `bunx vitest run src/v2/core/process-guide/processGuideLayout.spec.ts`
- [/] **2.1.2 Nội dung 4 lưu đồ, VI và EN** (mỗi lưu đồ một task con trên Plane: a, b, c, d)
  - Files: `[NEW]` `src/v2/modules/home/data/guides/accounting/<lưu đồ>.data.ts`, `<lưu đồ>.text.data.ts`; spec chung `accountingGuides.spec.ts`
  - DoD: mọi bước có thao tác và kết quả, đủ hai ngôn ngữ, thẻ trỏ trang có thật, tối đa 7 thao tác mỗi bước
  - Verification: `bunx vitest run src/v2/modules/home/data/guides`
- [x] **2.1.3 Khai báo liên kết bước với màn hình, nút, quyền và module** (KINDU-7299)
  - Mỗi bước do người làm ghi: trang + tab, khóa i18n của từng nút, quyền cần có, đường dẫn module `erp-web` và `erp-api` liên quan. Tên nút trong hướng dẫn lấy từ khóa i18n, không gõ tay.
  - DoD: spec báo lỗi khi khóa i18n, trang, tab hoặc đường dẫn module không còn tồn tại
  - Verification: `bunx vitest run src/v2/modules/home/data/guides`
- [x] **2.2.1 API giả lập với bộ số mẫu**
  - Files: `[NEW]` `e2e/process-guide/accounting.sample.mjs`
  - DoD: các màn hình trong 4 lưu đồ hiện đúng ví dụ, không có request ghi nào tới API thật
- [x] **2.2.2 Kịch bản chụp, sinh ảnh và `shots.json`**
  - Files: `[NEW]` `e2e/process-guide-shots.e2e.mjs`, `public/guides/accounting/*`; `[MODIFY]` `package.json`
  - DoD: tài khoản không phải admin; mọi bước có ảnh; em nhìn từng ảnh gốc; sửa lời theo nhãn thật
  - Verification: `bun run e2e:process-guide-shots`

### Phase 3. Giao diện
- [x] **3.1.1 Sơ đồ** `ProcessGuideBoard` (desktop) + spec, story
- [x] **3.1.2 Ảnh đánh số và thẻ bước** `ProcessGuideShot`, `ProcessGuideStepCard` + spec, story
- [x] **3.1.3 Khung ảnh lớn** `ProcessGuideViewer` trên `V2Modal`, phím ← → Esc + spec, story
  - Files 3.1.x: `[NEW]` trong `src/v2/core/process-guide/components/`, kèm `processGuide.locale.ts`
  - DoD: mỗi file dưới 180 dòng, không `blue-*`, chữ qua `t()`
  - Verification: `bunx vitest run src/v2/core/process-guide`
- [x] **3.2.1 Ghép trang**: group có lưu đồ thì dùng trang mới
  - Files: `[NEW]` `src/v2/modules/home/pages/ProcessGuidePage.tsx`, `.hook.ts`; `[MODIFY]` `SectionProcessPage.tsx`. Spec cũ đang kiểm sơ đồ bằng Kế toán chuyển sang Garage.
  - Verification: `bunx vitest run src/v2/modules/home/pages`
- [x] **3.2.2 URL `flow`, `step` và nối "Tôi muốn…"**
  - Files: `[MODIFY]` `src/v2/app/composition/SectionProcess.tsx`, `src/v2/modules/home/intents/homeIntents.def.ts`
  - Verification: `bunx vitest run src/v2/app/composition/SectionProcess.test.tsx src/v2/modules/home/intents`

### Phase 4. QC và tri thức
- [x] **4.1.1 E2E và trang lưu đồ bàn giao**: 4 tab, mở trang, thiếu quyền, Ctrl+K, điện thoại, nền tối; phân hệ Garage không đổi
  - Files: `[NEW]` `e2e/process-guide-accounting.e2e.mjs`, `.flows.mjs`; `[MODIFY]` `e2e/workflow-accounting.e2e.mjs`
  - Verification: `bun run e2e:process-guide-accounting`, `bun run e2e:workflow`, `bun run e2e:home`
- [x] **4.1.2 Tri thức**: skill `modules/home` (kèm cách thêm phân hệ mới), `erp-e2e-playwright`; chạy `/sync-agents`. AFFiNE chưa thấy note về trang quy trình theo tiêu đề, sẽ ghi rõ trong báo cáo.
- [ ] **4.1.3 Final gate**: `/erp-local-changes-audit`, commit, pull --rebase, `bunx tsc --noEmit`. **Hỏi anh trước khi push** vì push `erp-master` sẽ tự deploy; push xong theo dõi CI tới khi xanh.

- [x] **4.2.1 Bộ so lệch hướng dẫn với màn hình** (KINDU-7300)
  - Đi lại từng bước bằng dữ liệu mẫu. Đi được thì chụp lại ảnh. Mất nút hoặc không đi tiếp được thì ghi bước lệch; trang hiện "Đang cập nhật" ở bước đó.
  - DoD: thử đổi một nút và thử xóa một nút, bộ so lệch phân loại đúng cả hai
- [x] **4.2.2 Job CI tự cập nhật ảnh và cảnh báo từ `erp-api`** (KINDU-7301)
  - Chạy khi code chạm module đã khai báo. Giao diện đổi: tạo PR cập nhật ảnh. Quy trình đổi: báo bước cần người duyệt. Không chặn deploy, không tự merge.
  - DoD: chạy thử job, PR và cảnh báo đúng bước

## Verification cuối

1. Mở `http://100.75.67.115:5172/workflow?group=accounting` bằng tài khoản kế toán thường, đi hết 4 tab, bấm ảnh và Mở trang.
2. Ctrl+K, gõ "gạch nợ": mở đúng bước ghép tiền.
3. Mở `/workflow?group=garage` và `/workflow`: giống trước khi sửa.
4. Gửi anh link trang E2E kèm số kiểm tra đạt. Anh ưng thì mới lập plan nhân rộng.

## Session Checkpoint
- **Anh đã duyệt (02/01/2027)**: bố cục demo; thêm cơ chế tự cập nhật (2.1.3, 4.2.1, 4.2.2), gồm việc CI tạo PR ảnh trên `erp-web`. Nghiệp vụ đổi thì người duyệt nội dung mới.
- **Duyệt bút toán**: làn riêng "Người có quyền duyệt" (kế toán trưởng hoặc người được phân quyền), theo `V2ErpAction.APPROVE`.
- **Để đợt sau**: AI agent tự soạn nội dung cho bước lệch.
- **Active Task**: 2.1.2a (KINDU-7285)
