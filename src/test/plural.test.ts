import { describe, expect, it } from "vitest";
import { worksCount } from "@/lib/plural";

describe("Works count", () => {
  it("uses the Polish plural forms: 1 utwór, 2 to 4 utwory, 5 and more utworów", () => {
    expect(worksCount(1, "pl")).toBe("1 utwór");
    expect([2, 3, 4, 22, 104].map((n) => worksCount(n, "pl"))).toEqual(["2 utwory", "3 utwory", "4 utwory", "22 utwory", "104 utwory"]);
    expect([0, 5, 11, 12, 13, 14, 21, 25, 112].map((n) => worksCount(n, "pl"))).toEqual(
      ["0 utworów", "5 utworów", "11 utworów", "12 utworów", "13 utworów", "14 utworów", "21 utworów", "25 utworów", "112 utworów"]);
  });
  it("uses the English singular and plural", () => {
    expect(worksCount(1, "en")).toBe("1 work");
    expect(worksCount(0, "en")).toBe("0 works");
    expect(worksCount(11, "en")).toBe("11 works");
  });
});
