# Thanh mục lục phiếu: gọn, khớp theme, tone chung toàn app (erp-web)

Track: T1 | Structure: /erp-ui-structure + /standardize-drawer | Consistency Check: đạt
Plane: KINDU-3210 (task KINDU-3211 → 3221), liên kết KINDU-3200

## 🔎 Tiền lệ trên Plane
- KINDU-3186 (Done): ra đời `V2SectionNav`. KINDU-3200 (Done): dòng chữ + 4 trạng thái. Quyết định: tạo mới có liên kết.

## 📝 Spec
- AC-1: 5 mục vừa ở 1600px; 390px tự thu gọn.
- AC-2: badge, progress, mục lục dùng chung token theme (`v2Tone`), không màu viết cứng.
- AC-3: vạch nối, pill đang xem, hover/focus/chạm, vòng tiến độ, ô tổng kết bấm tới lỗi, bàn phím.
- AC-4: shared, chỉ atom V2, có test và story.

| AC | Task | Verification |
| :--- | :--- | :--- |
| AC-1 | 3.1.4, 3.1.6, 3.2.2 | E2E H12, H13 |
| AC-2 | 3.1.1, 3.1.3 | `v2Tone.test.ts`, E2E H14 |
| AC-3 | 3.1.3–3.1.5, 3.2.1 | `V2SectionNav.parts.test.tsx`, E2E H10, H14 |
| AC-4 | 3.1.2–3.1.6 | stories, lint, size |

## 📋 Task
- [x] 3.1.1 `v2Tone.ts`; `V2Badge` success/warning/pro và `V2Progress` dùng tone
- [x] 3.1.2 `V2Progress size="hairline"`
- [x] 3.1.3 Vòng tiến độ (SVG), ✓, !, đang xem `primary`; keyframe `v2-ring` dùng `--destructive`
- [x] 3.1.4 Mục: `shortLabel`, `V2Text`, vạch nối `V2Divider`, 44px mobile, bàn phím
- [x] 3.1.5 Thanh: bỏ tiêu đề, pill trượt, `V2Progress` mảnh, ô tổng kết
- [x] 3.1.6 Tự thu gọn + story (AutoCompact, ClassicDark, GoogleDark, Mobile)
- [x] 3.2.1 Core: `progress` trong trạng thái nhóm
- [x] 3.2.2 Module: `shortLabel` + `progress` (tạo, sửa, xem)
- [x] 4.1.1 type:check, eslint, prettier, `bun run test` 953 file / 4507 test PASS
- [x] 4.1.2 E2E `garage-cashflow-v2` 34/34 PASS, `garage-cashflow-splits` 8/8 PASS
- [x] 4.2.1 Knowledge sync + `/sync-agents`

## ⏸️ Session Checkpoint
- **Active Task**: `None` (xong, chưa commit)
