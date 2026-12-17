# Backfill production cho cases-garage V2 và hoa hồng KGara: kinh nghiệm từ staging

Nguồn: các lần chạy trên `erp_greenway_staging` ngày 2026-11-29 (backfill cases-garage) và 2026-11-30 → 2026-12-01 (chuỗi hoa hồng KGara, plan `../garage-kgara-commission/`). **Chưa chạy và chưa đọc gì trên production.**
Cả chuỗi đã diễn tập trên `erp_greenway_test` (bản sao staging, 2026-11-30) và chạy thật trên staging tới `verify` PASS. **Chưa sẵn sàng cho production**: còn việc mở ở mục 5. Mỗi bước ghi đều cần anh duyệt riêng (D6).
Số liệu staging chỉ để tham khảo, không dùng làm số mong đợi cho production.
Hướng dẫn cho kế toán: trong sơ đồ quy trình Garage Hub, bản 01/12/2026 (cách mở: `../garage-kgara-commission/huong-dan-ke-toan.md`).

## 1. Lỗi đã gặp và cách phòng

| # | Đã xảy ra / đã thấy | Phòng khi chạy production |
|---|---|---|
| 1 | Số km KGara là chuỗi có dấu phẩy (`103,942`), mapper đọc thành `null` (136 phiếu). Unit test và lần backfill đầu không phát hiện | Đối chiếu từng field với `raw_data` sau backfill. Trước khi chạy, quét xem field số nào đang là chuỗi và có những dạng nào |
| 2 | Script đối chiếu cũng đọc `Number("103,942")`, nên sau khi sửa dữ liệu vẫn báo lệch | Khi đối chiếu báo lệch, kiểm cả cách đọc của script kiểm |
| 3 | Nguồn có giá trị sai: một phiếu km `127,012,707,127,076`, được lưu nguyên | Lọc giá trị bất thường trong báo cáo; sửa ở KGara, không tự đoán |
| 4 | Ngày lệch +7 giờ do kết quả phụ thuộc cách đọc `timestamp` (API khác script/test). Đã sửa code và chiếu lại 3 phiếu | Chỉ deploy code đã có bản sửa. Sau đó đối chiếu ngày của **mọi** phiếu; phiếu lệch phải chiếu lại (script backfill này không sửa ngày) |
| 5 | Đầu phiếu cũ: đồng bộ danh sách ghi đè `TienCoThue`, `TongTienThanhToan` giữ từ lần tải chi tiết cũ | Đồng bộ lại chi tiết phiếu `HEADER_STALE`, `NO_DETAIL` **trước** backfill. Staging: thử 3 phiếu, rồi 11 phiếu; 15 phiếu KGara đã xóa thì bỏ qua |
| 6 | Quy tắc "còn thu" đổi sau lần backfill tiền: cột lưu còn số ở 189 phiếu chưa hoàn thành hoặc đã hủy (7.309.452.959 → 2.423.000.733) | Chốt hết quy tắc tiền rồi mới backfill production. Đổi quy tắc thì chạy lại |
| 7 | Kết nối `pg` tự viết, dùng thẳng `DATABASE_URL`, lỗi `self-signed certificate` | Lấy `databaseUrl` và `ssl` từ `resolveScriptEnv` (`src/common/scripts/load-script-env.ts`) |
| 8 | Lệnh kiểm bị treo vì có lệnh chờ stdin | Chạy từng bước riêng, thêm `</dev/null` và `timeout`; không gộp sửa file với ghi DB trong một lệnh |
| 9 | Sổ nợ phải trả còn tính chiết khấu TK521 vào chi phí (staging: 25 phiếu, 31.538.900) | Deploy code mới rồi chạy bước `ledger` (mục 3 bước 11; thay `resync-garage-payable-costs.ts`) |
| 10 | Chạy thử bằng `syncCase` chia lại luôn tiền thu của 5 phiếu bảo hiểm (phân bổ tạo trước khi đổi quy tắc chia ở commit `5ab6f33c`) | Script phải trả chỉ gọi `projectCase`. Phân bổ cũ vẫn sẽ bị chia lại ở lần V1 đồng bộ kế tiếp của phiếu; xử lý riêng, có duyệt |
| 12 | File giá trị cũ bản đầu chỉ lưu dòng có **cột** đổi, trong khi backfill gộp khóa vào `source_snapshot` ở mọi dòng; không ghi tên DB và giá trị sau backfill (sửa 2026-11-30) | Chỉ chạy production bằng code đã có định dạng bản 2. Hai file staging ngày 2026-11-29 là bản cũ |
| 11 | Watcher `nest start -b swc --watch` không build file mới, API local tắt | Sau khi thêm file, kiểm API còn chạy; không thì khởi động lại watcher |
| 13 | `reclassify --restore` không trả `updated_at` cũ của phiếu chi (diễn tập 4.5.4, đã sửa) | Chỉ chạy bằng code từ `eb4eaf95` trở đi |
| 14 | `split`/`import` lỗi Postgres 42P08 khi ghi (tham số vừa text vừa varchar, đã sửa, có spec) | Như trên. Dry-run không phát hiện được lỗi này vì không chạy câu `INSERT` |
| 15 | Ngày trả `yyyy-mm-dd` trong file kế toán bị từ chối (đã sửa: nhận cả `dd/mm/yyyy` và `yyyy-mm-dd`) | Ngày lạ vẫn bị từ chối cả file; sửa file rồi chạy lại `import` |
| 16 | Chạy `ledger` trước `split` làm 15 vụ tự tách hiện còn nợ môi giới (35.346.370 trên staging) | Giữ thứ tự reclassify → cases → split → (import) → ledger. Chạy lại `ledger` sau mỗi `import` hoặc `revert` |
| 17 | `ledger` (gọi `syncCase`) chia lại tiền thu khách/bảo hiểm của 5 vụ trên staging (GR-PDV2607-0014, -0017, -0032, -0059, GR-PDV2609-0051): `settled_amount` chuyển từ dòng khách sang dòng bảo hiểm, tổng phải thu không đổi. Đây là lỗi #10, không do hoa hồng | Trên production, đọc mọi thay đổi `RECEIVABLE` trong `ledger-report.json` của dry-run và báo anh trước khi ghi |
| 18 | (production 2026-12-02) `preflight` lỗi `column "data_warnings" does not exist` trên DB chưa migrate: hai truy vấn `data_warnings` không nằm trong điều kiện `migrated` | Sửa script trước khi dùng lại trên DB chưa migrate. Tạm thời đọc tay các số (mục 9) |
| 19 | (production 2026-12-02) `$F backup` dùng `pg_dump` 18.1 trong `PATH` (`~/.local/bin`), file chỉ `pg_restore` 18 đọc được, `/usr/lib/postgresql/16/bin/pg_restore` báo `unsupported version (1.16)` | Khôi phục bằng `pg_restore` 18, hoặc dùng bản `liouni-db backup` (dump phía server) |
| 20 | (production 2026-12-02) `GET /api/v1/greenway/dashboard/debts-analytics` trả 500 `missing FROM-clause entry for table "gp"`: commit hoa hồng `a77e54a8` làm `paidExpr` của `buildCasePayableExprs` đọc `"gp"."chi_phi"`, truy vấn trend không join `kgara_gross_profit`. Spec mock `query` không bắt được. Sửa `1a4e1d84` (KINDU-2726) | Khi đổi biểu thức SQL dùng chung, chạy thử mọi câu SQL gọi nó trên DB thật (phiên chỉ đọc), không chỉ spec mock |
| 21 | (production 2026-12-02) Sync `erp-greenway-production` để vá lỗi #20 kéo theo 5 migration của tính năng khác (nhân viên, lịch sự kiện); CI tự chạy migration, không hủy được (cần quyền admin repo) | Trước mỗi lần sync: `git diff --name-only <commit đang chạy> erp-master -- src/migrations` và báo anh; backup trước khi push |
| 22 | (production 2026-12-07) Sau backfill 02/12 có 8 phiếu còn hiệu lực lại bị `HEADER_STALE`; 2 phiếu hoàn thành lệch tiền thật với KGara (`GR-PDV2610-0042` thiếu 16.420.800, `GR-PDV2611-0008-Copy1` thừa 3.078.000). V1 và V2 cùng sai nên `verify` không bắt được. Nguyên nhân: `isDetailStale` so snapshot với **cột** `tien_co_thue`, mà sync danh sách không cập nhật cột này (chỉ `raw_data.TienCoThue`); phiếu chưa có snapshot luôn bị coi là không cũ | Sửa ở erp-api `996eb3b5` (KINDU-3607): snapshot lưu `headerTienCoThue` từ raw; chưa có snapshot hoặc snapshot cũ thì bắt theo công thức `HEADER_STALE`. Sau mỗi lượt sync, đếm phiếu `HEADER_STALE` còn hiệu lực, phải bằng 0 |

