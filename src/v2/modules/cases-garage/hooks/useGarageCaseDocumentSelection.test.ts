import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import type { GarageCaseDocumentRef } from "@/v2/core/cases-garage";
import { useGarageCaseDocumentSelection } from "./useGarageCaseDocumentSelection";

const document = { kind: "node" } as GarageCaseDocumentRef;

describe("useGarageCaseDocumentSelection", () => {
  it("mở, đóng, và đổi phiếu thì không giữ chứng từ của phiếu trước", () => {
    const { result, rerender } = renderHook(useGarageCaseDocumentSelection, {
      initialProps: "case-1",
    });
    act(() => result.current.open(document));
    expect(result.current.document).toBe(document);
    rerender("case-2");
    expect(result.current.document).toBeNull();
    act(() => result.current.open(document));
    act(() => result.current.close());
    expect(result.current.document).toBeNull();
  });
});
