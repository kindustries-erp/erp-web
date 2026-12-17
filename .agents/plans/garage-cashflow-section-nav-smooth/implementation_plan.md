# Mục lục phiếu: pill trượt không giật, bo góc rounded-md, kiểm thanh tiến độ (erp-web)

Track: T1 | Structure: /erp-ui-structure + /standardize-drawer | Consistency Check: đạt
Plane: KINDU-3240 (task KINDU-3241 → 3246), bắt đầu sau KINDU-3210

## 🔎 Tiền lệ trên Plane
- KINDU-3186, KINDU-3200, KINDU-3210 (Done): `V2SectionNav`. Quyết định: tạo mới có liên kết.

## Nguyên nhân
- Bấm mục: `jump` đặt mục mới, nhưng `scrollIntoView` mượt phát nhiều sự kiện cuộn; mỗi sự kiện dò lại vị trí và trả mục đang xem về mục cũ/mục trung gian cho tới khi cuộn xong.
- Pill đổi `left/top/width/height` trong 300ms nên trình duyệt tính lại bố cục từng khung hình.

## 📝 Spec
- AC-1: bấm mục bất kỳ, mục đang xem đi thẳng sang mục mới, không quay về mục cũ.
- AC-2: pill, nút mục, ô tổng kết bo 8px (`rounded-md`) như nút/badge của app.
- AC-3: vạch tiến độ chạy đúng theo cuộn (0 → 50% → 100%) và chỉ dài bằng dải bước.

| AC | Task | Verification |
| :--- | :--- | :--- |
| AC-1 | 3.1.1 | `v2SectionNav.lock.test.ts`, `V2SectionNav.test.tsx`, E2E H15 |
| AC-2 | 3.1.2, 3.1.3 | `V2SectionNav.parts.test.tsx`, E2E H17 |
| AC-3 | 3.1.3 | `V2SectionNav.parts.test.tsx`, E2E H16, F1 |

## 📋 Task
- [x] 3.1.1 `createV2SectionLock` (`v2SectionNav.lock.ts`): khóa khi bấm, mở khi `scrollend` / hết cuộn 120ms / 1,2s / người dùng tự cuộn
- [x] 3.1.2 Pill `translate3d`, 220ms, lần đầu không hiệu ứng, `rounded-md`
- [x] 3.1.3 Nút mục và ô tổng kết `rounded-md`; vạch tiến độ cùng cột với dải bước
- [x] 4.1.1 type:check, eslint, prettier, `bun run test` 954 file / 4514 test PASS
- [x] 4.1.2 E2E `garage-cashflow-v2` 37/37 PASS (H15 `info>note`, H16 0/0.5/1 dài 684px = dải, H17 8px)
- [x] 4.2.1 Knowledge sync + `/sync-agents`

## ⏸️ Session Checkpoint
- **Active Task**: `None` (xong, chưa commit)
