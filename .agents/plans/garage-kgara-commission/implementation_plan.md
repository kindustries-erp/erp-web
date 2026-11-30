# Hoa hồng KGara (HH chung, HH giám định viên, HH môi giới): lãi, công nợ, phiếu chi, dữ liệu cũ, script staging và production

Bản 2 (thay bản đã duyệt ngày 2026-11-30). Repo `erp-api`, `erp-web` · nhánh `erp-master` · V1 sửa tại chỗ, V2 đã có · theo /erp-api-structure, /erp-ui-structure. Module Plane `garage-kgara-commission` (dùng tiếp).

## Context
Lãi ERP cao hơn bản in KGara vì HH chung (`TienFeedback`) chưa bị trừ. V1 đang được dùng nên sửa cả V1 và V2. Bản 1 coi phiếu chi `4. HHBH` và `5. HH Bán hàng` là chi trả hoa hồng KGara. **Sai:** đây là các khoản khác.

| Nội dung chi | Bản chất | Trong plan này |
|---|---|---|
| `4. HHBH` | khoản riêng | giữ nguyên, không liên kết |
| `5. HH Bán hàng` | hoa hồng bán hàng, chốt **theo tháng** | giữ nguyên |
| `6. HH Xưởng` | theo tháng | giữ nguyên |
| HH môi giới, HH giám định viên, HH chung (KGara) | theo **từng đơn** | mỗi loại một nội dung chi mới |

**Ba khoản hoa hồng lấy từ KGara**
| Tên trong ERP | Trường KGara | Ghi chú |
|---|---|---|
| HH môi giới | `TienHoaHongMoiGioi` | đã nằm trong chi phí KGara |
| HH giám định viên | `TienHoaHongBaoHiem` | đã nằm trong chi phí KGara |
| HH chung | `TienFeedback` | bản in KGara ghi "Chi phí hoa hồng"; chưa nằm trong chi phí KGara. Tên "HH chung" là cách ERP gọi (mục "Hoa hồng chung" ở báo giá V1); dữ liệu không cho biết người nhận |

**Đã làm (giữ lại):** 2.0.1 rà soát (`sites.md`); 1.1.1 cột `cases_garage.kgara_commission_amount` đã chạy trên `erp_greenway_staging`; 2.1.1 quy tắc V1 (chưa màn nào dùng, phải sửa lại). Chưa commit.

## 🔎 Tiền lệ trên Plane
- Tìm "hoa hồng": không có.
- Liên quan: Module `cases-garage-v2-tab-cases` (KINDU-2301), cycle "Khớp công nợ garage V1 ↔ v2". Tạo module mới, ghi liên kết.

## Quyết định
| # | Quyết định |
|---|---|
| D1 | Trừ HH chung vào lãi mọi nơi, hiện thành khoản riêng trong chi phí |
| D2 | (đổi tạm 2026-11-30) HH môi giới, HH giám định viên là khoản phải chi, vào công nợ. **HH chung tạm đứng ngoài công nợ phải trả** vì KGara chưa ghi TK 335, chờ kế toán xác nhận. Phải thu giữ đủ tổng phiếu |
| D3 | (đổi tạm 2026-11-30, anh duyệt) HH chung **không gán cho khách hay bảo hiểm**. KH, BH giữ đúng số KGara; phần thiếu hiện thành dòng "HH chung chưa phân bên", không vào công nợ đối tác, không làm căn cứ xuất hóa đơn |
| D4 | `GR-PDV2603-0018-Copy1` (HH chung bằng HH môi giới): trừ cả hai, cảnh báo |
| D5 | Không dùng số công nợ KGara; thu chi theo ERP |
| D6 | Làm tới staging rồi dừng. Production duyệt riêng |
| D7 | Sổ nợ dòng hoa hồng riêng cho môi giới, giám định viên (**chưa tạo dòng HH chung**); dòng NCC = chi phí phải trả trừ 2 khoản này |
| D8 mới | Nội dung chi mới `6.1. HH môi giới`, `6.2. HH giám định viên`, `6.3. HH chung`, xếp ngay sau `6. HH Xưởng` trong danh sách chọn; không đổi số các nội dung cũ. Phiếu chi **đã chi**, gắn phiếu dịch vụ, chỉ trừ đúng dòng của loại đó, tối đa bằng số hoa hồng. Số 6.x chỉ để xếp gần nhau: đây là hoa hồng theo đơn, không thuộc HH Xưởng theo tháng |
| D9 | **Bỏ.** P&L không loại khoản chi nào; P&L chỉ đổi do HH chung cộng vào giá vốn |
| D10 | Màn "Phải trả" V1, V2 (gom theo biển số) gồm HH môi giới, giám định viên; **tạm không gồm HH chung** |
| D11 | Phiếu hoàn thành **trước 07/2026**: coi như xong, bỏ qua |
| D12 | Từ 07/2026: nếu công nợ phải trả của phiếu (đang gồm HH) **đã trả hết** thì tách phần HH ra, ghi nhận đã trả. Chưa hết thì đưa vào **danh sách cho anh kiểm** |
| D13 | Chuyển `PC-GARA-261103-335` (21.875.000) và `PC-GARA-261125-699` (2.375.800) sang `6.1. HH môi giới`, sau khi kế toán xác nhận |
| D14 | (anh chốt 2026-11-30) Nội dung chi mới `12. Chi ngoài phiếu dịch vụ`: khoản chi cho một phiếu nhưng không nằm trong chi phí phiếu. Bắt buộc gắn phiếu dịch vụ; không tính vào "đã chi", "còn phải trả" ở V1, V2, sổ nợ; sổ quỹ ghi như phiếu chi thường; P&L ghi vào Giá vốn (cùng cơ chế `10. Vật tư tiêu hao`); chi phí, lãi trên phiếu không đổi. Giả định các khoản này đều là chi phí thật của garage. Phiếu cũ đổi sang nội dung này qua bước `reclassify` |
| D15 | (anh chốt 2026-11-30) Phiếu có dòng nợ hoa hồng tách riêng (từ 07/2026): tiền chi thường chỉ tính vào "đã chi" tối đa bằng phần của NCC (số phải trả trừ hoa hồng đã tách, sau khi trừ khoản `WITHIN_PAID`). Phần vượt hiện riêng "Chi vượt phần NCC", không trừ vào hoa hồng, không tính vào "đã chi" và "còn phải trả"; sổ quỹ không đổi. V1, V2, sổ nợ cùng quy tắc. Thay hai phương án bù trừ (B, C) đã bỏ |

## Tạm thời về HH chung (2026-11-30)
Áp dụng đến khi kế toán trả lời; chỗ nào dưới đây còn nói HH chung nằm trong công nợ thì theo mục này.
- **Giữ:** HH chung là chi phí, trừ vào lãi (D1). Nội dung chi `6.3. HH chung` vẫn chọn được, nhưng phiếu 6.3 không trừ vào công nợ nào.
- **Bỏ khỏi công nợ:** không cộng vào phải trả, không tính "đã trả"; bỏ quy tắc "trước 07 coi HH chung là đã trả".
- **Dữ liệu cũ:** bước `split`, `import`, `ledger` không tạo khoản ghi nhận hay dòng nợ `GENERAL`; HH chung không vào danh sách kiểm.
- **Câu hỏi kế toán** (phiếu GR-PDV2610-0004): garage thực thu bao nhiêu và ai đóng 9.302.000; có phải đưa khoản này cho ai không, hạch toán tài khoản nào; hóa đơn khách có gồm khoản này không.
- **Sau trả lời:** thu đủ rồi chi ra thì đưa lại vào phải trả và gán dòng chưa phân bên cho bên đóng tiền; giảm trừ cho người trả thì giảm tổng phải thu, bỏ dòng riêng. Lãi không đổi.
- **Bút toán KGara** (staging, nhật ký lãi gộp đã đồng bộ): HH môi giới, giám định viên ghi Nợ 1543 / Có 335; chiết khấu Nợ 521 / Có 131; HH chung không có bút toán ở 20 phiếu. Chưa kiểm phiếu chi bên KGara.

