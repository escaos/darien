import { formatDate } from "@/shared/utils/utils";
import { cn } from "@/lib/utils";

describe("helpers", () => {
  it("merges class names", () => {
    expect(cn("a", "b")).toBe("a b");
    expect(cn("a", false && "x", "b")).toBe("a b");
  });

  it("formats dates safely", () => {
    expect(formatDate("2024-01-01T00:00:00Z")).toMatch(/202\d/);
    expect(formatDate(undefined)).toBe("—");
    expect(formatDate("not-a-date")).toBe("not-a-date");
  });
});
