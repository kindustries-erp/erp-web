// @vitest-environment node
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer, request, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createReviewHandler } from "./review-store.plugin";

const PAGE = "/e2e/.artifacts/doi-soat-thu/ket-qua.json";
let root: string;
let server: Server;
let port: number;

/** Dùng http.request để gửi nguyên đường dẫn có `..` và tự đặt Origin. */
function call(
  method: string,
  path: string,
  body?: unknown,
  headers: Record<string, string> = {},
): Promise<{ status: number; data: any }> {
  return new Promise((done, fail) => {
    const req = request(
      {
        port,
        host: "127.0.0.1",
        method,
        path,
        headers: {
          origin: `http://127.0.0.1:${port}`,
          "content-type": "application/json",
          ...headers,
        },
      },
      (res) => {
        let text = "";
        res.on("data", (c) => (text += c));
        res.on("end", () =>
          done({
            status: res.statusCode ?? 0,
            data: text ? JSON.parse(text) : null,
          }),
        );
      },
    );
    req.on("error", fail);
    req.end(
      body === undefined || typeof body === "string"
        ? body
        : JSON.stringify(body),
    );
  });
}
const row = (verdict: string, note = "") => ({ verdict, note });

beforeEach(async () => {
  root = mkdtempSync(join(tmpdir(), "review-store-"));
  mkdirSync(join(root, "doi-soat-thu"));
  writeFileSync(join(root, "doi-soat-thu/index.html"), "x");
  mkdirSync(join(root, "khac"));
  writeFileSync(join(root, "khac/index.html"), "x");
  const handle = createReviewHandler(root);
  server = createServer((req, res) =>
    handle(req, res, () => {
      res.statusCode = 418;
      res.end();
    }),
  );
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  port = (server.address() as AddressInfo).port;
});
afterEach(async () => {
  await new Promise((ok) => server.close(ok));
  rmSync(root, { recursive: true });
});

describe("review-store", () => {
  it("chưa có kết quả thì trả rỗng, lưu xong đọc lại đúng", async () => {
    expect((await call("GET", PAGE)).data).toEqual({ rows: {} });
    const saved = await call("POST", PAGE, {
      rows: { "rec:a-1": row("WRONG", "dùng dòng 09/09") },
    });
    expect(saved.status).toBe(200);
    expect((await call("GET", PAGE)).data.rows["rec:a-1"]).toEqual({
      verdict: "WRONG",
      note: "dùng dòng 09/09",
      at: saved.data.at,
    });
    expect(readdirSync(join(root, "doi-soat-thu"))).not.toContain(
      "ket-qua.json.tmp",
    );
  });

  it("hai máy lưu cùng lúc các dòng khác nhau thì còn đủ", async () => {
    await Promise.all(
      Array.from({ length: 20 }, (_, i) =>
        call("POST", PAGE, { rows: { [`inv:${i}`]: row("OK") } }),
      ),
    );
    expect(Object.keys((await call("GET", PAGE)).data.rows)).toHaveLength(20);
  });

  it("cùng một dòng thì giữ lần lưu sau", async () => {
    await call("POST", PAGE, { rows: { "inv:1": row("OK") } });
    await call("POST", PAGE, { rows: { "inv:1": row("", "bỏ chọn") } });
    expect((await call("GET", PAGE)).data.rows["inv:1"].verdict).toBe("");
  });

  it("không nhận trang lạ hoặc đường dẫn có ..", async () => {
    const body = { rows: { "inv:1": row("OK") } };
    for (const [path, status] of [
      ["/e2e/.artifacts/khac/ket-qua.json", 418],
      ["/e2e/.artifacts/doi-soat-thu/../khac/ket-qua.json", 418],
      ["/e2e/.artifacts/doi-soat-%2e%2e/ket-qua.json", 418],
      ["/e2e/.artifacts/doi-soat-chua-co/ket-qua.json", 404],
    ] as const) {
      expect((await call("POST", path, body)).status).toBe(status);
    }
    expect(readdirSync(join(root, "khac"))).toEqual(["index.html"]);
  });

  it("từ chối trang khác gửi tới, sai kiểu, sai dạng, quá lớn", async () => {
    const ok = { rows: { "inv:1": row("OK") } };
    const status = async (body: unknown, headers = {}) =>
      (await call("POST", PAGE, body, headers)).status;
    expect(await status(ok, { origin: "http://khac.example" })).toBe(403);
    expect(await status(ok, { origin: "null" })).toBe(403);
    expect(await status(ok, { "content-type": "text/plain" })).toBe(415);
    expect(await status("{")).toBe(400);
    expect(await status("null")).toBe(400);
    expect(await status({ rows: [] })).toBe(400);
    expect(await status({ rows: { "inv:1": row("LẠ") } })).toBe(400);
    expect(await status({ rows: { "inv:1": null } })).toBe(400);
    expect(
      await status('{"rows":{"__proto__":{"verdict":"OK","note":""}}}'),
    ).toBe(400);
    expect(await status("x".repeat(1_000_001))).toBe(413);
    expect((await call("DELETE", PAGE)).status).toBe(405);
    expect((await call("GET", PAGE)).data).toEqual({ rows: {} });
  });

  it("file kết quả hỏng thì báo lỗi, không ghi đè", async () => {
    const file = join(root, "doi-soat-thu/ket-qua.json");
    writeFileSync(file, "{hỏng");
    const r = await call("POST", PAGE, { rows: { "inv:1": row("OK") } });
    expect(r.status).toBe(500);
    expect(readFileSync(file, "utf8")).toBe("{hỏng");
  });
});