## Quy tắc tiền (phiếu hoàn thành; V1 và V2 dùng một định nghĩa)
| Khoản | Công thức |
|---|---|
| Chi phí / lãi | chi phí ghi nhận + HH chung; lãi ghi nhận − HH chung; doanh thu không đổi; chưa ghi nhận thì vẫn trống |
| Phần KH/BH | giữ đúng số KGara. Khi `KH + BH + HH chung = tổng`: HH chung là "chưa phân bên". Lệch kiểu khác: không có dòng này |
| Dòng nợ hoa hồng | đúng số KGara; 0 thì không tạo (HH chung chưa tạo). Chỉ tách GĐV, môi giới khỏi NCC khi TK 1543 = GĐV + môi giới; lệch thì giữ trong NCC và cảnh báo |
| Đã trả từng loại (từ 07/2026) | phiếu chi 6.1/6.2, cộng khoản ghi nhận từ dữ liệu cũ (D12), chặn trên bằng số hoa hồng |
| Chi vượt phần NCC (D15) | phiếu có dòng hoa hồng trên sổ nợ: `max(0, chi thường − WITHIN_PAID − max(0, phải trả − dòng hoa hồng))`; đã chi = chi thường + hoa hồng cộng thêm − khoản này; sổ quỹ, lãi tiền mặt không đổi |
| Trước 07/2026 | không tạo dòng nợ hoa hồng; GĐV, môi giới giữ như hiện nay |
| Phiếu V2 sửa đè chi phí | giữ số sửa đè, một dòng NCC |

**Phân loại dữ liệu cũ từ 07/2026**, theo thứ tự cho từng phiếu và từng loại:
1. Phiếu chi hoa hồng đúng loại (6.1/6.2/6.3) đã đủ số → xong.
2. HH giám định viên, môi giới: `chi thường đã trả + phiếu chi hoa hồng ≥ chi phí phải trả` **và** sổ nợ cũng hết → **tự tách**: chuyển phần HH còn lại từ "đã trả NCC" sang dòng hoa hồng. Tổng đã trả không đổi.
3. Còn lại → **danh sách kiểm**: trả một phần, chưa trả, V1 và sổ nợ lệch nhau, NCC trả dư.
4. HH chung không nằm trong công nợ cũ nên không suy ra được đã trả hay chưa → **luôn vào danh sách kiểm**.

**Số đo trên `erp_greenway_staging`** (chỉ đọc, 2026-11-30; dry-run sẽ cho số chốt)
| Nhóm | HH môi giới | HH GĐV | HH chung |
|---|---|---|---|
| Trước 07/2026 (bỏ qua) | 38 phiếu, 68.780.500 | 19, 5.930.000 | 13, 13.477.610 |
| Từ 07, phiếu đã trả hết | 16, 41.346.370 (1 phiếu lệch sổ nợ, vào danh sách) | không có | 1, 1.833.000 (vào danh sách) |
| Từ 07, chưa trả hết | 16, 63.163.675; trừ 2 phiếu D13 còn 14, 38.912.875 | không có | 6, 14.742.880 |
| Loại khỏi công nợ/báo cáo | 2, 2.514.900 | | |

`GR-PDV2611-0022` sau D13: NCC trả dư 377.400, vào danh sách kiểm.

**Danh sách kiểm:** file Excel (mã phiếu, biển số, loại HH, số tiền, chi phí, đã chi, còn nợ, lý do). Mỗi dòng điền `Kết quả` = `CHƯA TRẢ` / `ĐÃ TRẢ TRONG TIỀN ĐÃ CHI` (tách, tổng đã trả không đổi) / `ĐÃ TRẢ NGOÀI` (cộng thêm đã trả, không tạo phiếu chi, không đổi quỹ và P&L), kèm ngày và ghi chú. Dòng trống giữ nguyên là chưa trả.

## ⚠️ Anh cần xem
1. HH giám định viên áp cùng quy tắc D12 như môi giới (staging không có phiếu nào từ 07).
2. D1 đổi cả **lãi các tháng trước 07** (HH chung 13.477.610). "Bỏ qua trước 07" em hiểu là cho công nợ, không phải cho lãi. Task 2.3.2 đưa bảng chênh từng tháng, gồm hoa hồng 10% Sale/Xưởng, để anh duyệt.
3. Kế toán phải dùng nội dung 6.1/6.2/6.3 từ khi deploy. Chi hoa hồng theo đơn mà chọn nội dung khác thì dòng nợ không giảm.
4. Production còn **đợt backfill cases-garage chưa chạy** (`cases-garage-v2-tab-cases/production-backfill-runbook.md`). Script mới được nối vào chuỗi đó. Runbook còn thiếu: khôi phục sổ nợ (làm ở 4.5.3) và diễn tập trên bản sao production.
5. Mọi số là staging; production chưa đọc.

## Thiết kế
- **V1 tính lúc đọc:** `kgara-api-core/utils/kgara-commission.{util,sql}.ts`; không ghi đè cột tiền `kgara_*`; spec quét danh sách `PENDING` chặn sót.
- **Bảng mới `commission_settlements_garage`** (migration, có `down()`): vụ việc, loại (`GENERAL`/`ASSESSOR`/`BROKER`), số tiền, cách (`WITHIN_PAID`/`OUTSIDE`), nguồn (`AUTO_SPLIT`/`ACCOUNTANT_LIST`), ngày trả, ghi chú, `batch_id`, người ghi, xóa mềm; unique theo (vụ việc, loại, nguồn) khi chưa xóa. Đây là nơi duy nhất ghi quyết định dữ liệu cũ, nên đồng bộ lại KGara hay chia lại sổ nợ không làm mất; hoàn tác theo `batch_id`.
  - `WITHIN_PAID`: không đổi "đã chi" V1/V2; sổ nợ chuyển đúng số đó từ dòng NCC sang dòng hoa hồng (lấy từ lần chi mới nhất, tối đa bằng tiền chi thường hiện còn).
  - `OUTSIDE`: cộng vào "đã chi" V1/V2 và phân bổ vào dòng hoa hồng.
- **Nội dung chi 6.1/6.2/6.3:** thuộc nhóm hoa hồng (không sinh settlement, không trừ NCC, không vào chi phí P&L vì đã nằm trong chi phí phiếu). Bắt buộc gắn phiếu dịch vụ; phiếu dịch vụ không có loại HH đó thì từ chối; chi vượt số còn lại thì cảnh báo, chỉ trừ tới mức.
- **Sổ nợ:** `party_type` mới `COMMISSION_GENERAL`, `COMMISSION_ASSESSOR`, `COMMISSION_BROKER`; phân bổ idempotent, đảo khi hủy hoặc sửa; chi thường chỉ vào NCC.
- **V2 độc lập:** quy tắc thuần trong `cases-garage/rules/`, không import util V1; dùng chung bộ ca kiểm.
- **Bảo mật, đồng thời:** không route mới; ghi nợ trong transaction với khóa sẵn có; SQL dùng tham số.

