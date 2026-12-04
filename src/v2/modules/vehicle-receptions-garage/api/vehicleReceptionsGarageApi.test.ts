import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReceptionStage } from "@/v2/core/vehicle-receptions";

const post = vi.fn();
vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: { post: (...args: unknown[]) => post(...args) },
}));

const { RECEPTIONS_BASE, vehicleReceptionsGarageApi } =
  await import("./vehicleReceptionsGarageApi");

describe("vehicleReceptionsGarageApi.uploadPhotos", () => {
  beforeEach(() => {
    post.mockReset();
    post.mockResolvedValue({ data: { data: [] } });
  });

  it("gửi multipart: đủ field và ghi đè header JSON mặc định (không thì axios biến FormData thành JSON)", async () => {
    const a = new File(["a"], "a.png", { type: "image/png" });
    const b = new File(["b"], "b.png", { type: "image/png" });
    await vehicleReceptionsGarageApi.uploadPhotos("r1", {
      stage: ReceptionStage.RECEPTION,
      angle: "FRONT_LEFT",
      checkId: "c1",
      files: [a, b],
    });

    const [url, body, config] = post.mock.calls[0];
    expect(url).toBe(`${RECEPTIONS_BASE}/r1/photos`);
    expect(config.headers["Content-Type"]).toBe("multipart/form-data");
    const form = body as FormData;
    expect(form.get("stage")).toBe("RECEPTION");
    expect(form.get("angle")).toBe("FRONT_LEFT");
    expect(form.get("checkId")).toBe("c1");
    expect(form.getAll("files")).toHaveLength(2);
  });

  it("không gửi checkId khi ảnh không gắn hạng mục", async () => {
    await vehicleReceptionsGarageApi.uploadPhotos("r1", {
      stage: ReceptionStage.RECEPTION,
      angle: "FRONT_LEFT",
      files: [new File(["a"], "a.png", { type: "image/png" })],
    });
    expect((post.mock.calls[0][1] as FormData).has("checkId")).toBe(false);
  });
});
