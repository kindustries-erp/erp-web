import { describe, expect, it } from "vitest";
import { resolveShellFallback } from "./shellFallback";

const at = (
  pathname: string,
  profileLoaded: boolean,
  firstPage: "dashboard" | "garage-cases-legacy" = "dashboard",
) => resolveShellFallback({ pathname, search: "", profileLoaded, firstPage });

describe("resolveShellFallback", () => {
  it.each(["/", "/login", "/dashboard", "//"])(
    "%s: chờ quyền thì loader, không 404",
    (path) => {
      expect(at(path, false)).toBe("loading");
      expect(at(path, true, "garage-cases-legacy")).toBe("loading");
    },
  );

  it("đã có hồ sơ mà không được phép trang nào thì 403", () => {
    expect(at("/", true)).toBe("forbidden");
  });

  it("URL của trang có thật đang chờ dựng tab thì loader", () => {
    expect(at("/users-management", false)).toBe("loading");
  });

  it("URL lạ thì 404", () => {
    expect(at("/khong-ton-tai", false)).toBe("notfound");
    expect(at("/khong-ton-tai", true, "garage-cases-legacy")).toBe("notfound");
  });
});
