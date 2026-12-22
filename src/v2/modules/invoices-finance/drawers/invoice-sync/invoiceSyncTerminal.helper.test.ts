import { describe, expect, it } from "vitest";
import {
  toSyncProgressModel,
  toSyncTerminalEntry,
} from "./invoiceSyncTerminal.helper";
import { IDLE_SYNC_STATE } from "../../hooks/invoiceSyncStream.helper";

const label = (stage: string) => stage.toUpperCase();

describe("invoiceSyncTerminal.helper", () => {
  it("gom dòng có invoiceId theo hóa đơn, tiêu đề lấy currentItem", () => {
    expect(
      toSyncTerminalEntry(
        {
          at: 1,
          message: "Thêm mới",
          level: "success",
          stage: "store",
          invoiceId: "inv-1",
          currentItem: "HĐ 1847 · C26MSP",
        },
        label,
      ),
    ).toEqual({
      at: 1,
      message: "Thêm mới",
      level: "success",
      tag: "STORE",
      group: "inv-1",
      groupLabel: "HĐ 1847 · C26MSP",
    });
  });

  it("dòng không gắn hóa đơn thì không có nhóm; thiếu currentItem thì dùng id làm tiêu đề", () => {
    const plain = toSyncTerminalEntry(
      { at: 1, message: "Phiên hợp lệ", level: "info", stage: "session" },
      label,
    );
    expect(plain.group).toBeUndefined();
    expect(plain.groupLabel).toBeUndefined();
    const noItem = toSyncTerminalEntry(
      { at: 1, message: "x", level: "info", invoiceId: "inv-2" },
      label,
    );
    expect(noItem.groupLabel).toBe("inv-2");
    expect(noItem.tag).toBeUndefined();
  });

  it("đổi state lượt chạy thành model terminal, progress null thành 0", () => {
    const model = toSyncProgressModel(
      {
        ...IDLE_SYNC_STATE,
        runId: "r",
        status: "running",
        progress: null,
        currentItem: "HĐ 1",
        lines: [{ at: 1, message: "a", level: "info", stage: "list" }],
      },
      label,
    );
    expect(model).toMatchObject({
      status: "running",
      progress: 0,
      currentItem: "HĐ 1",
      terminal: true,
    });
    expect(model.logs[0].tag).toBe("LIST");
  });
});
