export const COORDINATES_FILM = {
  path: "/coordinates/film/",
  dir: "/assets/coordinates/film",
  src: "/assets/coordinates/film/life-coordinates-v44.mp4",
  thumbnail: "/assets/coordinates/film/still-1440.jpg",
  poster: "/assets/coordinates/film/still-1440.webp",
  uploadDate: "2026-12-19",
  duration: 60,
  get durationLabel() { return `${String(Math.floor(this.duration / 60)).padStart(2, "0")}:${String(this.duration % 60).padStart(2, "0")}`; },
  get schemaDuration() { return `PT${this.duration}S`; },
  // Match the actual V44 edit, including the opening title before Yangzhou.
  chapters: [
    { time: 4, label: "00:04" },
    { time: 13.666667, label: "00:13.67" },
    { time: 24, label: "00:24" },
    { time: 40.75, label: "00:40.75" },
  ],
  cues: [
    { time: 12, label: "00:12", key: "coordFilmCue1" },
    { time: 47.625, label: "00:47.63", key: "coordFilmCue2" },
    { time: 52.166667, label: "00:52.17", key: "coordFilmCue3" },
    { time: 56.69, label: "00:56.69", key: "coordFilmCue4" },
  ],
} as const;
