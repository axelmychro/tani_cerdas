import { useEffect, useRef, useState } from "react";
import { CATEGORIES, fetchCategories, fetchVideos } from "../lib/content";
import { getAuthHeaders, getAuthToken } from "../lib/auth";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:7457"
).replace(/\/+$/, "");

function getYoutubeId(value) {
  if (!value) return "";

  const input = value.trim();

  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) {
    return input;
  }

  try {
    const url = new URL(
      input.startsWith("http") ? input : `https://${input}`
    );

    let id = "";

    if (url.hostname.includes("youtu.be")) {
      id = url.pathname.split("/").filter(Boolean)[0];
    } else if (url.hostname.includes("youtube.com")) {
      id =
        url.searchParams.get("v") ||
        url.pathname.match(/\/(embed|shorts|live)\/([^/?]+)/)?.[2];
    }

    return /^[a-zA-Z0-9_-]{11}$/.test(id || "") ? id : "";
  } catch {
    return "";
  }
}

// Memuat YouTube IFrame Player API
function loadYouTubeAPI() {
  return new Promise((resolve) => {
    if (window.YT?.Player) {
      resolve(window.YT);
      return;
    }

    const previousCallback = window.onYouTubeIframeAPIReady;

    window.onYouTubeIframeAPIReady = () => {
      previousCallback?.();
      resolve(window.YT);
    };

    if (!document.getElementById("youtube-iframe-api")) {
      const script = document.createElement("script");
      script.id = "youtube-iframe-api";
      script.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(script);
    }
  });
}

