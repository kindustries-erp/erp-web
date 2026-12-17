import { describe, expect, it } from "vitest";
import type { ReceptionCheckSection } from "@/v2/core/vehicle-receptions";
import {
  groupLocalPhotos,
  toLocalPhoto,
  withLocalPhotoIds,
} from "./NewReceptionDraft.helper";

const file = (name: string) => new File(["x"], name, { type: "image/jpeg" });

describe("NewReceptionDraft.helper", () => {
  it("toLocalPhoto tạo id local duy nhất và giữ tên file", () => {
    const a = toLocalPhoto("FRONT", file("a.jpg"), null);
    const b = toLocalPhoto("FRONT", file("b.jpg"), "draft-1");
    expect(a.photo.id).not.toBe(b.photo.id);
    expect(a.photo.id).toMatch(/^local-/);
    expect(b.photo.checkId).toBe("draft-1");
    expect(b.photo.fileName).toBe("b.jpg");
  });

  it("groupLocalPhotos gom theo góc + hạng mục thật", () => {
    const queue = [
      toLocalPhoto("FRONT", file("1.jpg"), null),
      toLocalPhoto("FRONT", file("2.jpg"), null),
      toLocalPhoto("OTHER", file("3.jpg"), "draft-1"),
    ];
    const groups = groupLocalPhotos(queue, { "draft-1": "real-1" });
    expect(groups).toHaveLength(2);
    expect(groups[0]).toMatchObject({ angle: "FRONT", checkId: undefined });
    expect(groups[0].files).toHaveLength(2);
    expect(groups[1]).toMatchObject({ angle: "OTHER", checkId: "real-1" });
  });

  it("withLocalPhotoIds gắn ảnh đã chọn vào đúng hạng mục", () => {
    const sections = [
      {
        items: [
          { id: "draft-1", photoIds: [] },
          { id: "draft-2", photoIds: [] },
        ],
      },
    ] as unknown as ReceptionCheckSection[];
    const p = toLocalPhoto("OTHER", file("x.jpg"), "draft-2");
    const out = withLocalPhotoIds(sections, [p]);
    expect(out[0].items[0].photoIds).toEqual([]);
    expect(out[0].items[1].photoIds).toEqual([p.photo.id]);
  });
});
