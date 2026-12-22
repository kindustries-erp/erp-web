import { afterEach, describe, expect, it } from "vitest";
import { renderHook } from "@testing-library/react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { useGarageCaseCurrentAdvisor } from "./useGarageCaseCurrentAdvisor";

const login = (employee: object | null) =>
  useAuthStore.setState({ employee } as never);

describe("useGarageCaseCurrentAdvisor", () => {
  afterEach(() => login(null));

  it("tài khoản gắn nhân viên: lấy tên và mã nhân viên", () => {
    login({ full_name: "Trần Cố Vấn", employee_code: "NV001" });
    const { result } = renderHook(() => useGarageCaseCurrentAdvisor());
    expect(result.current).toEqual({ code: "NV001", name: "Trần Cố Vấn" });
  });

  it("tài khoản chưa gắn nhân viên: không có mã; chưa đăng nhập thì null", () => {
    login({ full_name: "admin@liouni.com", employee_code: "—" });
    const { result, rerender } = renderHook(() =>
      useGarageCaseCurrentAdvisor(),
    );
    expect(result.current).toEqual({ code: "", name: "admin@liouni.com" });
    login(null);
    rerender();
    expect(result.current).toBeNull();
  });
});
