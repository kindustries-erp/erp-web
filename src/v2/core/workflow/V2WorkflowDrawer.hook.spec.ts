import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useV2WorkflowDrawer } from "./V2WorkflowDrawer.hook";
import type { WorkflowCanvasDefinition } from "./workflowTypes";
import type { WorkflowVersion } from "./workflowVersions";

const txt = (key: string) => ({ key, fallback: key });
const t = (_key: string, fallback: string) => fallback;

const canvas = (id: string, title: string): WorkflowCanvasDefinition => ({
  id,
  title: txt(title),
  description: txt(`${title} mô tả`),
  lanes: [],
  columns: [],
  nodes: [],
  edges: [],
});

const version = (
  id: string,
  canvases: Record<string, WorkflowCanvasDefinition>,
): WorkflowVersion => ({
  id,
  releasedOn: id,
  label: txt(`Bản ${id}`),
  summary: txt(`Thay đổi ${id}`),
  canvases,
});

const VERSIONS = [
  version("2026-12-01", {
    "end-user": canvas("end-user", "Mới"),
    dev: canvas("dev", "Dev mới"),
  }),
  version("2026-10-19", { "end-user": canvas("end-user", "Cũ") }),
];

describe("useV2WorkflowDrawer", () => {
  it("mặc định xem bản hiện hành, không có dải báo; ô chọn ghi rõ bản hiện hành", () => {
    const { result } = renderHook(() =>
      useV2WorkflowDrawer({
        versions: VERSIONS,
        order: ["end-user", "dev"],
        t,
      }),
    );
    expect(result.current.version?.id).toBe("2026-12-01");
    expect(result.current.versionBanner).toBeUndefined();
    expect(
      result.current.versionOptions?.map((option) => option.label),
    ).toEqual(["Bản 2026-12-01 (hiện hành)", "Bản 2026-10-19"]);
    expect(result.current.versionOptions?.[1].description).toBe(
      "19/10/2026: Thay đổi 2026-10-19",
    );
  });

  it("chọn bản cũ: dùng sơ đồ của bản đó, sơ đồ không có thì về sơ đồ đầu, có dải báo và quay về được", () => {
    const { result } = renderHook(() =>
      useV2WorkflowDrawer({
        versions: VERSIONS,
        order: ["end-user", "dev"],
        t,
      }),
    );
    act(() => result.current.selectCanvas("dev"));
    expect(result.current.canvas.title.key).toBe("Dev mới");

    act(() => result.current.selectVersion("2026-10-19"));
    expect(result.current.activeId).toBe("end-user");
    expect(result.current.canvas.title.key).toBe("Cũ");
    expect(result.current.canvasOptions.map((option) => option.value)).toEqual([
      "end-user",
    ]);
    expect(result.current.versionBanner?.message).toContain("Bản 2026-10-19");

    act(() => result.current.versionBanner?.onBackToCurrent());
    expect(result.current.version?.id).toBe("2026-12-01");
    expect(result.current.activeId).toBe("dev");
    expect(result.current.versionBanner).toBeUndefined();
  });

  it("không có versions: dùng canvases truyền vào, không có ô chọn phiên bản", () => {
    const { result } = renderHook(() =>
      useV2WorkflowDrawer({
        canvases: { "end-user": canvas("end-user", "Đơn") },
        order: ["end-user"],
        t,
      }),
    );
    expect(result.current.version).toBeNull();
    expect(result.current.versionOptions).toBeUndefined();
    expect(result.current.canvas.title.key).toBe("Đơn");
  });
});