export default function Video() {
  const [category, setCategory] = useState("Semua");
  const [videos, setVideos] = useState([]);
  const [categories, setCategories] = useState(CATEGORIES.map((c) => c.title));

  useEffect(() => {
    fetchCategories()
      .then((names) => {
        if (names.length) setCategories(names);
      })
      .catch(() => {});
  }, []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [playingVideo, setPlayingVideo] = useState(null);
  const [progressMessage, setProgressMessage] = useState("");

  const playerRef = useRef(null);
  const playerHostRef = useRef(null);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");
    setPlayingVideo(null);

    fetchVideos({
      category: category === "Semua" ? undefined : category,
      published: true
    })
      .then((rows) => {
        if (active) setVideos(rows);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category]);

  async function saveWatchProgress(videoId, seconds) {
    if (!getAuthToken()) return;

    try {
      await fetch(
        `${API_BASE}/api/progress/videos/${videoId}/watch`,
        {
          method: "POST",
          headers: {
            ...getAuthHeaders(),
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            watch_seconds: Math.floor(seconds)
          })
        }
      );
    } catch (err) {
      console.error("Gagal menyimpan progres video:", err);
    }
  }

  async function markVideoCompleted(videoId) {
    if (!getAuthToken()) {
      setProgressMessage(
        "Login terlebih dahulu untuk menyimpan progres video."
      );
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE}/api/progress/videos/${videoId}/complete`,
        {
          method: "POST",
          headers: getAuthHeaders()
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Gagal menyimpan progres video."
        );
      }

      setProgressMessage("Video berhasil diselesaikan dan progres tersimpan!");
    } catch (err) {
      setProgressMessage(err.message);
    }
  }

  // Membuat pemutar YouTube dan merekam aktivitas tontonan.
  useEffect(() => {
    if (playingVideo === null) return;

    const video = videos.find((item) => item.id === playingVideo);
    const youtubeId = getYoutubeId(video?.youtube_id);

    if (!youtubeId || !playerHostRef.current) return;

    let player;
    let interval;
    let active = true;

    async function createPlayer() {
      try {
        const YT = await loadYouTubeAPI();

        if (!active || !playerHostRef.current) return;

        player = new YT.Player(playerHostRef.current, {
          videoId: youtubeId,
          playerVars: {
            autoplay: 1,
            rel: 0,
            playsinline: 1
          },
          events: {
            onStateChange: (event) => {
              if (event.data === YT.PlayerState.PLAYING) {
                setProgressMessage("");

                clearInterval(interval);

                interval = setInterval(() => {
                  const seconds = player.getCurrentTime?.();

                  if (Number.isFinite(seconds)) {
                    saveWatchProgress(playingVideo, seconds);
                  }
                }, 5000);
              }

              if (event.data === YT.PlayerState.PAUSED) {
                clearInterval(interval);

                const seconds = player.getCurrentTime?.();

                if (Number.isFinite(seconds)) {
                  saveWatchProgress(playingVideo, seconds);
                }
              }

              if (event.data === YT.PlayerState.ENDED) {
                clearInterval(interval);

                const seconds = player.getDuration?.();

                if (Number.isFinite(seconds)) {
                  saveWatchProgress(playingVideo, seconds);
                }

                markVideoCompleted(playingVideo);
              }
            }
          }
        });
      } catch (err) {
        console.error("Gagal memuat pemutar YouTube:", err);
        setProgressMessage("Pemutar video gagal dimuat.");
      }
    }

    createPlayer();

    return () => {
      active = false;
      clearInterval(interval);

      if (player?.destroy) {
        player.destroy();
      }
    };
  }, [playingVideo, videos]);

  function openFullscreen() {
    if (playerRef.current?.requestFullscreen) {
      playerRef.current.requestFullscreen();
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="text-3xl font-extrabold">Video Edukasi</h1>

      <p className="mt-2 text-sm text-neutral-600">
        Pelajari berbagai informasi dan panduan pertanian melalui video edukasi.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory("Semua")}
          className={`rounded-full border px-4 py-1.5 text-sm font-bold ${
            category === "Semua"
              ? "border-green-700 bg-green-700 text-white"
              : "border-neutral-300"
          }`}
        >
          Semua
        </button>

        {categories.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setCategory(name)}
            className={`rounded-full border px-4 py-1.5 text-sm font-bold ${
              category === name
                ? "border-green-700 bg-green-700 text-white"
                : "border-neutral-300"
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      {loading && <p className="mt-6">Memuat video...</p>}
      {error && <p className="mt-6 text-red-600">{error}</p>}

      {!loading && !error && videos.length === 0 && (
        <p className="mt-8 text-neutral-500">
          Belum ada video edukasi yang tersedia.
        </p>
      )}

      {!loading && !error && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {videos.map((vid) => {
            const youtubeId = getYoutubeId(vid.youtube_id);
            const isPlaying = playingVideo === vid.id;

            return (
              <article
                key={vid.id}
                className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm"
              >
                <div
                  ref={isPlaying ? playerRef : null}
                  className="relative aspect-video bg-black"
                >
                  {isPlaying && youtubeId ? (
                    <div
                      ref={playerHostRef}
                      className="h-full w-full"
                    />
                  ) : youtubeId ? (
                    <button
                      type="button"
                      onClick={() => {
                        setProgressMessage("");
                        setPlayingVideo(vid.id);
                      }}
                      className="group relative h-full w-full"
                      aria-label={`Putar video ${vid.title}`}
                    >
                      <img
                        src={`https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg`}
                        alt={`Thumbnail ${vid.title}`}
                        className="h-full w-full object-cover"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src =
                            `https://img.youtube.com/vi/${youtubeId}/0.jpg`;
                        }}
                      />

                      <span className="absolute inset-0 flex items-center justify-center bg-black/20 transition group-hover:bg-black/40">
                        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-red-600 text-3xl text-white shadow-lg transition group-hover:scale-110">
                          ▶
                        </span>
                      </span>
                    </button>
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-white">
                      Link YouTube tidak valid
                    </div>
                  )}
                </div>

                <div className="p-4">
                  <p className="text-xs font-bold text-green-700">
                    {vid.category}
                  </p>

                  <h2 className="mt-1 text-lg font-bold text-neutral-900">
                    {vid.title}
                  </h2>

                  {vid.description && (
                    <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                      {vid.description}
                    </p>
                  )}

                  {isPlaying && (
                    <div className="mt-3 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={openFullscreen}
                        className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
                      >
                        Perbesar layar
                      </button>

                      <button
                        type="button"
                        onClick={() => setPlayingVideo(null)}
                        className="rounded-lg border px-4 py-2 text-sm font-semibold"
                      >
                        Tutup video
                      </button>
                    </div>
                  )}

                  {isPlaying && progressMessage && (
                    <p className="mt-3 text-sm text-green-700">
                      {progressMessage}
                    </p>
                  )}

                  {youtubeId && (
                    <a
                      href={`https://www.youtube.com/watch?v=${youtubeId}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-block text-sm font-semibold text-green-700 hover:underline"
                    >
                      Buka di YouTube
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
