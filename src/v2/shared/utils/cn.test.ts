import { describe, expect, it } from "vitest";
import { cn } from "./cn";

describe("cn utility", () => {
  it("preserves text-color classes when combined with custom fontSize tokens", () => {
    const merged = cn(
      "bg-primary text-primary-foreground",
      "h-6 px-2 text-caption rounded",
    );
    expect(merged).toContain("text-primary-foreground");
    expect(merged).toContain("text-caption");

    const merged2xs = cn("text-muted-fg", "text-2xs");
    expect(merged2xs).toContain("text-muted-fg");
    expect(merged2xs).toContain("text-2xs");
  });

  it("still deduplicates conflicting font-size classes", () => {
    expect(cn("text-sm", "text-caption")).toBe("text-caption");
    expect(cn("text-caption", "text-xs")).toBe("text-xs");
  });
});
