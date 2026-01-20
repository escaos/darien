import { cn } from "./utils";

describe("cn", () => {
  it("combines class values", () => {
    expect(cn("a", "b")).toBe("a b");
    expect(cn("a", false && "x", "b")).toBe("a b");
  });
});
