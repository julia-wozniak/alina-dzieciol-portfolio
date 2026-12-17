import flight from "@/assets/notation-flight-1280.mp4";
import flightPoster from "@/assets/notation-flight-poster-1280.webp";

/** Optional generated media. A layer renders only while its flag is true. */
export const AMBIENT_VIDEO_ENABLED: boolean = true;
export const AMBIENT_VIDEO = { src: flight, poster: flightPoster, width: 1280, height: 726 } as const;
