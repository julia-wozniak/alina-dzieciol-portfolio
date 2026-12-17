import { describe, expect, it } from "vitest";
import { homeRecordings } from "@/lib/home-recordings";

describe("Home recordings", () => {
  it("shows Change third after the two existing featured videos", () => {
    const recordings = [
      { title: "Loops", featured: true },
      { title: "Zeitstörung", featured: true },
      { title: "Rdza", featured: false },
      { title: "Grinding", featured: false },
      { title: "Change", featured: true },
    ];
    expect(homeRecordings(recordings).map((r) => r.title)).toEqual(["Loops", "Zeitstörung", "Change"]);
  });
  it("limits the unfeatured fallback to three in CMS order", () => {
    expect(homeRecordings([1, 2, 3, 4].map((id) => ({ id, featured: false }))).map((r) => r.id))
      .toEqual([1, 2, 3]);
  });
});