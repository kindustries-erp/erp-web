import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import "../../../vehicle-receptions.locale";
import { angle } from "../../../test/vehicleReception.fixtures";
import { CheckTemplateKind } from "../../../domain/types/vehicleReception.types";
import { useCheckTemplateFormModal } from "./CheckTemplateFormModal.hook";

describe("useCheckTemplateFormModal", () => {
  it("thêm mới: mã gợi ý theo tên cho tới khi sửa tay mã", () => {
    const { result } = renderHook(() =>
      useCheckTemplateFormModal({
        open: true,
        kind: CheckTemplateKind.SECTION,
      }),
    );
    act(() => result.current.changeName("Nội thất"));
    const suggested = result.current.form.code;
    expect(suggested).not.toBe("");

    act(() => result.current.changeCode("abc"));
    expect(result.current.form.code).toBe("ABC");
    act(() => result.current.changeName("Ngoại thất"));
    expect(result.current.form.code).toBe("ABC");
  });

  it("sửa dòng có sẵn: không ghi đè mã khi đổi tên", () => {
    const row = angle({ code: "FRONT", name: "Đầu xe" });
    const { result } = renderHook(() =>
      useCheckTemplateFormModal({
        open: true,
        kind: CheckTemplateKind.PHOTO_ANGLE,
        row,
      }),
    );
    expect(result.current.isCreate).toBe(false);
    act(() => result.current.changeName("Đầu xe mới"));
    expect(result.current.form.code).toBe("FRONT");
  });
});
