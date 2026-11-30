# Backfill production cho cases-garage V2: kinh nghiệm từ staging

Nguồn: các lần chạy trên `erp_greenway_staging` ngày 2026-11-29. **Chưa chạy và chưa đọc gì trên production.**
Phần khôi phục đã diễn tập ngày 2026-11-30 trên DB tạm (mục 7). **Chưa sẵn sàng cho production**: còn việc mở ở mục 5. Mỗi bước ghi đều cần anh duyệt riêng.
Số liệu staging chỉ để tham khảo, không dùng làm số mong đợi cho production.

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
| 9 | Sổ nợ phải trả còn tính chiết khấu TK521 vào chi phí (staging: 25 phiếu, 31.538.900) | Deploy code mới rồi chạy `resync-garage-payable-costs.ts` (dry-run, duyệt, `--apply --expect-cases=<n>`) |
| 10 | Chạy thử bằng `syncCase` chia lại luôn tiền thu của 5 phiếu bảo hiểm (phân bổ tạo trước khi đổi quy tắc chia ở commit `5ab6f33c`) | Script phải trả chỉ gọi `projectCase`. Phân bổ cũ vẫn sẽ bị chia lại ở lần V1 đồng bộ kế tiếp của phiếu; xử lý riêng, có duyệt |
| 12 | File giá trị cũ bản đầu chỉ lưu dòng có **cột** đổi, trong khi backfill gộp khóa vào `source_snapshot` ở mọi dòng; không ghi tên DB và giá trị sau backfill (sửa 2026-11-30) | Chỉ chạy production bằng code đã có định dạng bản 2. Hai file staging ngày 2026-11-29 là bản cũ |
| 11 | Watcher `nest start -b swc --watch` không build file mới, API local tắt | Sau khi thêm file, kiểm API còn chạy; không thì khởi động lại watcher |

## 2. Cạm bẫy riêng của production

- **Chốt `--confirm` có thể không bật.** `isProduction` chỉ đúng khi tên DB hoặc tên file env chứa chữ `production`. DB production tên khác, hoặc file `.env` trần trỏ production, thì `--apply` ghi luôn. Luôn đọc dòng `DB :` và `current_database()` của dry-run rồi mới thêm `--apply`.
- **Thứ tự deploy.** Code mới cần cột mới, nên migration chạy trước code. Code cũ còn chạy thì mỗi lần đồng bộ ghi lại số theo cách cũ, nên backfill chạy **sau** khi deploy xong.
- **Trạng thái production chưa biết:** có đủ bảng garage v2 chưa, còn migration nào đang chờ, số phiếu, phiếu nhập tay, field sửa đè. Staging có 0 phiếu nhập tay và 0 field sửa đè, nên hai đường này **chưa được thử trên dữ liệu thật**.
- **Bản sao DB trùng tên.** Script khôi phục chỉ so tên DB. File sinh từ bản sao (diễn tập) mang cùng tên DB với bản gốc và sẽ lọt qua chốt này. Chuyển file diễn tập ra khỏi `backups/` ngay rồi xóa; trước khi khôi phục, kiểm giờ tạo file khớp lần backfill thật và dòng `DB :` đúng host.
- **File giá trị cũ không chứng minh đã commit.** Script ghi file trước `COMMIT`. Chỉ tin khi thấy dòng `Đã ghi (một transaction).` Giờ trong tên file là UTC.
- **Script và `.gitignore`:** `/scripts/*` bị chặn mặc định; ba script của đợt này đã có ngoại lệ và đã commit. Script mới cho production cũng phải thêm ngoại lệ.

## 3. Thứ tự chạy

Chạy trong `erp-api`, luôn truyền file env tường minh (dưới đây là `<env>`).
`S="TS_NODE_TRANSPILE_ONLY=1 node -r ts-node/register -r tsconfig-paths/register"`

1. **Kiểm chỉ đọc:** `SELECT current_database();`, báo tên DB. `bun run migration:show` (kiểm trước nó đọc file env nào). `$S scripts/analyze-cases-garage-money.ts <env>`.
2. **Backup:** `pg_dump -Fc` vào `backups/`, mật khẩu truyền qua `PG*` env, không in ra. Kiểm `pg_restore -l` thấy `TABLE DATA` của `cases_garage`, `case_lines_garage`, `kgara_cases`, `kgara_case_settlements`.
3. ⛔ **Migration:** runner chạy mọi migration đang chờ, nên phải xem hết danh sách ở bước 1. Tính đến 2026-11-29 code mới cần ít nhất:
   - `20261129090000-add-quote-fields-cases-garage`, `20261129133000-add-data-warnings-cases-garage` (garage; chỉ thêm cột, có `down()`).
   - `20261129123000-add-profile-link-override-users-management` (user, đợt khác; chỉ thêm cột). Thiếu thì truy vấn `users_management` lỗi.
   - `20261129140500-create-company-profile-management` (đợt khác; tạo bảng và chép dữ liệu từ `company_profile`). In phiếu thu chi garage đọc hồ sơ công ty từ bảng này.
   - Quyền `company_profile` (sửa hồ sơ công ty): em không thấy migration trên cấp quyền cho role nào; kiểm role sau khi deploy.
   - Cả bốn đã có trên `erp_greenway_staging` (kiểm 2026-11-29).
