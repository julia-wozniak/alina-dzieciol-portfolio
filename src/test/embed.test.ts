import { describe, expect, it } from "vitest";
import { toEmbed, youTubeId } from "@/lib/embed";

describe("Video links", () => {
  it("finds the YouTube video id in watch, short and embed links", () => {
    expect(youTubeId("https://www.youtube.com/watch?v=L0vp7md77fQ")).toBe("L0vp7md77fQ");
    expect(youTubeId("https://www.youtube.com/watch?v=EkQ2uxPLWZY&list=RDFXfeKZzWYr8&index=2")).toBe("EkQ2uxPLWZY");
    expect(youTubeId("https://youtu.be/gY7kI0SrzTs")).toBe("gY7kI0SrzTs");
    expect(youTubeId("https://www.youtube.com/embed/M7TfdKajtKI")).toBe("M7TfdKajtKI");
  });
  it("does not treat channels or other providers as YouTube videos", () => {
    expect(youTubeId("https://www.youtube.com/@alinadziecio3205")).toBeNull();
    expect(youTubeId("https://vimeo.com/123456")).toBeNull();
    expect(youTubeId(null)).toBeNull();
    expect(toEmbed("https://vimeo.com/123456")?.src).toBe("https://player.vimeo.com/video/123456");
  });
});