## 2. Cạm bẫy riêng của production

- **Chốt `--confirm` có thể không bật.** `isProduction` chỉ đúng khi tên DB hoặc tên file env chứa chữ `production`. DB production tên khác, hoặc file `.env` trần trỏ production, thì `--apply` ghi luôn. Luôn đọc dòng `DB :` và `current_database()` của dry-run rồi mới thêm `--apply`.
- **Thứ tự deploy.** Code mới cần cột mới, nên migration chạy trước code. Code cũ còn chạy thì mỗi lần đồng bộ ghi lại số theo cách cũ, nên backfill chạy **sau** khi deploy xong.
- **Trạng thái production chưa biết:** có đủ bảng garage v2 chưa, còn migration nào đang chờ, số phiếu, phiếu nhập tay, field sửa đè. Staging có 0 phiếu nhập tay và 0 field sửa đè, nên hai đường này **chưa được thử trên dữ liệu thật**.
- **Bản sao DB trùng tên.** Script khôi phục chỉ so tên DB. File sinh từ bản sao (diễn tập) mang cùng tên DB với bản gốc và sẽ lọt qua chốt này. Chuyển file diễn tập ra khỏi `backups/` ngay rồi xóa; trước khi khôi phục, kiểm giờ tạo file khớp lần backfill thật và dòng `DB :` đúng host.
- **File giá trị cũ không chứng minh đã commit.** Script ghi file trước `COMMIT`. Chỉ tin khi thấy dòng `Đã ghi (một transaction).` Giờ trong tên file là UTC.
- **`fix-garage-commission.sh` đòi `--confirm=<tên DB>` ở mọi DB**, không dựa vào tên. Script cũ (`backfill-cases-garage-quote-fields.ts`, `restore-cases-garage-backfill.ts`) vẫn theo luật `isProduction` ở trên.
- **Deploy làm đổi số V1 ngay**: chi phí, lãi V1 gồm HH chung tính lúc đọc. Sổ nợ và V2 chỉ đúng sau `cases`, `split`, `ledger`. Chạy chuỗi ngay sau deploy, trong giờ ít người dùng; báo kế toán trước.
- **Phiếu chi D13 trên production chưa kiểm**: file `src/v2/modules/debts-flow-garage/scripts/data/garage-commission-reclassify-d13.csv` lấy từ staging. Mã phiếu không có thì `reclassify` bỏ qua và báo; khác số tiền, nội dung hay phiếu dịch vụ thì từ chối. Kế toán xác nhận lại danh sách trước khi ghi.
- **Danh sách kiểm sinh lúc `split`** phản ánh dữ liệu lúc đó. Phiếu chi mới phát sinh trước khi `import` được tính lại lúc nạp (số tiền = hoa hồng còn lại); dòng đã xong thì bỏ qua.
- **Script và `.gitignore`:** `/scripts/*` bị chặn mặc định; ba script của đợt này đã có ngoại lệ và đã commit. Script mới cho production cũng phải thêm ngoại lệ.

