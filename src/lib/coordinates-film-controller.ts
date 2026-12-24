export function initCoordinatesFilm(
  root: HTMLElement, filmVideo: HTMLVideoElement, pauseTour: () => void, syncAtmosphere: () => void
) {
  const cover = document.getElementById("coord-film-cover");
  const close = document.getElementById("coord-film-close");
  const play = root.querySelector<HTMLButtonElement>("#coord-film-play");
  const label = document.getElementById("coord-film-play-label");
  const seek = root.querySelector<HTMLInputElement>("#coord-film-seek");
  const time = document.getElementById("coord-film-time");
  const error = document.getElementById("coord-film-error");
  const icons = play?.querySelectorAll("svg");
  const chapters = Array.from(root.querySelectorAll<HTMLButtonElement>(".coord-film__chapters button"));

  const syncFilm = () => {
    const playing = !filmVideo.paused;
    const seconds = filmVideo.currentTime;
    const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
    const remainder = String(Math.floor(seconds % 60)).padStart(2, "0");
    if (time) time.textContent = `${minutes}:${remainder}`;
    if (seek) {
      seek.value = String(seconds);
      seek.style.setProperty("--film-progress", `${seconds / 60 * 100}%`);
      seek.setAttribute("aria-valuetext", `${minutes}:${remainder} / 01:00`);
    }
    play?.setAttribute("aria-pressed", String(playing));
    if (label && play) label.textContent = (playing ? play.dataset.pause : filmVideo.ended ? play.dataset.replay : seconds > 0 ? play.dataset.resume : play.dataset.play) ?? "";
    icons?.[0]?.toggleAttribute("data-hidden", playing);
    icons?.[1]?.toggleAttribute("data-hidden", !playing);
    const active = chapters.findLastIndex((chapter) => Number(chapter.dataset.filmTime) <= seconds);
    chapters.forEach((chapter, index) => chapter.setAttribute("aria-current", String(index === active)));
  };

  const playFilm = (offset?: number) => {
    pauseTour();
    const opening = filmVideo.hidden;
    filmVideo.hidden = false;
    if (cover) cover.hidden = true;
    if (close) close.hidden = false;
    if (error) error.hidden = true;
    if (filmVideo.error) filmVideo.load();
    if (offset !== undefined) filmVideo.currentTime = offset;
    else if (filmVideo.ended) filmVideo.currentTime = 0;
    syncAtmosphere();
    void filmVideo.play().catch((reason: DOMException) => { if (error && reason.name !== "AbortError") error.hidden = false; });
    if (opening) filmVideo.scrollIntoView({ block: "nearest" });
  };

  play?.addEventListener("click", () => filmVideo.paused ? playFilm() : filmVideo.pause());
  close?.addEventListener("click", () => {
    filmVideo.pause();
    filmVideo.hidden = true;
    if (cover) cover.hidden = false;
    close.hidden = true;
    syncAtmosphere();
    play?.focus({ preventScroll: true });
  });
  seek?.addEventListener("change", () => {
    const offset = Number(seek.value);
    if (filmVideo.hidden) playFilm(offset);
    else filmVideo.currentTime = offset;
  });
  root.querySelectorAll<HTMLButtonElement>("[data-film-time]").forEach((button) => {
    button.addEventListener("click", () => playFilm(Number(button.dataset.filmTime)));
  });
  filmVideo.addEventListener("play", () => { pauseTour(); syncAtmosphere(); });
  for (const event of ["play", "pause", "timeupdate", "seeked", "ended"]) filmVideo.addEventListener(event, syncFilm);
  filmVideo.addEventListener("error", () => { if (error) error.hidden = false; });
  syncFilm();
}