## Script cho staging và production
Một cửa: `erp-api/scripts/fix-garage-commission.sh <file env> <bước> [cờ]` [NEW]. File env bắt buộc. Mặc định dry-run. Ghi cần `--apply` **và `--confirm=<tên DB>` ở mọi DB** (không dựa vào tên DB có chữ "production"), kèm `--expect-*` lấy từ dry-run. Mỗi bước in `current_database()`, ghi file giá trị cũ, chạy lại không ghi trùng.

| Bước | Việc | Script | Hoàn tác |
|---|---|---|---|
| `preflight` | tên DB, migration chờ, khóa KGara, TK 1543, nội dung chi, số phiếu theo nhóm (chỉ đọc) | mới | không ghi |
| `backup` | `pg_dump -Fc`, kiểm `pg_restore -l` | mới | |
| `migrate` | liệt kê và chạy migration trên đúng file env | runner sẵn có | `down()` |
| `reclassify` | đổi nội dung theo file mã phiếu chi (cả bản V2); kiểm đúng số, đúng phiếu, đúng số môi giới; không thấy thì bỏ qua và báo | mới | file giá trị cũ |
| `cases` | backfill `cases_garage` | `backfill-cases-garage-quote-fields.ts` (thêm cột) | `restore-cases-garage-backfill.ts` |
| `split` | phân loại D12, ghi khoản tự tách, xuất danh sách kiểm `.xlsx` | mới | `--revert-batch` |
| `import` | nạp file kế toán đã điền; từ chối dòng sai mã, vượt số, giá trị lạ | mới | `--revert-batch` |
| `ledger` | dựng 4 dòng nợ, phân bổ phiếu chi và khoản ghi nhận | `resync-garage-payable-costs.ts` (mở rộng) | script khôi phục sổ nợ [NEW] |
| `verify` | bất biến, V1 ↔ V2 ↔ sổ nợ, `MISMATCH 0`, `UNEXPLAINED 0` | `check-cases-garage-invariants.ts` (mở rộng) | không ghi |

Thứ tự: preflight → backup → migrate → **deploy code mới** → reclassify → cases → split → (kế toán điền) → import → ledger → verify. `import` và `ledger` chạy lại được khi kế toán gửi đợt sau.

**Production:** em chỉ viết script, diễn tập và viết runbook; **em không chạy trên production**. Anh duyệt riêng từng bước ghi khi chạy.

## Tiêu chí chấp nhận
- **AC-1:** chi phí, lãi trừ HH chung ở mọi chỗ V1; **AC-2:** V1 = V2.
- **AC-3:** báo giá, drawer hiện đủ 3 loại; `GR-PDV2610-0004`: HH chung 9.302.000, lãi 22.998.000, có thuế 29.582.000.
- **AC-4:** KH + BH + HH chung chưa phân bên = tổng phải thu ở phiếu có HH chung.
- **AC-5:** sổ nợ: NCC + GĐV + môi giới = chi phí phải trả cũ; tổng phải trả không đổi (HH chung tạm đứng ngoài).
- **AC-6:** phiếu chi 6.1/6.2/6.3 trừ đúng dòng; không trừ lặp; hủy thì nợ trở lại.
- **AC-7:** `4`, `5`, `6` không đổi hành vi (công nợ, P&L, hoa hồng tháng); P&L chỉ đổi do HH chung trong giá vốn.
- **AC-8:** cảnh báo HH trùng số và TK 1543 lệch.
- **AC-9:** phiếu không có hoa hồng: không số nào đổi (tổng, hash). **AC-10:** đồng bộ lại KGara không mất kết quả.
- **AC-11:** Excel V1, V2 có 3 cột hoa hồng.
- **AC-12:** dữ liệu cũ: khoản tự tách không đổi tổng đã trả và tổng còn nợ; mọi khoản từ 07 hoặc đã xử lý hoặc có trong danh sách kiểm; trước 07 không phát sinh nợ.
- **AC-13:** mỗi script: dry-run không ghi; chạy lần hai ra 0 thay đổi; hoàn tác trả đúng dữ liệu (diễn tập trên `erp_greenway_test` hoặc DB tạm).

## Task (Runner: Main Agent)
`J` = `bunx jest <spec>` · `V` = `bunx vitest run <test>` · `TSC` = `bunx tsc --noEmit`. Mỗi task code kèm spec. Phạm vi file theo `sites.md`.

### Database
- [x] 1.1.1 cột `kgara_commission_amount`
- [x] **1.2.1** [NEW] migration `create-commission-settlements-garage` + entity. J, TSC. **⛔ Duyệt trước khi chạy staging.**

### API
- [x] 2.0.1 `sites.md` (cập nhật theo bản 2)
- [x] **2.1.2** sửa quy tắc 2.1.1: bỏ `4`, `5` và phần loại P&L; thêm nội dung 6.1/6.2/6.3, đã trả = phiếu chi + `OUTSIDE`, quy tắc trước 07; sửa SQL, bộ ca. J, đối chiếu SQL ↔ TS trên DB test.
- [x] **2.1.3** nội dung 6.1/6.2/6.3 (đúng thứ tự trong danh mục): `garage-cashflow-catalog.ts`, `garage-cashflow-payment-rules.ts`, kiểm khi tạo/sửa phiếu V1 và V2. J.
- [x] **2.2.1** danh sách, tổng, sắp, lọc V1. **2.2.2** drawer (sửa khóa HH chung). **2.2.3** dashboard, tiến độ. **2.2.4** đối tác, công nợ (D10). **2.2.6** Excel, truy vết. **2.2.7** HH chung chưa phân bên, KH/BH giữ số KGara (D3 tạm). **2.2.8** bỏ HH chung khỏi công nợ phải trả (D2 tạm, KINDU-2530). J.
- [x] **2.3.1** "đã trả", "phải chi" V1 gồm phiếu 6.1/6.2/6.3 và `OUTSIDE`. J.
- [x] **2.3.2** P&L: giá vốn gồm HH chung (không đụng HHBH). Bảng chênh từng tháng: lãi gộp, HH Sale, HH Xưởng (chỉ đọc). J. **⛔ Duyệt bảng.**
- [x] **2.4.1–2.4.4** V2: quy tắc và cảnh báo; projector và "đã chi"; báo giá (`TienFeedback`); Excel. J.
- [x] **2.5.1** sổ nợ: dòng môi giới và giám định viên (HH chung tạm chưa có dòng), NCC trừ GĐV/môi giới, trước 07, truy vấn phải trả, đối soát. J.
- [x] **2.5.2** phân bổ: phiếu 6.1/6.2/6.3, `WITHIN_PAID`, `OUTSIDE`; sống qua `legacy-allocation-sync`. J + integration spec.
- [x] **2.5.4** (phát sinh) nội dung chi `12. Chi ngoài phiếu dịch vụ` (D14): danh mục, quy tắc cấn trừ, ghi chi phí Giá vốn, bắt buộc gắn phiếu. J. Làm trước 2.5.2.
- [x] **2.5.5** (phát sinh) "đã chi", "còn phải trả" theo D15 ở V1, V2, sổ nợ, đối soát; API trả "Chi vượt phần NCC". J, đối chiếu SQL ↔ TS trên DB test. Làm sau 2.5.2.
- [x] **2.5.3** backfill và khôi phục `cases_garage` có cột mới, đọc được file cũ. J.