## 3. Thứ tự chạy

Chạy trong `erp-api`, luôn truyền file env tường minh (dưới đây là `<env>`, ví dụ `.env.greenway-production`) và `<db>` là tên DB đọc được ở bước 1.
`F="bash src/v2/modules/debts-flow-garage/scripts/fix-garage-commission.sh"` · `S="TS_NODE_TRANSPILE_ONLY=1 node -r ts-node/register -r tsconfig-paths/register"`

Mỗi bước có ⛔: chạy dry-run, báo anh số, anh duyệt, rồi chạy lại đúng lệnh thêm `--apply --confirm=<db>` và các `--expect-*` lấy từ dry-run. Kết quả của `$F` ghi vào `backups/garage-commission/<db>-<thời điểm>/` (gitignored), giữ lại tới khi xong cả đợt.

1. **Kiểm chỉ đọc:**
   - `SELECT current_database();` và phiên bản Postgres; báo tên DB.
   - `$F <env> preflight`: migration chờ, khóa KGara, TK 1543, nội dung chi, số phiếu có hoa hồng theo nhóm. Thoát 3 là bị chặn.
   - `$F <env> migrate` (không `--apply`): danh sách migration chờ.
   - `$S scripts/analyze-cases-garage-money.ts <env>`.
2. **Backup:** `$F <env> backup` (`pg_dump -Fc`, kiểm `pg_restore -l` đủ dữ liệu 9 bảng liên quan) và `sudo -n /usr/local/sbin/liouni-db backup <lane>`. Kiểm thêm `TABLE DATA` của `cases_garage`, `case_lines_garage`, `kgara_cases`, `kgara_case_settlements`.
3. ⛔ **Migration:** `$F <env> migrate --apply --confirm=<db> --expect-pending=<n>`. Runner chạy mọi migration đang chờ, nên phải xem hết danh sách ở bước 1. Code mới cần ít nhất:
   - `20261129090000-add-quote-fields-cases-garage`, `20261129133000-add-data-warnings-cases-garage` (garage; chỉ thêm cột, có `down()`).
   - `20261129123000-add-profile-link-override-users-management` (user, đợt khác; chỉ thêm cột). Thiếu thì truy vấn `users_management` lỗi.
   - `20261129140500-create-company-profile-management` (đợt khác; tạo bảng và chép dữ liệu từ `company_profile`). In phiếu thu chi garage đọc hồ sơ công ty từ bảng này.
   - `20261130100000-add-cases-garage-kgara-commission` (cột `kgara_commission_amount`), `20261130150000-create-commission-settlements-garage` (bảng khoản hoa hồng đã trả). `syncCase` đọc bảng này: thiếu thì đồng bộ phiếu chi lỗi.
   - Quyền `company_profile` (sửa hồ sơ công ty): em không thấy migration trên cấp quyền cho role nào; kiểm role sau khi deploy.
   - Tất cả đã có trên `erp_greenway_staging`.
