# Dọn URL v2 và mở drawer theo URL ở garage-cashflow-v2 (erp-web)

Repo `erp/erp-web`, nhánh `erp-master`. Không đổi DB, API.
Track: N/A (đã là v2) · Structure: /erp-ui-structure · Plane: KINDU-3563 (task KINDU-3564 đến 3573), tìm "URL drawer garage" chưa thấy tiền lệ

## Context
- Filter bảng v2 ghi JSON lên URL nên ra `cases.cf=%7B%22statusName%22...`.
- `groupBy`, `debts.scope`, `open` còn dính lại khi đổi tab.
- Drawer ở `garage-cashflow-v2` chỉ nằm trong `useState`: F5 mất, Back không đóng, không gửi link được.

## Kết quả mong muốn
```
garage-cases-v2?tab=cases&cases.cf=statusName:Kết+thúc&open=<id>
garage-cashflow-v2?tab=vouchers&open=<voucherId>
garage-cashflow-v2?tab=receivable&group=RECEIVABLE:vehicle:<key>&groupLabel=<nhãn>
garage-cashflow-v2?tab=debts-overview&horizon=<mốc>
```
(Chữ tiếng Việt hiện đúng trên thanh địa chỉ; khi copy trình duyệt vẫn percent-encode.)

## Tiêu chí chấp nhận
- AC-1: `cf/cs/co/dr` ghi dạng gọn cho mọi bảng v2.
- AC-2: link và preset JSON cũ vẫn đọc được, preset cũ vẫn được đánh dấu đang chọn.
- AC-3: đổi tab không mang theo `open/group/horizon`; `groupBy`, `debts.scope` chỉ có ở tab công nợ và được khôi phục khi quay lại.
- AC-4: xem phiếu, nhóm công nợ, mốc tuổi nợ: F5 giữ nguyên, Back đóng, copy link mở được.
- AC-5: form tạo/sửa đang nhập không bị Back đóng mất.

## Thiết kế
**Codec** (file mới `shared/utils/v2TableUrlCodec.ts`): một ngữ pháp chung `cột:v1,v2;cột2:v3`.
- `cf` = danh sách giá trị; `cs` = chữ tìm; `co` = `op,value[,valueTo]`; `dr` = `from,to`.
- Ký tự `, ; : *` trong giá trị được thoát bằng `*` (URLSearchParams không mã hoá `*`).
- Chuỗi bắt đầu bằng `{` thì đọc theo JSON cũ.
- `updateV2SearchParams` (`shared/utils/v2Url.ts`) trả `%3A %2C %3B` về `: , ;`.

**Drawer theo URL**: theo mẫu sẵn của `useGarageCaseOpenParam` (mở bằng push, đóng bằng replace).
- Phiếu: chỉ chế độ xem nằm trên URL (`open`). Tạo/sửa và `preset` giữ trong state, được ưu tiên hơn URL, nên Back không làm mất form (AC-5).
- Công nợ: `group`, `groupLabel`, `horizon`. Giá trị sai thì bỏ qua. Không có quyền công nợ thì không render overlay (như hiện tại).
- Đổi `groupBy` thì xoá `group`, `horizon`.

## Task (đường dẫn tính từ `src/v2`)
| Task | Việc | File | AC |
|---|---|---|---|
| 1.1.1 | Codec gọn + đọc JSON cũ, kèm test round-trip (có ký tự đặc biệt, tiếng Việt) | `shared/utils/v2TableUrlCodec.ts` (mới), `v2TableUrl.ts` | 1, 2 |
| 1.1.2 | Giữ `: , ;` không mã hoá | `shared/utils/v2Url.ts` | 1 |
| 1.1.3 | So preset sau khi chuẩn hoá cả hai vế; cập nhật test đang kỳ vọng JSON | `v2-standard-table/utils/v2FilterPresets.ts` | 2 |
| 1.2.1 | Đổi tab thì xoá param overlay; thêm tuỳ chọn khai báo param chỉ thuộc một nhóm tab (cất/khôi phục) | `shared/hooks/useV2ModuleTabState.ts`, `V2ModulePage` | 3 |
| 1.2.2 | Khai báo `groupBy`, `debts.scope` thuộc 3 tab công nợ | `GarageCashflowListPage.tsx` và extension | 3 |
| 3.1.1 | `drawer` suy ra từ state tạo/sửa, nếu không có thì từ `?open=` | `cashflow-vouchers-garage/.../GarageCashflowListPage.hook.ts` | 4, 5 |
| 3.2.1 | Hook mới đọc/ghi `group`, `groupLabel`, `horizon` | `debts-garage/pages/garage-debts-list/useGarageDebtsDrawerParams.ts` | 4 |
| 3.2.2 | Thay `useState` bằng hook trên | `GarageDebtsListPage.hook.ts` | 4 |
| 4.1.1 | Cập nhật Module Skill `cashflow-vouchers-garage`, `debts-garage`, `v2-foundation` | `.agents/skills/modules/` | |
| 4.1.2 | Commit, pull --rebase, push `github-industries erp-master`, chờ CI xanh | | |

## Verification
- Từng task: `bunx vitest related <file> --run` và `bunx tsc --noEmit`.
- Test mới: codec, tab state, mở/đóng drawer phiếu và công nợ (deep link, Back, form sửa không bị đóng).
- Chạy tay trên dev server: mở link JSON cũ, lọc trạng thái, F5 và Back ở cả 4 loại drawer.

## Ngoài phạm vi
- Sau khi đóng drawer bằng nút X, bấm Back lần đầu không đổi gì (hành vi sẵn có ở cases).
- Param dính khi chuyển giữa các trang ở shell v1 (`tabHelpers.ts`).
- `tab` vẫn luôn ghi trên URL.

Rollback: revert commit. Link dạng gọn sẽ không đọc được ở bản cũ (chỉ mất filter, không lỗi trang).