### Web
- [x] **3.1.1** V1 đọc `TienFeedback`.
- [x] **3.1.2** V1 hiện 3 loại, hai cây tài chính. **3.1.4** (phát sinh) phải trả web tự tính không gồm HH chung. ✅
- [x] **3.1.3** V1: nội dung chi `6.1`, `6.2`, `6.3`, `12` ở form, bộ lọc, nhãn màu; bắt buộc chọn phiếu dịch vụ; gợi ý và cảnh báo chi vượt hoa hồng; nhóm chi phí `CHI_NGOAI_PHIEU_DV`. ✅
- [x] **3.2.1** V2: 3 loại, cảnh báo, cột xuất. i18n VI/EN. V, TSC. (Nội dung chi: V2 chưa có form phiếu thu chi.) ✅

### QC, script, dữ liệu
- [ ] **4.5.1** lõi phân loại D12 (hàm thuần) + bước `preflight`, `split`, xuất `.xlsx`. J với ca `GR-PDV2610-0001`, `-2611-0022`, trả một phần, lệch sổ nợ, trước 07.
- [ ] **4.5.2** bước `reclassify`, `import` + hoàn tác theo batch. J.
- [ ] **4.5.3** script một cửa; mở rộng `ledger`; **script khôi phục sổ nợ**; mở rộng `verify`. J.
- [ ] **4.5.4** diễn tập cả chuỗi và hoàn tác trên bản sao dữ liệu staging ở `erp_greenway_test` hoặc DB tạm. **⛔ Duyệt trước khi ghi đè DB test.** (AC-13)
- [ ] **4.1.1** bất biến, V1 ↔ V2 ↔ sổ nợ. **4.1.2** type check, eslint, jest, vitest, audit cấu trúc.
- [ ] **4.2.1** dry-run staging mọi bước + bảng số. **⛔ Duyệt.**
- [ ] **4.2.2** ghi staging: reclassify, cases, split. Xuất danh sách kiểm. **⛔ Duyệt từng bước; chờ file đã điền.**
- [ ] **4.2.3** import, ledger, verify trên staging. **⛔ Duyệt.**
- [ ] **4.3.1** smoke, E2E bằng `ai-test-*`; đồng bộ lại 1 phiếu. **⛔ Duyệt trước khi ghi hoặc gọi KGara.**
- [ ] **4.4.1** SKILL module, `/sync-agents`, AFFiNE `[ERP] Garage KGara`.
- [ ] **4.4.2** runbook production (gộp vào runbook cases-garage), hướng dẫn kế toán. **⛔ Dừng (D6).**

**Thứ tự:** 2.1.2 → 2.1.3 → 1.2.1 ⛔ → 2.2 → 2.3 ⛔ → 2.4 → 2.5 → Web → 4.5 → 4.1 → 4.2 ⛔ → 4.3 ⛔ → 4.4.

**Plane sau OK:** KINDU-2472 giữ Done, tạo task mới 2.1.2; sửa tên và mô tả KINDU-2479, 2480, 2486, 2490, 2494–2496; tạo 1.2.1, 2.1.3, 4.5.1–4.5.4. Story Database mở lại. Task mới nằm trong 2 cycle sẵn có (đến 2027-09-03); nếu khối lượng vượt thì báo trước khi đổi ngày.

## Kiểm chứng
- Mỗi task chạy lệnh hẹp; cuối đợt chạy 4.1.1 trên staging, E2E, CI sau khi anh yêu cầu push.
- Ca chuẩn: `GR-PDV2610-0004` (chi phí 59.302.000, lãi 22.998.000, BH 88.884.000, NCC 50.000.000, nợ HH chung 9.302.000); `GR-PDV2610-0001` (môi giới 21.875.000 trả hết bằng phiếu 6.1, NCC 114.295.000, còn 49.572.400); `GR-PDV2611-0022` (môi giới hết, NCC dư 377.400, có trong danh sách).

## Rủi ro
- Tự tách dựa trên "phiếu đã trả hết": nếu thực tế HH chưa đưa cho người nhận mà tiền chi thường đã ghi đủ chi phí thì sẽ ghi nhầm là đã trả. Giảm bằng file dry-run liệt kê từng phiếu tự tách để anh xem trước khi ghi.
- Deploy production trước khi chạy script: số V1 đổi ngay (tính lúc đọc), nợ hoa hồng cũ hiện chưa trả cho đến khi chạy `split` và `ledger`. Chạy script ngay sau deploy.
- Bản deploy chạy code cũ vẫn ghi số kiểu cũ khi đồng bộ.
- Plan này không tự commit hay push.

## Mã Plane
Module `garage-kgara-commission`. Story: Database KINDU-2466, API KINDU-2467, Web KINDU-2468, QC KINDU-2469.
Task: 1.1.1 2470 · 1.2.1 2500 · 2.0.1 2471 · 2.1.1 2472 · 2.1.2 2501 · 2.1.3 2502 · 2.2.1 2473 · 2.2.2 2474 · 2.2.3 2475 · 2.2.4 2476 · 2.2.6 2477 · 2.2.7 2478 · 2.2.8 2530 · 2.3.1 2479 · 2.3.2 2480 · 2.4.1–2.4.4 2481–2484 · 2.5.1–2.5.3 2485–2487 · 3.1.1–3.1.3 2488–2490 · 3.2.1 2491 · 4.1.1 2492 · 4.1.2 2493 · 4.2.1–4.2.3 2494–2496 · 4.3.1 2497 · 4.4.1 2498 · 4.4.2 2499 · 4.5.1–4.5.4 2503–2506 · 2.3.3 2534 · 2.5.4 2544 · 2.5.5 2545 · 3.1.4 2553 · 4.1.3 2554.