4. ⛔ **Deploy code mới.**
5. ⛔ **Đồng bộ lại chi tiết** phiếu `HEADER_STALE`, `NO_DETAIL` còn tồn tại trên KGara. Lưu giá trị trước khi đồng bộ.
6. ⛔ **Cấn trừ đầu kỳ:** `$S scripts/create-legacy-kgara-opening-receipts.ts <env>` (dry-run). Anh duyệt số, rồi thêm `--apply --expect-cases=<n> --expect-total=<số>`. Chỉ áp cho phiếu phát sinh trước 2026-07-01. Script không ghi nếu có phiếu sẽ bị đổi số đang lưu. Xem mục "Đã có cấn trừ nhưng KGara ghi thu nhiều hơn ERP". Staging: 77 phiếu, 83 dòng, 513.700.433.
7. **Chụp mốc:** hash mỗi dòng `cases_garage` (bỏ các cột dự kiến đổi) và hash bảng `case_lines_garage`. Chạy `reconcile-garage-debts-ledger.ts` lấy mốc sổ nợ.
8. ⛔ **Backfill:** `$S scripts/backfill-cases-garage-quote-fields.ts <env>` (dry-run). Anh duyệt số phiếu đổi, tổng trước/sau từng cột và cảnh báo. Rồi thêm `--apply` (và `--confirm=<tên DB>` nếu script đòi). Ghi trong một transaction `SERIALIZABLE`; lỗi thì rollback toàn bộ. Giữ file `backups/cases-garage-backfill-old-values-*.json`, rồi chạy thử script khôi phục (mục 6, không `--apply`): mọi dòng phải là `SAFE`.
9. ⛔ **Sổ nợ phải trả** (sau backfill, vì phân tích công nợ đọc `cases_garage.cost`): `$S src/v2/modules/debts-flow-garage/scripts/resync-garage-payable-costs.ts <env> --out=<file>` (dry-run). Anh duyệt danh sách, rồi `--apply --expect-cases=<n>`. File dòng cũ: `backups/garage-payable-old-rows-*.json` (chưa có script khôi phục). Đối chiếu: `reconcile-garage-debts-ledger.ts` phải in `MISMATCH 0` (sổ nợ = v2) và `UNEXPLAINED 0` (lệch V1 phải trả chỉ do chiết khấu TK521 và hệ quả của nó).
10. **Đối chiếu** theo mục 4.

## 4. Điều kiện đạt sau backfill

- [ ] Dry-run chạy lại: 0 phiếu đổi, 0 dòng hạng mục đổi.
- [ ] Cột ngoài danh sách dự kiến không đổi so với mốc bước 7.
- [ ] Field báo giá đầu phiếu và dòng khớp `raw_data`.
- [ ] Ngày của mọi phiếu khớp giờ Việt Nam ở nguồn.
- [ ] `outstanding_amount` bằng `null` ở mọi phiếu chưa hoàn thành.
- [ ] Tổng "còn thu" trên API bằng số tính độc lập; tab Tổng quan khớp tab Phiếu dịch vụ từng tháng.
- [ ] Chênh lệch sổ nợ so mốc được giải thích.

Staging, lần ghi cuối (`--apply` 07:54 UTC): 292/768 phiếu đổi (`quoteDetail` 136, chỉ key `odometerKm`; `outstandingAmount` 189, đều về `null`); đổi ngoài dự kiến 0; dòng hạng mục không đổi; field báo giá của 735 phiếu và 5.218 dòng khớp nguồn; chạy lại dry-run: 0. Chưa kiểm lại sổ nợ và ngày trong lần này.

## 5. Việc phải xong trước khi chạy production

- [x] **Script khôi phục** `scripts/restore-cases-garage-backfill.ts` (2026-11-30).
- [x] **Diễn tập restore** trên DB tạm bằng dữ liệu staging (2026-11-30, mục 7). Dùng `/usr/lib/postgresql/16/bin/pg_dump` (16.15), không dùng bản mặc định trong `PATH`.
- [ ] **Phiên bản PostgreSQL của production** chưa kiểm. Khác bản 16 thì chọn lại `pg_dump` và image diễn tập.
- [ ] **Khôi phục sổ nợ phải trả** (bước 9) từ `garage-payable-old-rows-*.json`: chưa có script.
- [ ] **Đưa các phép đối chiếu ở mục 4 vào script trong repo.** Đã có `scripts/check-cases-garage-invariants.ts <env>` (task 4.1.2, chỉ đọc): cột lưu = quy tắc, quy tắc từng dòng (gồm còn thu trống khi chưa hoàn thành), dòng tổng, hai tab, phân loại lệch V1. Chạy sau bước 10; đạt khi `MISMATCH 0`, `UNEXPLAINED 0`. **Còn thiếu:** cột ngoài dự kiến so mốc, field báo giá và ngày so `raw_data`.
- [ ] **Diễn tập cả chuỗi mục 3** trên bản sao dữ liệu production.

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
