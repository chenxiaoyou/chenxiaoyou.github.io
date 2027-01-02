import { prepareFilm, requestFilmPlayback } from "@/lib/coordinates-film-playback";
import { COORDINATES_FILM } from "@/lib/coordinates-film";

export function initCoordinatesFilm(
  root: HTMLElement, filmVideo: HTMLVideoElement, pauseTour: () => void, syncAtmosphere: () => void
) {
  prepareFilm(filmVideo, root.querySelectorAll(".book-play, .book-boats, #coord-film-play, [data-film-time]"));
  const cover = document.getElementById("coord-film-cover");
  const close = document.getElementById("coord-film-close");
  const play = root.querySelector<HTMLButtonElement>("#coord-film-play");
  const label = document.getElementById("coord-film-play-label");
  const seek = root.querySelector<HTMLInputElement>("#coord-film-seek");
  const time = document.getElementById("coord-film-time");
  const error = document.getElementById("coord-film-error");
  const icons = play?.querySelectorAll("svg");
  const chapters = Array.from(root.querySelectorAll<HTMLButtonElement>(".coord-film__chapters button"));

  let seeking = false;
  seek?.addEventListener("input", () => {
    seeking = true;
    seek.style.setProperty("--film-progress", `${seek.valueAsNumber / Number(seek.max) * 100}%`);
  });
  seek?.addEventListener("change", () => { seeking = false; });
  seek?.addEventListener("pointercancel", () => { seeking = false; });

  const syncFilm = () => {
    const playing = !filmVideo.paused;
    const pending = play?.getAttribute("aria-busy") === "true";
    const seconds = filmVideo.currentTime;
    const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
    const remainder = String(Math.floor(seconds % 60)).padStart(2, "0");
    if (time) time.textContent = `${minutes}:${remainder}`;
    if (seek && !seeking) {
      seek.value = String(seconds);
      seek.style.setProperty("--film-progress", `${seconds / COORDINATES_FILM.duration * 100}%`);
      seek.setAttribute("aria-valuetext", `${minutes}:${remainder} / ${COORDINATES_FILM.durationLabel}`);
    }
    play?.setAttribute("aria-pressed", String(playing));
    if (label && play) label.textContent = pending ? play.dataset.loading ?? "" : (playing ? play.dataset.pause : filmVideo.ended ? play.dataset.replay : seconds > 0 ? play.dataset.resume : play.dataset.play) ?? "";
    icons?.[0]?.toggleAttribute("data-hidden", playing);
    icons?.[1]?.toggleAttribute("data-hidden", !playing);
    const active = chapters.findLastIndex((chapter) => Number(chapter.dataset.filmTime) <= seconds);
    chapters.forEach((chapter, index) => chapter.setAttribute("aria-current", String(index === active)));
  };

  const playFilm = (offset?: number) => {
    pauseTour();
    const opening = filmVideo.hidden;
    filmVideo.hidden = false;
    if (opening) {
      if (filmVideo.readyState < filmVideo.HAVE_CURRENT_DATA || offset !== undefined) {
        filmVideo.classList.add("awaiting-frame");
      } else if (cover) cover.hidden = true;
    }
    if (close) close.hidden = false;
    if (error) error.hidden = true;
    if (offset === undefined && filmVideo.ended) filmVideo.currentTime = 0;
    syncAtmosphere();
    requestFilmPlayback(filmVideo, {
      offset,
      onPending: () => {
        if (error) error.hidden = true;
        if (play) {
          play.disabled = true;
          play.setAttribute("aria-busy", "true");
        }
        syncFilm();
      },
      onError: () => {
        if (error) error.hidden = false;
        if (play) {
          play.disabled = false;
          play.removeAttribute("aria-busy");
        }
        syncFilm();
      },
    });
    if (opening) requestAnimationFrame(() => filmVideo.scrollIntoView({ block: "center" }));
  };

  close?.addEventListener("click", () => {
    if (error) error.hidden = true;
    filmVideo.pause();
    filmVideo.hidden = true;
    filmVideo.classList.remove("awaiting-frame");
    if (cover) cover.hidden = false;
    close.hidden = true;
    syncAtmosphere();
    play?.focus({ preventScroll: true });
  });
  const showFrame = () => {
    if (filmVideo.hidden) return;
    if (cover) cover.hidden = true;
    filmVideo.classList.remove("awaiting-frame");
  };
  filmVideo.addEventListener("playing", () => {
    showFrame();
    if (play) {
      play.disabled = false;
      play.removeAttribute("aria-busy");
    }
    syncFilm();
  });
  filmVideo.addEventListener("seeked", showFrame);
  filmVideo.addEventListener("play", () => { pauseTour(); syncAtmosphere(); });
  for (const event of ["play", "pause", "timeupdate", "seeked", "ended"]) filmVideo.addEventListener(event, syncFilm);
  filmVideo.addEventListener("error", () => {
    if (error && !filmVideo.hidden) error.hidden = false;
    if (play && !filmVideo.hidden) {
      play.disabled = false;
      play.removeAttribute("aria-busy");
    }
    syncFilm();
  });
  if (play) play.disabled = false;
  if (seek) seek.disabled = false;
  root.querySelectorAll<HTMLButtonElement>("[data-film-time]").forEach((button) => { button.disabled = false; });
  syncFilm();
  return {
    play(time?: string) {
      if (time !== undefined) playFilm(Number(time));
      else if (filmVideo.paused) playFilm();
      else filmVideo.pause();
    },
    seek(offset: number) {
      if (filmVideo.hidden) playFilm(offset);
      else filmVideo.currentTime = offset;
    },
  };
}