## ⏸️ Session Checkpoint
- **Active Task**: `None`
- **Tiến độ** (2026-11-30): xong 1.1.1, 1.2.1, 2.0.1, 2.1.1, 2.1.2, 2.1.3, 2.2.1, 2.2.2, 2.2.3, 2.2.4, 2.2.6, 2.2.7, 2.2.8, 2.3.1, 2.3.2, 2.3.3, 2.4.1, 2.4.2, 2.4.3, 2.4.4, 2.5.1, 2.5.4, 2.5.2, 2.5.5, 2.5.3. Hết phần API. Chưa commit.
- **Staging**: migration `20261130150000` đã chạy (anh duyệt). Backup `erp-api/backups/20261130T134425-before-commission-settlements-erp_greenway_staging.dump` (chưa restore thử). `cases_garage` 771 phiếu, hash không đổi; bảng mới trống.
- **Bằng chứng 2.2.1**: jest `kgara-api-core` + `v2/modules` + `migrations` 3052 PASS, 16 bỏ qua (đối chiếu SQL, đã chạy riêng 16/16 trên DB test); tsc, eslint PASS. Chạy `findCases` thật trên staging, phiên chỉ đọc: 735 phiếu, tổng chi phí 2.936.908.138 và lãi 2.118.415.776 khớp tổng dòng (HH chung 30.053.490); GR-PDV2610-0004 chi phí 59.302.000, lãi 22.998.000; 7 kiểu sắp đúng thứ tự, không lỗi SQL.
- **Sửa kèm (lỗi có sẵn)**: sắp theo chi phí/lãi chỉ đọc cột `kgara_cases` (644/735 phiếu trống) nên sai thứ tự; nay sắp theo số đang hiển thị. Sắp theo phần KH/BH dùng biểu thức thô không chạy được khi phân trang (theo mã TypeORM; bản cũ chưa chạy thử), nay dùng cột có alias.
- Các dòng "Còn cho 2.3.1" bên dưới đã làm xong ở 2.3.1 (HH chung không còn tính "đã trả"); chưa deploy.
- **Ghi chú**: file đã vượt ngưỡng từ trước: `kgara-case-filter.helper.ts` 1028, `kgara-case-list-query.service.ts` ~777, `garage-cashflow-transaction.service.ts` 551. Task 3.1.3 thêm cảnh báo chi vượt hoa hồng còn lại.
- **Bằng chứng 2.2.2**: số trả ra API đi qua `kgara-case-money.presenter.ts` (luôn trả object mới, không ghi vào entity). jest 3057 PASS, 16 bỏ qua; tsc, eslint PASS. Gọi service thật trên staging, phiên chỉ đọc: GR-PDV2610-0004 chi phí 59.302.000, lãi 22.998.000, biên 27,9%, HH chung trong cơ cấu 9.302.000; GR-PDV2610-0001 (không có HH chung) giữ chi phí 136.170.000, lãi 82.580.000. Chưa smoke qua HTTP.
- **Sửa kèm (lỗi có sẵn)**: tóm tắt tài chính đọc HH chung ở khóa `TienHoaHong` (staging không phiếu nào có), nay đọc `TienFeedback`. Mapper báo giá V2 còn lỗi này, sửa ở 2.4.3.
- **Còn cho 2.3.1**: `remainingPayable` trong tóm tắt tài chính.
- **Bằng chứng 2.2.3**: dashboard và checkpoint dùng chung `DASHBOARD_COST_SQL`, `DASHBOARD_PROFIT_SQL`; dòng phiếu checkpoint đi qua util hoa hồng. jest 3058 PASS, 16 bỏ qua; tsc, eslint PASS. Staging, phiên chỉ đọc: 13/13 tháng của dashboard khớp câu SQL đối chiếu viết riêng (HH chung tổng 30.053.490); tổng checkpoint bằng tổng dòng ở cả hai kiểu gom (07–11/2026: chi phí 1.439.079.359, lãi 1.069.344.133).
- **Còn cho 2.3.1**: "đã chi", "còn phải chi", tỷ lệ đã chi trên dashboard chưa tính phiếu 6.x, khoản ghi nhận và HH chung trước 07.
- **Bằng chứng 2.2.4**: màn công nợ V1 dùng `buildCasePayableExprs` (chi phí cộng HH chung, đã chi cộng hoa hồng đã chi); `buildPayableExprs` giữ nguyên cho đối soát V2 (sửa ở 2.5.1). jest 3059 PASS, 16 bỏ qua; tsc, eslint PASS (gồm spec sắp xếp mới `kgara-case-sort.helper.spec.ts`; đã chạy sắp có phân trang trên staging, phiên chỉ đọc, không lỗi SQL). Staging, phiên chỉ đọc: phải trả 1.368.956.618 → 1.385.532.498 (+16.575.880 HH chung), đã trả 569.993.353 không đổi, còn lại 821.182.505; analytics, màn theo biển số và SQL đối chiếu trùng nhau (163 phiếu, 128 xe); lọc, tìm, sắp theo tiền và giá trị lọc chạy đúng; thống kê khách 10/2026 khớp đối chiếu.
- **Còn cho 2.3.1**: "đã chi" ở chi tiết phiếu theo khách và phân tích phải thu theo tháng.
- **Bằng chứng 2.2.6**: 3 cột hoa hồng ở Sheet 1 (mặc định 34 cột) và Sheet 2; logic tách chi phí ở `kgara-excel-commission.helper.ts`; truy vết chứng từ trả chi phí, lãi đã áp quy tắc. jest (`kgara-api-core`, `v2/modules`, `migrations`, `common`) 3260 PASS, 16 bỏ qua; tsc, eslint PASS; snapshot chỉ đổi do 3 cột mới. Xuất thật từ staging, phiên chỉ đọc: 578 phiếu, 573 dòng công thức không lệch; 5 dòng thành phần lớn hơn tổng KGara nên ghi giá trị (trước đây công thức tính ra số khác); HH chung 30.053.490; GR-PDV2610-0004 tổng 59.302.000, lãi 22.998.000.
- **Còn cho 2.3.1**: cột "Đã trả", "Còn lại phải trả". **Cho 3.1.2**: thêm khóa `hhMoiGioi`, `hhGiamDinh`, `hhChung` vào `garageCasesExportColumns.ts` (web đang gửi danh sách cột chọn).
- **Đổi hướng 2026-11-30**: bản 2.2.7 đầu (cộng HH chung vào khách) bị anh từ chối và đã bỏ. Phần công nợ HH chung ở bằng chứng 2.2.3, 2.2.4, 2.2.6 phía trên được thay bằng 2.2.8.
- **Bằng chứng 2.2.7**: API trả thêm `phaiThuChuaPhanBen` (dòng danh sách, tổng, lũy kế, chi tiết phiếu); Excel Sheet 1 thêm cột "HH chung chưa phân bên" (mặc định 35 cột). Staging, phiên chỉ đọc: 768 phiếu, SQL và TS lệch 0; 20 phiếu có dòng này, tổng 30.053.490, cả 20 có KH + BH + dòng này = tổng.
- **Bằng chứng 2.2.8**: phải trả = chi phí trừ HH chung ở công nợ NCC, phân tích, danh sách, lọc, sắp, chi tiết, theo khách, theo tháng, dashboard (`garage-dashboard-payable.helper.ts`), Excel. jest (`kgara-api-core`, `v2/modules`, `migrations`, `common`) 3272 PASS, 16 bỏ qua (đối chiếu SQL, đã chạy riêng 16/16 trên `erp_greenway_test`); tsc, eslint PASS (gồm spec sắp xếp mới `kgara-case-sort.helper.spec.ts`; đã chạy sắp có phân trang trên staging, phiên chỉ đọc, không lỗi SQL). Staging, phiên chỉ đọc: phải trả 1.368.956.618, đã trả 569.993.353, còn 804.606.625 (đúng mức trước khi cộng HH chung); danh sách, analytics, màn theo biển số khớp nhau; dashboard từ 07: chi phí 1.439.079.359, HH chung 16.575.880 (khớp SQL độc lập), đã chi 575.343.353, còn phải trả 847.160.126. Chưa xuất lại Excel thật, chưa smoke HTTP.
- **Lỗi có sẵn, xử lý ở 2.3.1**: (a) lọc tiến độ chi chỉ đọc `kgara_cases.chi_phi` (staging 0 phiếu > 0) nên cả PAID, PARTIAL, UNPAID đều rỗng; (b) lũy kế "còn phải trả" ở trang giữa không trừ đã chi (trang 2 chênh đúng bằng tổng đã chi).
- **File vượt ngưỡng từ trước**: `garage-dashboard-stats.service.ts` 1384 dòng.
- **Còn cho 3.1.2**: web hiện dòng chưa phân bên từ `phaiThuChuaPhanBen`, thêm khóa cột này vào `garageCasesExportColumns.ts`.
- **Bằng chứng 2.3.1** (KINDU-2479): "đã chi" V1 = settlement PAYMENT + hoa hồng đã trả (phiếu 6.1, 6.2, khoản `OUTSIDE`), dùng chung `helpers/kgara-case-paid.helper.ts`, áp ở danh sách, lọc tiến độ chi, chi tiết theo khách, phân tích theo tháng, tổng hợp tài chính (thêm `payments.commissionPaid`), gợi ý đối soát, Excel, dashboard. Đã sửa 2 lỗi có sẵn: lọc tiến độ chi (nay đọc chi phí cả từ bảng lãi gộp; thêm join `gp` cho danh sách giá trị cột mã phiếu) và lũy kế đã chi ở trang giữa. Lũy kế "còn phải trả" đổi sang sàn 0 theo từng phiếu, cùng công thức với tổng.
- jest 3281 PASS, 16 bỏ qua; đối chiếu SQL 16/16 trên `erp_greenway_test`; tsc, eslint PASS. Staging, phiên chỉ đọc: lọc PAID 79, PARTIAL 12, UNPAID 373 (trước đó đều 0), khớp tính lại từ 735 dòng; lũy kế trang 2 22.332.500 khớp SQL viết riêng; dashboard từ 07 không đổi (đã chi 575.343.353, phải trả 847.160.126) vì staging chưa có phiếu 6.x hay khoản ghi nhận. Số có hoa hồng đã trả mới kiểm bằng unit test và đối chiếu SQL.
- **Phát hiện, chưa sửa**: gợi ý đối soát phía chi lấy chi phí từ `kgara_cases.chi_phi` (staging không phiếu nào > 0) nên không ra gợi ý; có từ trước.
- **Cho 3.1.2**: drawer web hiện `payments.commissionPaid`.
- **2.3.3** (KINDU-2534, phát sinh, anh yêu cầu): gợi ý đối soát phía chi (giao dịch và hóa đơn đầu vào) lấy chi phí cả từ bảng lãi gộp. Staging, phiên chỉ đọc, 60 phiếu: 9 phiếu có gợi ý giao dịch chi (trước đó 0), 10 phiếu có gợi ý hóa đơn đầu vào.
- **2.3.2** (KINDU-2480, Done; **anh duyệt bảng 2026-11-30, chọn A**: nhận số mới cho mọi tháng, gồm tháng trước 07; HH Xưởng 09/2026 đã chi dư 49.653 do kế toán xử lý. Bảng [pnl-diff.md](pnl-diff.md)): giá vốn P&L gồm HH chung, trả thêm `cogsGeneralCommission` (cả `oj`), Excel P&L có dòng "Trong đó: HH chung". Danh sách chờ của spec quét đã rỗng. jest 3284 PASS, 16 bỏ qua; tsc, eslint PASS. Tổng chênh 30.053.490 khớp SQL viết riêng (20 phiếu). **Cho 3.1.2**: web hiện `cogsGeneralCommission`.
- **2.4.1** (KINDU-2481, Done): quy tắc hoa hồng V2 ở `rules/case-commission.rules.ts` (không import V1; spec dùng chung bộ ca với V1). Chi phí, lãi gồm HH chung; phải trả không gồm; HH chung chưa phân bên; cảnh báo `COMMISSION_DUPLICATE`, `COMMISSION_LEDGER_MISMATCH`. API thêm `generalCommissionAmount`, `unassignedCommissionAmount`, `payableAmount`, `payable.amount`, `receivable.unassignedCommission`, `costBreakdown.generalCommission`. Làm sớm để số không lệch giữa chừng: lưu cột `kgara_commission_amount` qua `resolveStoredAmounts` (phần của 2.4.2), thêm cột vào `CASE_QUOTE_COLUMNS` (phần của 2.5.3), cột Excel "Phải trả" lấy `payableAmount` (phần của 2.4.4). jest toàn repo 5025 PASS, 26 bỏ qua; tsc, eslint PASS. Staging, phiên chỉ đọc (`erp_greenway_staging`): dry-run backfill đổi 20/768 phiếu, chi phí +30.053.490, lãi −30.053.490 (bằng tổng bên V1), 1 `COMMISSION_DUPLICATE`, 0 `COMMISSION_LEDGER_MISMATCH`, 20 `SPLIT_MISMATCH` cũ hết vì đều là HH chung; biểu thức phải trả mới chạy được, hiện bằng chi phí (cột HH chung đang 0).
- **Còn cho 2.5.3**: file giá trị cũ của backfill trước đây thiếu cột `kgara_commission_amount` nên script khôi phục sẽ từ chối.
- **Cho 3.2.1**: web V2 dùng `payableAmount` cho "Tổng phải trả" (khóa cột `costProgress` đã lọc, sắp, tổng theo phải trả), hiện dòng HH chung chưa phân bên, phần HH chung trong cơ cấu chi phí, 2 mã cảnh báo mới.
- **2.4.2** (KINDU-2482, Done): "đã chi" V2 = settlement PAYMENT + HH môi giới, giám định viên đã trả (phiếu 6.1, 6.2 và `OUTSIDE`, chặn theo phần còn lại sau `WITHIN_PAID`; HH chung không tính; chi phí sửa đè thì không cộng). Một biểu thức duy nhất `legacy-source/legacy-case-commission.sql.ts` cho số trên dòng, lọc, sắp, tổng. API thêm `commissionPaidAmount`, `payable.commissionPaid`. Phiếu chi V2 được chép sang `kgara_cashflow_vouchers` cùng ID nên chỉ đọc một bảng; 6.x không sinh settlement nên không trừ hai lần. Sửa kèm script bất biến (lỗi của 2.4.1 và chỗ sẽ lệch sau backfill): số màn hình V1 nay cộng HH chung, bỏ nguyên nhân `GENERAL_COMMISSION`, tổng `costProgress` so với `payableAmount`. jest 5029 PASS, 37 bỏ qua (gồm 27 spec đối chiếu cần DB, đã chạy riêng 27/27 trên `erp_greenway_test`, chỉ đọc); tsc, eslint PASS. Script bất biến trên `erp_greenway_staging` (chỉ đọc): dòng tổng và hai tab không lệch; MISMATCH 80 = 20 phiếu × 4 cột chưa backfill, UNEXPLAINED 20 = đúng 20 phiếu đó. Mô phỏng số sau backfill trong bộ nhớ: 20 phiếu, 8 bằng chi phí V1, 12 chỉ lệch do chiết khấu TK521, 0 không giải thích được. Staging chưa có phiếu 6.x hay khoản ghi nhận nên số đã trả hoa hồng mới kiểm bằng unit test và đối chiếu SQL.
- **Cho 2.5.1, 2.5.2**: `PAYMENT_BY_CASE_JOIN` của `debts-garage` chưa cộng hoa hồng đã trả (phải trả đã gồm HH môi giới, giám định viên).
- **Cho 3.2.1**: drawer web V2 hiện `payable.commissionPaid` (danh sách cấn trừ không có dòng cho khoản này).
- **2.4.3** (KINDU-2483, Done): báo giá V2 đọc HH chung ở `TienFeedback` (trước đó đọc khóa `TienHoaHong` không tồn tại). API lãi gộp thêm `commissionSplit` `{assessor, broker}`: tách TK 1543, null khi sổ lệch số trên phiếu (D7) hoặc chưa có cơ cấu chi phí; HH chung là `costBreakdown.generalCommission`. jest 5036 PASS, 37 bỏ qua; tsc, eslint PASS. Staging, chỉ đọc: dry-run backfill nay đổi 755/768 phiếu, trong đó `quoteDetail` 755 (đúng số phiếu có khóa `TienFeedback`, đang lưu null → số KGara, phần lớn 0; 22 phiếu khác 0, gồm 2 phiếu chưa hoàn thành chỉ hiện trên báo giá), tiền vẫn chỉ đổi 20 phiếu. Chưa gọi API thật.
- **Cho 4.2**: số phiếu backfill sẽ ghi là 755, không phải 20.
- **Cho 3.2.1**: web V2 đã hiện 3 loại ở báo giá; cơ cấu chi phí dùng `commissionSplit` và `costBreakdown.generalCommission`.
- **2.4.4** (KINDU-2484, Done): Excel V2 (sheet phiếu và lãi lỗ) tách chi phí thêm cột HH môi giới, HH giám định viên, "HH chung, chưa vào phải trả"; cột hoa hồng cũ đổi tên "HH chưa tách theo sổ"; thêm cột "HH chung chưa phân bên"; các cột chi phí cộng đúng bằng chi phí. Môi giới, giám định viên chỉ tách khi TK 1543 khớp số trên phiếu; lệch thì cả số nằm ở "HH chưa tách theo sổ" (khác Excel V1, luôn ghi số trên phiếu; staging không phiếu nào lệch). API báo cáo lãi gộp V2 trả thêm `generalCommission` (từng dòng và tổng). jest 5040 PASS, 37 bỏ qua; eslint, tsc PASS. `erp_greenway_staging`, chỉ đọc: hai câu SQL mới chạy được (reader xuất 769 phiếu, 768 có dữ liệu KGara, 90 có HH môi giới hoặc giám định viên; lãi gộp 557 dòng); HH chung đang 0 vì cột chưa backfill. Chưa xuất file Excel thật, chưa gọi API.
- **Cho 3.2.1**: drawer xuất của web V2 thêm khóa `unassignedCommissionAmount`, `costBrokerCommission`, `costAssessorCommission`, `costGeneralCommission`, đổi nhãn `costCommission` (web gửi danh sách cột chọn, nên trước đó cột mới không được xuất và cột chi phí chọn từ web không cộng đủ chi phí); màn báo cáo lãi gộp hiện `generalCommission` nếu cần.
- **2.5.1** (KINDU-2485, Done): sổ nợ thêm dòng `COMMISSION_BROKER`, `COMMISSION_ASSESSOR`; dòng NCC bằng phần còn lại và vẫn giữ khi bằng 0; chỉ tách khi có bút toán, TK 1543 khớp số trên phiếu, hoa hồng không vượt số phải trả và chi phí không sửa đè. Trước 07 không tạo dòng. `resolveLegacyCasePayable` trả `{amount, commissionLines}`; phiếu chỉ sửa đè trạng thái nay cũng đọc bút toán. "Đã chi" của `debts-garage` (`PAYMENT_BY_CASE_JOIN`) và vế V1 của đối soát cộng HH môi giới, giám định viên đã chi. Gán đối tượng và lọc sổ nợ nhận 2 loại mới. jest 5059 PASS, 37 bỏ qua; eslint, tsc PASS. `erp_greenway_staging`, chỉ đọc: chạy projector trên 163 phiếu có dòng phải trả (cổng ghi giả) → tách 32 phiếu, môi giới 104.510.045, giám định viên 0, 1 phiếu NCC bằng 0; analytics chạy được. Đối soát: phải thu lệch 0; V1 khớp sổ nợ tuyệt đối; V2 lệch sổ nợ 59 chỉ tiêu vì sổ nợ staging chưa đồng bộ lại sau lần sửa chiết khấu TK521 (33 phiếu lệch gốc, cả 33 bằng đúng TK521, tổng 49.163.825, gồm 4 phiếu hết phải trả). Chưa ghi sổ nợ.
- **Cho 2.5.2**: (a) trước khi có 2.5.2, phiếu chi thường ghi ở V2 có thể phân bổ vào dòng hoa hồng (`planVoucherAllocation` nhận mọi dòng `PAYABLE`) nên **không deploy riêng 2.5.1**; (b) staging có 18 phiếu mà tiền đã phân bổ ở dòng NCC lớn hơn dòng NCC mới (tổng 51.662.935, gồm cả phần do TK521); (c) cần chốt: phiếu trả một phần, "chi thường chỉ vào NCC" làm còn phải trả theo từng dòng lớn hơn số theo cả phiếu của V1, V2.
- **Phát hiện, có từ trước, chưa sửa**: mỗi lần chiếu lại vụ việc, `upsertOrigin` ghi lại `partyCode`, `partyName`, `partnerId` theo mặc định nên đối tượng đã gán tay (NCC, hãng bảo hiểm, nay cả người nhận hoa hồng) bị mất.
- **Đổi 2026-11-30** (sau 2.5.1): anh chốt D14, D15. Thứ tự còn lại của API: 2.5.4 → 2.5.2 → 2.5.5 → 2.5.3. **Cho 3.1.3, 3.2.1**: web thêm nội dung `12` kèm dòng gợi ý trên form, hiện "Chi vượt phần NCC". **Cho 4.5.2**: `reclassify` đổi được phiếu cũ sang `12`, gỡ cấn trừ và ghi chi phí. **Cho 4.4.2**: hướng dẫn kế toán khi nào chọn `12`.
- **Câu hỏi cho kế toán** (thêm): 5 phiếu `GR-PDV2607-0014`, `-0017`, `-0042`, `-0059`, `-0061` có tiền chi bằng chi phí còn gồm chiết khấu TK521.
- **2.5.4** (KINDU-2544, Done): thêm nội dung chi `12. Chi ngoài phiếu dịch vụ` vào danh mục; không sinh settlement, ghi garage-opex nhóm `CHI_NGOAI_PHIEU_DV` (Giá vốn); bắt buộc gắn phiếu dịch vụ (`CASE_LINKED_PAYMENT_CONTENTS`). Không đổi schema. jest 5063 PASS, 37 bỏ qua; eslint, tsc PASS. Chưa tạo phiếu thật trên DB nào. **Cho 3.1.3**: web thêm nội dung này ở form, bộ lọc, nhãn màu, kèm dòng gợi ý; drawer và trang chi phí vận hành thêm nhóm `CHI_NGOAI_PHIEU_DV` thuộc Giá vốn (`garage-opex-drawer.constants.ts`, `garage-opex-drawer.helper.ts`, `GarageOpex.tsx`, locale VI/EN).
- **2.5.2** (KINDU-2486, Done): phiếu chi thường chỉ vào dòng NCC; phân bổ hoa hồng được tính lại ở bước đồng bộ sổ nợ từ phiếu `6.1`/`6.2` và `commission_settlements_garage` (một công thức cho phiếu V1 và V2, trần giống số "đã chi" V2); `WITHIN_PAID` chuyển từ NCC sang hoa hồng, thiếu tiền chi LEGACY thì đảo phân bổ NATIVE của phiếu chi để chia lại; chặn phân bổ tay vào dòng hoa hồng và phân bổ tay phiếu `6.x`, `12`. Integration spec `garage-commission-flow.integration.spec.ts` (DB giả, 12 ca). jest 5076 PASS, 37 bỏ qua; eslint, tsc PASS. Chưa chạy trên DB thật (diễn tập ở 4.5.4). Hạn chế: phân bổ thủ công không gắn phiếu không được rút sang hoa hồng; chưa kiểm khóa dòng, ghi đồng thời.
- **2.5.5** (KINDU-2545, Done): "đã chi" V1, V2, tổng phải trả sổ nợ và đối soát trừ "chi vượt phần NCC". "Phiếu đã tách hoa hồng" đọc từ dòng `COMMISSION_*` còn hiệu lực trên `debts_garage` (điều kiện tách đã kiểm khi dựng sổ, không chép phần đọc bút toán sang SQL). API: V1 `chiVuotNcc`, `breakdown.payments.supplierExcess`; V2 `supplierExcessAmount`, `payable.supplierExcess`. Lãi tiền mặt và `cashBalance` vẫn trừ đủ tiền thực chi. jest 5078 PASS, 59 bỏ qua (gồm 22 ca đối chiếu SQL mới); đối chiếu SQL V1, V2 49/49 trên `erp_greenway_test` (chỉ đọc, dữ liệu CTE); eslint, tsc PASS.
- **Bằng chứng 2.5.5 trên staging** (chỉ đọc, giả lập 32 phiếu tách bằng CTE, trước bước `split`): 18 phiếu chi vượt, tổng 51.662.935 (khớp số đo 2.5.1); đã chi V1 = V2 ở 31 phiếu. GR-PDV2608-0028 lệch do TK521 12.067.665 (V1 tính vào phải trả, V2 không): V1 chi vượt 2.960.000, V2 15.027.665, còn phải trả hai bên cùng 6.000.000. Hiện sổ nợ chưa có dòng hoa hồng nên số hiển thị chưa đổi. Đối soát với dữ liệu thật vẫn `MISMATCH 59` (chờ resync TK521).
- **Cho 3.1.2, 3.2.1**: web hiện `chiVuotNcc`, `supplierExcess`, `supplierExcessAmount`. **Cho 4.5.1, 4.2**: bước `ledger` tạo dòng hoa hồng là lúc D15 bắt đầu áp cho dữ liệu cũ; chạy cùng đợt với `split`, nếu không các phiếu đã trả hết sẽ hiện hoa hồng còn phải trả kèm chi vượt. **Cho 4.1.1**: kiểm bất biến "đã chi V1 = V2" phải loại chênh TK521.
- **2.5.3** (KINDU-2487, Done): file giá trị cũ bản 3; file ghi trước khi có cột `kgara_commission_amount` đọc được (coi là 0), phiếu hiện khác 0 là `CONFLICT` và không bị `--allow-unverified` ghi đè. Dry-run backfill in thêm tổng HH chung. jest toàn repo 5083 PASS, 59 bỏ qua; tsc (gồm 2 script), eslint PASS. Staging chỉ đọc (`erp_greenway_staging`): dry-run khôi phục đọc được 2 file ngày 29/11 (763 và 292 phiếu, đều `UNVERIFIED`, ghi 0); nhánh khác mặc định mới kiểm bằng spec và câu SELECT với giá trị giả vì chưa phiếu nào có HH chung khác 0. Dry-run backfill: 755/768 phiếu đổi; 20 phiếu đổi chi phí, lãi, HH chung 30.053.490. Chưa khôi phục thật.
- **3.1.1** (KINDU-2488, Done): preview báo giá V1 đọc HH chung từ `TienFeedback` thay vì `TienHoaHong` (staging: 0/768 phiếu có khóa này nên trước đó luôn hiện 0; 22 phiếu có `TienFeedback` > 0). Lãi tạm tính ở preview trừ HH chung theo đó. Thêm thư mục `garage-case-preview` vào `include` của vitest (trước đó 15 file test ở đây không chạy). Test mới fail trên code cũ, đạt sau sửa; vitest toàn repo 3660 PASS; tsc, eslint, prettier PASS. Chưa xem trên trình duyệt.
- **3.1.2** (KINDU-2489, Done): preview, drawer, hai cây tài chính, P&L "Trong đó: HH chung", 4 cột Excel (lưu lựa chọn v3), nhãn "Hoa hồng chung", hiện hoa hồng đã chi, "Chi vượt phần NCC", HH chung chưa phân bên.
- **3.1.4** (KINDU-2553, Done, phát sinh): `sites.md` ghi các bảng web "tự đúng" là sai sau 2.2.8; bảng phiếu (dòng, tổng, lọc), tóm tắt công nợ khi đang sửa, cây phải trả, drawer khách hàng lấy `chiPhi - đã chi` nên dư đúng bằng HH chung. API thêm `payableCost` (financial-summary), `grandTotalPayable`, `cumulativePayable` (danh sách); deploy API trước hoặc cùng web. API jest 5083 PASS, 59 bỏ qua; web vitest 3676 PASS và toàn bộ test garage 621 PASS; tsc, eslint PASS. Staging chỉ đọc: tổng chi phí − tổng phải trả = 30.053.490, khớp SQL cộng `TienFeedback`. Chưa xem trên trình duyệt.
- **Lỗi có sẵn, chưa sửa**: `GaragePartnerMonthDetailDrawer.helper.ts` (`extractCaseFinancials`, phải trả) đọc `tongChiPhi`/`cost`, `chiPhiDaChi`/`paidCost` trong khi dữ liệu từ drawer khách hàng chỉ có `chiPhi`, `tienDaChi`, `tienConPhaiChi` (mới đọc code).
- **3.1.3** (KINDU-2490, Done): web thêm 4 nội dung chi, luật `caseLinked`, nhãn VI/EN, nhóm chi phí `CHI_NGOAI_PHIEU_DV` (Giá vốn). Form cảnh báo (không chặn lưu) khi chi vượt hoa hồng còn lại hoặc phiếu dịch vụ không có khoản đó; `6.3` có gợi ý không trừ công nợ. API thêm `commissionStatus` ở financial-summary (`kgara-case-commission-status.helper.ts`); deploy API trước hoặc cùng web, và migration `20261130150000` phải chạy trước. API jest 5085 PASS, 59 bỏ qua; web vitest 3695 PASS, test garage 632 PASS; tsc, eslint PASS. Staging chỉ đọc: GR-PDV2610-0001 môi giới còn 21.875.000, GR-PDV2610-0004 HH chung còn 9.302.000. Chưa xem trên trình duyệt.
- **3.2.1** (KINDU-2491, Done): web V2 dùng `payableAmount`; cơ cấu chi phí hiện HH giám định viên, môi giới, HH chung; tab Tài chính và bảng hiện HH chung chưa phân bên, hoa hồng đã trả, chi vượt NCC; thêm 2 mã cảnh báo; drawer xuất thêm 4 cột (khớp 50 khóa của API), chèn sẵn cho lựa chọn đã lưu. V2 không có form phiếu thu chi và chưa có màn báo cáo lãi gộp nên không sửa hai phần đó. Web vitest 3702 PASS; tsc, eslint, prettier PASS. Deploy API trước hoặc cùng web. Chưa xem trên trình duyệt.
- **4.1.3** (KINDU-2554, Done, phát sinh từ `/erp-local-changes-audit`): `kgara-completed-cases-export.service.ts` về 496 dòng (`attachCasePaidAdjustment`); `PnlCogsRows.tsx` 167 (tách `PnlCogsOjSubRow`), `GarageCashflowTable.paymentCells.tsx` 133 (màu nhãn sang `.contentBadge.config.ts`); test cho `CasePayableNotes`, `SupplierExcessNote`, dòng HH chung và OJ của P&L. API jest 5086 PASS; web vitest 3708 PASS; tsc, eslint PASS. File vượt ngưỡng từ trước giữ nguyên.
- **Tiếp theo khi Resume**: 4.5.1.