4. ⛔ **Deploy code mới:** `../.agents/scripts/sync-branch.sh erp-greenway-production --push` (từ `erp-api` và `erp-web`, sau khi `erp-master` đã xanh). Chờ CI xanh, kiểm container chạy đúng commit (staging mất khoảng 1 phút sau khi job báo xong).
5. ⛔ **Đồng bộ lại chi tiết** phiếu `HEADER_STALE`, `NO_DETAIL` còn tồn tại trên KGara. Lưu giá trị trước khi đồng bộ.
6. ⛔ **Cấn trừ đầu kỳ:** `$S scripts/create-legacy-kgara-opening-receipts.ts <env>` (dry-run). Anh duyệt số, rồi thêm `--apply --expect-cases=<n> --expect-total=<số>`. Chỉ áp cho phiếu phát sinh trước 2026-07-01. Script không ghi nếu có phiếu sẽ bị đổi số đang lưu. Staging: 77 phiếu, 83 dòng, 513.700.433.
7. **Chụp mốc:** hash mỗi dòng `cases_garage` (bỏ các cột dự kiến đổi), hash bảng `case_lines_garage` và md5 9 bảng của bước `backup`. Chạy `$F <env> verify` lấy mốc (trước chuỗi, staging: cases-garage `MISMATCH 835`/`UNEXPLAINED 20`, đối soát `MISMATCH 59`). Chụp mốc từng cột bằng `$F <env> source-check --save-baseline=backups/garage-commission/baseline-<db>.json` (chỉ đọc; không ghi đè file đã có).
8. ⛔ **Đổi nội dung phiếu chi D13:** `$F <env> reclassify` → `--apply --confirm=<db> --expect-vouchers=<n> --expect-amount=<số>`. Giữ `reclassify-old-values-<db>.json` (hoàn tác: `reclassify --restore=<file>`). Staging: 2 phiếu, 24.250.800.
9. ⛔ **Backfill cases-garage:** `$F <env> cases` (dry-run). Anh duyệt số phiếu đổi, tổng trước/sau từng cột và cảnh báo. Rồi thêm `--apply` (và `--confirm=<db>` nếu script đòi). Ghi trong một transaction `SERIALIZABLE`; lỗi thì rollback toàn bộ. Giữ file `backups/cases-garage-backfill-old-values-*.json`, rồi chạy thử `$F <env> cases-restore --file=<file>` (không `--apply`): mọi dòng phải là `SAFE`. Staging: 755/768 phiếu đổi, 20 phiếu HH chung 30.053.490. **Ngay sau khi ghi, trước bước 10:** `$F <env> source-check --baseline=<file mốc bước 7>` phải in `BASELINE 0` và `SOURCE 0`. `ledger` đồng bộ lại phiếu nên so mốc sau đó sẽ có lệch. Đồng bộ KGara chạy giữa hai lần cũng gây lệch: đối chiếu từng dòng trước khi đi tiếp.
10. ⛔ **Tự tách hoa hồng (D12):** `$F <env> split` → `--apply --confirm=<db> --expect-inserts=<n> --expect-amount=<số>`. Ghi batch `split-*` (hoàn tác: `revert --batch=<batch>`). Gửi file `danh-sach-kiem-<db>.xlsx` cho kế toán. Staging: 15 khoản, 35.346.370; danh sách 25 dòng.
11. ⛔ **Dựng lại sổ nợ** (thay cho `resync-garage-payable-costs.ts` của bản trước; gồm cả sửa chiết khấu TK521): `$F <env> ledger` (dry-run, tự kiểm khôi phục trong transaction thử). Đọc `ledger-report.json`: thay đổi từng vụ, đặc biệt mọi dòng `RECEIVABLE` (lỗi #17). Anh duyệt, rồi `--apply --confirm=<db> --expect-cases=<n> --expect-payable=<số>`. Giữ `ledger-old-rows-<db>.json` (hoàn tác: `ledger-restore --file=<file>`). Chạy lại dry-run: 0 vụ đổi. Staging: 63 vụ, phải trả 804.606.625 → 756.105.825, phải thu giữ nguyên.
12. **Đối chiếu:** `$F <env> verify` phải in `VERIFY PASS` (hoa hồng `VIOLATIONS 0`; cases-garage `MISMATCH 0`/`UNEXPLAINED 0`; đối soát `MISMATCH 0`/`UNEXPLAINED 0`), rồi `$F <env> source-check` (không `--baseline`) in `SOURCE 0`, và kiểm mục 4.
13. ⛔ **Khi kế toán gửi file** (lặp lại mỗi đợt): `$F <env> import --file=<xlsx>` → `--apply --confirm=<db> --expect-inserts=<n> --expect-amount=<số>`; rồi bước 11 (cờ mới) và bước 12. Dòng bị từ chối: trả file cho kế toán sửa.

### Checklist ngày chạy production (Greenway)

- [ ] Anh duyệt chạy; kế toán biết lịch và không ghi phiếu chi hoa hồng trong lúc chạy.
- [ ] Kế toán xác nhận danh sách phiếu chi D13 của production.
- [ ] Bước 1–2 xong, tên DB đúng, backup kiểm được.
- [ ] Bước 3–4: migration và deploy xong, container đúng commit, Nest khởi động bình thường.
- [ ] Bước 5–7 xong, có mốc.
- [ ] Bước 8–11 theo thứ tự, mỗi bước: dry-run, duyệt, ghi, chạy lại ra 0.
- [ ] Bước 12 `VERIFY PASS`; mục 4 đạt.
- [ ] Gửi danh sách kiểm cho kế toán; ghi kết quả vào plan và AFFiNE `[ERP] Garage KGara` mục 11.

## 4. Điều kiện đạt sau backfill

- [ ] Dry-run chạy lại: 0 phiếu đổi, 0 dòng hạng mục đổi.
- [ ] Cột ngoài danh sách dự kiến không đổi so với mốc bước 7.
- [ ] Field báo giá đầu phiếu và dòng khớp `raw_data`.
- [ ] Ngày của mọi phiếu khớp giờ Việt Nam ở nguồn.
- [ ] `outstanding_amount` bằng `null` ở mọi phiếu chưa hoàn thành.
- [ ] Tổng "còn thu" trên API bằng số tính độc lập; tab Tổng quan khớp tab Phiếu dịch vụ từng tháng.
- [ ] Chênh lệch sổ nợ so mốc được giải thích.
- [ ] Hoa hồng: mọi khoản từ 07/2026 hoặc đã xử lý (`DONE`, `AUTO_SPLIT`) hoặc có trong danh sách kiểm; trước 07 không phát sinh nợ hoa hồng; khoản tự tách không đổi tổng đã trả.
- [ ] Mỗi bước ghi của `$F` chạy lại ra 0 thay đổi.

Staging, lần ghi cuối (`--apply` 07:54 UTC): 292/768 phiếu đổi (`quoteDetail` 136, chỉ key `odometerKm`; `outstandingAmount` 189, đều về `null`); đổi ngoài dự kiến 0; dòng hạng mục không đổi; field báo giá của 735 phiếu và 5.218 dòng khớp nguồn; chạy lại dry-run: 0. Chưa kiểm lại sổ nợ và ngày trong lần này.

## 5. Việc phải xong trước khi chạy production

- [x] **Script khôi phục** `scripts/restore-cases-garage-backfill.ts` (2026-11-30).
- [x] **Diễn tập restore** trên DB tạm bằng dữ liệu staging (2026-11-30, mục 7). Dùng `/usr/lib/postgresql/16/bin/pg_dump` (16.15), không dùng bản mặc định trong `PATH`.
- [x] **Phiên bản PostgreSQL của production**: 16.10 (đọc 2026-12-02), cùng bản diễn tập.
- [x] **Khôi phục sổ nợ phải trả:** bước `ledger-restore` (2026-11-30), diễn tập trên `erp_greenway_test` (4.5.4): khớp md5, từ chối vụ đã đổi sau `ledger`.
- [x] **Đưa các phép đối chiếu ở mục 4 vào script trong repo** (2026-12-01). Đã có `scripts/check-cases-garage-invariants.ts <env>` (task 4.1.2, chỉ đọc): cột lưu = quy tắc, quy tắc từng dòng (gồm còn thu trống khi chưa hoàn thành), dòng tổng, hai tab, phân loại lệch V1. Chạy sau bước 10; đạt khi `MISMATCH 0`, `UNEXPLAINED 0`. Cột ngoài dự kiến so mốc, field báo giá và ngày so dữ liệu gốc KGara: bước `source-check` (`scripts/check-cases-garage-source.ts`, task 4.6.1, API `39976ca9`). Staging chỉ đọc: `SOURCE 0` (768 phiếu, 5.574 dòng; 5.374 dòng khớp được dòng gốc, 200 dòng còn lại trống đúng). So mốc mới thử bằng mốc chụp ngay trước đó (`BASELINE 0`) và mốc sửa giả (bắt đủ 2 chỗ), **chưa thử quanh một lần backfill thật**.
- [x] **Diễn tập chuỗi hoa hồng** (bước 8–13 và mọi hoàn tác) trên bản sao staging ở `erp_greenway_test` (2026-11-30) và chạy thật trên staging (2026-12-01): `VERIFY PASS`.
- [ ] **Diễn tập cả chuỗi mục 3** trên bản sao dữ liệu production (DB tạm, không phải DB production). ⛔ Cần anh duyệt đọc dump production.
- [ ] **Danh sách phiếu chi D13** của production: kế toán xác nhận (tờ hỏi: `../garage-kgara-commission/cau-hoi-ke-toan.md`, mục 1).
- [ ] **Chia lại tiền thu khách/bảo hiểm** (lỗi #10, #17): anh chốt có chấp nhận khi chạy `ledger` không.

## 6. Khôi phục

- Backfill, cách ưu tiên: khôi phục từ file giá trị cũ. Script chỉ ghi các cột backfill đã ghi và `source_snapshot` của `cases_garage`, `case_lines_garage`; **không** hoàn tác migration, đồng bộ chi tiết, cấn trừ đầu kỳ, sổ nợ.
  1. Revert hoặc dừng code mới và đồng bộ trước, nếu không số sẽ được tính lại.
  2. Dry-run: `$S scripts/restore-cases-garage-backfill.ts <env> --file=backups/<file>.json`.
  3. Xem từng dòng `CONFLICT`, `MISSING`. ⛔ Duyệt số dòng sẽ ghi.
  4. Thêm `--apply --expect-cases=<n> --expect-lines=<m>` (production thêm `--confirm=<tên DB>`; `--skip-conflicts` nếu chấp nhận để nguyên dòng xung đột).
  5. Chạy lại dry-run: mọi dòng đã ghi phải là `RESTORED`.
  - File bản cũ (trước 2026-11-30) cần `--allow-unverified`: ghi đè cả thay đổi phát sinh sau backfill, và không khôi phục được dòng chỉ đổi snapshot.
  - File ghi trước khi có cột HH chung (`kgara_commission_amount`) vẫn đọc được: cột này coi là 0. Phiếu hiện có HH chung khác 0 là `CONFLICT`, kể cả khi dùng `--allow-unverified`. Thêm `--skip-conflicts` để khôi phục các phiếu còn lại.
- Backfill, đường lui: restore từ dump vào **DB mới** rồi lấy lại dữ liệu cần thiết. Restore đè cả DB sẽ mất dữ liệu phát sinh sau lúc backup; cách này chưa diễn tập.
- Cấn trừ đầu kỳ: xóa đúng các id trong `backups/legacy-opening-receipts-*.json`.
- Hoa hồng (mỗi lệnh dry-run trước, ghi cần `--apply --confirm=<db>`), hoàn tác theo thứ tự ngược:
  1. Sổ nợ: `$F <env> ledger-restore --file=<ledger-old-rows-<db>.json> --expect-cases=<n>`. Vụ đã đổi sau `ledger` bị từ chối; `--skip-changed` để khôi phục các vụ còn lại.
  2. Khoản tự tách, khoản kế toán: `$F <env> revert --batch=<split-*|import-*> --expect-rows=<n> --expect-amount=<số>` (xóa mềm). Sau đó chạy `ledger` lại.
  3. Phiếu chi D13: `$F <env> reclassify --restore=<reclassify-old-values-<db>.json>`.
  4. `cases-garage`: `$F <env> cases-restore --file=<file>` như trên.
  5. Migration: `down()` (bảng `commission_settlements_garage` mất dữ liệu; chỉ dùng khi đã revert code).
- Revert code: chạy lại backfill của bản code cũ.

Backup staging của lần ghi cuối: `erp-api/backups/20261129T145257-before-odometer-outstanding-erp_greenway_staging.dump`; giá trị cũ: `erp-api/backups/cases-garage-backfill-old-values-2026-11-29T07-54-39-962Z.json`.

## 7. Diễn tập khôi phục 2026-11-30 (DB tạm)

Môi trường: container `postgres:16.10-alpine` tạm trên `elite` (cổng chỉ ở `127.0.0.1`, mạng `bridge`, dữ liệu trong RAM), đã xóa sau khi xong. Dữ liệu từ `erp_greenway_staging` (đọc), dump `erp-api/backups/20261130T104328-restore-rehearsal-erp_greenway_staging.dump`. So bằng số dòng và hash nội dung từng bảng (153 bảng, `TimeZone` UTC).

| Bước | Kết quả |
|---|---|
| `pg_restore --no-owner --no-privileges --exit-on-error` vào DB rỗng | 153/153 bảng khớp nguồn |
| Làm lệch trên DB tạm: cột của 5 phiếu và 3 dòng; chỉ snapshot của 4 phiếu và 2 dòng; rồi backfill `--apply` | file bản 2 lưu 9 phiếu, 5 dòng (gồm 4 phiếu, 2 dòng chỉ đổi snapshot); chỉ 2 bảng đổi |
| Sửa thêm 1 phiếu rồi dry-run | 13 `SAFE`, 1 `CONFLICT` |
| `--apply` thiếu `--skip-conflicts`; khai sai số dòng; file ghi tên DB khác | cả ba bị chặn (exit 2), 0 bảng đổi |
| `--apply --skip-conflicts` | ghi 8 phiếu, 5 dòng; phiếu xung đột giữ nguyên |
| Gỡ xung đột, khôi phục tiếp, dry-run lại | 153/153 bảng giống trước backfill (gồm `updated_at`); mọi dòng `RESTORED` |

Chưa thử: file bản cũ với `--apply`, `--confirm` của DB production, dòng `MISSING` trên DB thật (mới có unit test), dữ liệu production.

## 8. Chuỗi hoa hồng trên staging (2026-11-30 → 2026-12-01)

| Bước | Kết quả |
|---|---|
| `backup` | `erp-api/backups/garage-commission/staging-4.2.2/erp_greenway_staging.dump` (154 bảng) + `liouni-db` `erp_greenway_staging-233308.dump` |
| deploy | API `533e1a07`, web `10866bd7`; 9 bảng liên quan không đổi sau deploy |
| `reclassify` | 2 phiếu, 24.250.800 |
| `cases` | 755/768 phiếu, HH chung 30.053.490 |
| `split` | 15 khoản 35.346.370, batch `split-2026-11-30T17-00-01-675Z`; danh sách kiểm 25 dòng |
| `ledger` | 63 vụ; phải trả 804.606.625 → 756.105.825; phải thu giữ 742.698.650; 5 vụ chia lại tiền thu (lỗi #17); lần hai 0 |
| `verify` | `VERIFY PASS` |
| `import` | không nạp trên staging; kế toán điền file sinh từ production (task 4.2.4). Đã thử trên `erp_greenway_test` (4.5.4) |


## 9. Production, bước 1–2 (2026-12-02, chỉ đọc và backup)

- DB `erp_greenway_production` (`db-dev.liouni.com:5433`), PostgreSQL 16.10. 784 phiếu KGARA_SYNC (585 hoàn thành), 0 nhập tay, 0 sửa đè. 13 phiếu chưa tải chi tiết, 13 phiếu không có dòng hạng mục. Lượt đồng bộ cuối 2026-12-01 14:41 UTC, không lượt nào đang chạy.
- Migration chờ: 7 (`--expect-pending=7`), gồm cả `20261201223900-rename-core-user-preferences` (đổi tên `core_user_preferences` → `user_preferences`, đợt khác). Chạy migration trước deploy thì code cũ lỗi phần preferences tới khi deploy xong.
- Phiếu chi hoa hồng (6.1, 6.2, 6.3, 12): 0. Danh sách D13 của staging không có trên production.
- HH chung trên phiếu hoàn thành: 20 phiếu, 30.053.490 (01–10/2026). Chi phí, lãi V1 đổi đúng số này ngay khi deploy.
- Phiếu thu chi: V1 831, V2 35. Sổ nợ: phải thu 248 dòng 857.005.004; phải trả 173 dòng 902.728.483.
- Backup: `liouni-db` `/opt/backups/erp-infra/erp_greenway_production/2026-12-02/erp_greenway_production-010957.dump` (14,6 MB); `$F backup` `erp-api/backups/garage-commission/erp_greenway_production-2026-12-02T01-10-12-253Z/` (138 bảng có dữ liệu, đủ 9 bảng garage; xem lỗi #19).
- Quyết định của anh (2026-12-02): bỏ diễn tập trên bản sao production, chấp nhận lỗi #17 (bước `ledger` có thể phân bổ lại phiếu thu khách và bảo hiểm).
- Bước 2: migration 7/7 đạt (`--confirm=erp_greenway_production --expect-pending=7`). Sync `erp-greenway-production`: API `49891cf5`, web `56152f57`; CI xanh, container healthy đúng 2 commit này (01:20 UTC).
- Lưu ý CI: bước deploy API gọi Komodo bất đồng bộ, kiểm health trúng container cũ nên báo xanh trước khi image mới chạy. Phải tự kiểm `docker ps` đúng tag.
- Bất biến sau deploy (chỉ đọc): `MISMATCH 23057`, `UNEXPLAINED 161`. Đây là số trước backfill (cột lưu của 784 phiếu chưa tính theo `rules/`); bước 9–12 phải đưa về 0/0.
- Bước 5 (anh duyệt, 01:26–01:28 UTC): đồng bộ lại chi tiết 19 phiếu `HEADER_STALE` còn hiệu lực bằng `src/kgara-api-core/scripts/sync-branch-period.ts --cases-file` (MAIN/GR 12, OJ/GN 7), 19/19 đạt. Bỏ qua 15 phiếu KGara đã xóa (13 `NO_DETAIL`, 2 `HEADER_STALE`). Sau đồng bộ: 0 phiếu còn hiệu lực có `NO_DETAIL`/`HEADER_STALE`; tổng thanh toán 19 phiếu 529.055.112 → 549.874.285; dòng hạng mục 212 → 270; cấn trừ không đổi (không gặp lỗi #17). Sổ nợ 19 phiếu: phải thu 171.505.000 → 176.126.960 (thêm 1 dòng bảo hiểm `GR-PDV2611-0035`); phải trả 107.226.700 → 100.546.700 (thêm 2 dòng môi giới `GR-PDV2609-0048`, `GR-PDV2611-0024`). Giá trị cũ: `erp-api/backups/20261202-before-detail-sync-19-cases-erp_greenway_production.jsonl`.
- Bước 6 (anh duyệt, 01:30 UTC): cấn trừ đầu kỳ 77 phiếu, 83 dòng, 513.700.433 (KH 75 dòng 484.707.713; BH 8 dòng 28.992.720), khớp staging. Gồm phiếu đã hủy `GR-PDV2601-0009` (1.200.000). Số đang lưu bị đổi: 0. Chạy lại dry-run: 0 dòng cần tạo, `HAS_RECEIPT` 84. Id đã chèn: `erp-api/backups/legacy-opening-receipts-2026-12-02T01-30-05-964Z.json`.
- Bước 7 (chỉ đọc, 01:33–01:35 UTC): `verify` = `VERIFY FAIL` như dự kiến (hoa hồng `VIOLATIONS 0`; cases-garage `MISMATCH 22111`/`UNEXPLAINED 138`; đối soát `MISMATCH 0`/`UNEXPLAINED 0`). Mốc cột: `erp-api/backups/garage-commission/baseline-erp_greenway_production.json` (784 phiếu, 5694 dòng). Hash dòng và md5 9 bảng: `erp-api/backups/garage-commission/step7-hash-erp_greenway_production-20261202.jsonl`.
- Bước 8 dry-run: phiếu chi D13 có trên production (khác ghi nhận ở bước 1, vì bước 1 đếm theo nội dung 6.x/12 còn D13 đang là "5. HH Bán hàng"): `PC-GARA-261103-335` (GR-PDV2610-0001, 21.875.000) và `PC-GARA-261125-699` (GR-PDV2611-0022, 2.375.800), đều `CHANGE`. Cờ: `--expect-vouchers=2 --expect-amount=24250800`.
- Bước 8 (anh duyệt, 01:38 UTC): đổi nội dung 2 phiếu chi D13 sang "6.1. HH môi giới", 24.250.800. Chạy lại dry-run: 2 `ALREADY`. Giá trị cũ: `erp-api/backups/garage-commission/erp_greenway_production-2026-12-02T01-38-09-400Z/reclassify-old-values-erp_greenway_production.json`.
- Bước 9 dry-run: 765/784 phiếu đổi, 5259 dòng hạng mục đổi. Còn thu 7.102.499.923 → 2.509.820.047 (187 phiếu); doanh thu 7.186.655.130 → 5.226.023.408 (248); chi phí 3.074.288.648 → 3.033.979.632 (255); lãi 4.112.366.482 → 2.192.043.776 (208); HH chung 0 → 30.053.490 (20). Cảnh báo lưu: NO_DETAIL 13, HEADER_STALE 2 (cả 15 là phiếu KGara đã xóa), COST_MISSING 19, SUPPORT_PENDING 7, COST_MISMATCH 5, COMMISSION_LEDGER_MISMATCH 1, COMMISSION_DUPLICATE 1.
- Bước 9 (anh duyệt, 01:43 UTC): ghi 765 phiếu, 5424 dòng (gồm dòng chỉ đổi snapshot). Ngay sau ghi: `source-check --baseline` → `BASELINE 0`, `SOURCE 0`; `cases-restore` dry-run: 765 + 5424 dòng đều `SAFE`; bất biến cases-garage `MISMATCH 0`/`UNEXPLAINED 0`. Giá trị cũ: `erp-api/backups/cases-garage-backfill-old-values-2026-12-02T01-43-22-733Z.json`.
- Bước 10 dry-run: 105 vụ có hoa hồng. `AUTO_SPLIT` 15 vụ môi giới, 35.346.370 (khớp staging); `REVIEW` 28 vụ (HH chung 7, vụ 3, môi giới 18); `DONE` 2 (D13); trước mốc 70. Danh sách kiểm 28 dòng: `erp-api/backups/garage-commission/erp_greenway_production-2026-12-02T01-56-16-554Z/danh-sach-kiem-erp_greenway_production.xlsx`. Cờ: `--expect-inserts=15 --expect-amount=35346370`.
- Bước 10 (anh duyệt, 01:58 UTC): batch `split-2026-12-02T01-57-53-356Z`, 15 khoản, 35.346.370. Chạy lại dry-run: 0 cần ghi (đã có 15). Danh sách kiểm 28 dòng: `erp-api/backups/garage-commission/erp_greenway_production-2026-12-02T01-57-53-356Z/danh-sach-kiem-erp_greenway_production.xlsx`.
- Bước 11 dry-run: 66 vụ đổi (66 dòng phải trả nhà cung cấp giảm, 33 dòng nợ môi giới mới), phân bổ thêm ròng 47. Phải thu còn lại (từ 2026-07-01) 860.876.964 giữ nguyên, **0 dòng `RECEIVABLE` đổi** (không gặp lỗi #17). Phải trả còn lại 896.048.483 → 853.452.933. Nợ môi giới sau dựng: 35 dòng, gốc 110.489.945, đã trả 59.597.170, còn 50.892.775. Tự kiểm khôi phục 66/66. Cờ: `--expect-cases=66 --expect-payable=853452933`.
- Bước 11 (anh duyệt, 02:06 UTC): ghi 66 vụ; phải trả còn lại (từ 2026-07-01) 896.048.483 → 853.452.933, phải thu giữ nguyên 860.876.964. Chạy lại dry-run: 0 vụ đổi. Dòng nợ cũ: `erp-api/backups/garage-commission/erp_greenway_production-2026-12-02T02-06-43-232Z/ledger-old-rows-erp_greenway_production.json`.
- Bước 12 (chỉ đọc, 02:08 UTC): **`VERIFY PASS`** (hoa hồng `VIOLATIONS 0`; cases-garage `MISMATCH 0`/`UNEXPLAINED 0`; đối soát `MISMATCH 0`/`UNEXPLAINED 0`); `source-check` → `SOURCE 0`. Mục 4: `cases` dry-run 0 phiếu, 0 dòng; `outstanding_amount` null ở mọi phiếu chưa hoàn thành (CANCELLED 88, IN_PROGRESS 26, QUOTED 85), có ở 585/585 phiếu hoàn thành; 0 dòng nợ hoa hồng trước 07/2026; `reclassify`, `split`, `ledger` chạy lại đều 0 thay đổi. Sổ nợ toàn bộ sau chuỗi: phải thu 253 dòng, còn 860.876.964; phải trả 211 dòng, còn 858.259.333.
- Còn lại (duyệt riêng): nạp bù phiếu thu chi V1 sang `cashflow_vouchers_garage`, tính lại cảnh báo `SUPPORT_PENDING`; kế toán xử lý danh sách kiểm 28 dòng (bước 13 khi có file).
- Nạp bù phiếu thu chi (anh duyệt "bám theo thực tế V1", 02:20–02:32 UTC): backup trước `liouni-db` `/opt/backups/erp-infra/erp_greenway_production/2026-12-02/erp_greenway_production-021736.dump`. `backfill-cashflow-vouchers-garage.ts --apply --confirm=erp_greenway_production`: chiếu 798/798 phiếu (chi 156 đã chi + 36 chờ chi; thu 276 đã thu gồm 205 trạng thái trống, 292 dự thu, 38 hủy), 0 lỗi; đối chiếu lại 0 thiếu, 0 lệch. Sau đó `VERIFY PASS`; `cases` dry-run 0 phiếu đổi (cảnh báo giữ nguyên, `SUPPORT_PENDING` 7 đã đúng từ bước 9 nên **không cần tính lại**); `ledger` dry-run 0 vụ đổi.
- Phiếu V1 nghi ngờ (chỉ đọc, 195 dòng): `erp-api/backups/cashflow-voucher-suspects-erp_greenway_production-20261202.csv`. Thu trùng 2; phiếu chi bằng tổng phải thu 5 (`MIG-` 05/09); thu vượt phải thu 62 phiếu / 29 phiếu DV (39 phiếu `MIG-`); thu trên phiếu DV đã hủy 2 (`GR-PDV2607-0018`); không gắn phiếu DV 79. Anh chọn hiển thị cảnh báo trên V2 (plan riêng). Đã làm 2026-12-02 (plan `../cases-garage-voucher-warnings/implementation_plan.md`): 4 mã `SUSPECT_VOUCHER_*`, đối chiếu chỉ đọc trên production: 1 / 5 / 29 / 1 phiếu DV, SQL lọc khớp hàm thuần, 67 phiếu thu chi có badge. Đã deploy production 05:02–05:12 UTC (backup trước `erp_greenway_production-050230.dump`, api `055a318a`, web `e6c287fb`); API production khớp 1 / 5 / 29 / 1.
- Vá lỗi #20 (anh duyệt, 04:20–04:27 UTC): backup trước `/opt/backups/erp-infra/erp_greenway_production/2026-12-02/erp_greenway_production-042014.dump`. Sync API `6d40860d` (gồm 5 migration khác đợt, lỗi #21; `employees_management` có 0 dòng nên xóa cột `branch_id` không mất dữ liệu). Container healthy đúng commit; endpoint trả 200 với `ai-test-admin`.
- Tối ưu cảnh báo và khớp số dashboard công nợ V1, đợt 1 (KINDU-2740, anh duyệt, 05:57–06:05 UTC). Backup trước `erp_greenway_production-055734.dump`, không có migration; api `03923bbd`, web `51e8cd8f`.
  - SQL lọc `SUSPECT_PAYMENT_EQUALS_RECEIVABLE` lọc ứng viên trước (`OFFSET 0`). Kết quả cũ và mới giống hệt (5 phiếu). Riêng truy vấn DB: sắp theo cảnh báo 1,56 s → 0,11 s.
  - Thanh tiến độ phải thu (`/stats`) bỏ vụ `exclude_from_debt`: đã thu 1.844.973.538 → 1.788.990.262, khớp thẻ (66,5%).
  - Thẻ có thêm ghi chú: thu dư 76.125.960 (19 phiếu), trả dư 5.643.360 (5 phiếu).
- Thanh phải trả khớp hẳn thẻ, đợt 2 (KINDU-2748, anh duyệt, 07:37–07:45 UTC). Backup trước `erp_greenway_production-073739.dump`, không có migration; api `5d356824`, web `86e6c802`.
  - `/stats` tính phải trả theo từng phiếu bằng `loadDebtPayableBuckets`, cùng công thức thẻ: bỏ HH chung, bỏ phiếu chi phí 0, không bù phần trả dư. Phiếu chi phí 0 có 5.350.000 đã chi.
  - Thanh trước: 1.552.754.756 / 605.345.253 / 930.833.623 / 39,4%.
  - Thanh sau, bằng thẻ: 1.536.178.876 / 599.995.253 / 941.826.983 / 39,1%.
  - Phải thu, thanh bằng thẻ: 2.688.807.946 / 1.788.990.262 / 975.943.644 / 66,5%.
  - Cột `cost` (dùng cho lãi gộp) không đổi.
