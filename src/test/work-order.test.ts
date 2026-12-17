import { describe, expect, it } from "vitest";
import { newestWorksFirst } from "@/lib/work-order";

describe("Work chronology", () => {
  it("orders works from newest to oldest", () => {
    expect(newestWorksFirst([{ year: 2023 }, { year: 2025 }, { year: 2022 }]).map(w => w.year))
      .toEqual([2025, 2023, 2022]);
  });
  it("places undated works last and preserves equal-year order without changing the source", () => {
    const works = [{ title: "Unknown", year: null }, { title: "Rdza", year: 2025 }, { title: "Koncentrat", year: 2025 }];
    expect(newestWorksFirst(works).map(w => w.title)).toEqual(["Rdza", "Koncentrat", "Unknown"]);
    expect(works[0]?.title).toBe("Unknown");
  });
});