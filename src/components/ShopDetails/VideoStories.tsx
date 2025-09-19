"use client";
import React, { FC, useEffect, useRef, useState } from "react";
import { FiBell, FiX, FiChevronLeft, FiChevronRight, FiPause, FiPlay } from "react-icons/fi";
import { MdOutlineSlowMotionVideo } from "react-icons/md";
import Image from "next/image";

export interface StoryVideo {
  id: string;
  src: string;
  poster?: string;
  title?: string;
  durationFallback?: number;
}


interface VideoStoriesProps {
  videos: StoryVideo[];
  position?: "bottom-right" | "bottom-left" | "top-right" | "top-left";
  autoPlay?: boolean; // começar tocando ao abrir
}


const VideoStories: FC<VideoStoriesProps> = ({ videos, autoPlay = true }) => {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(autoPlay);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [progress, setProgress] = useState(0); // 0..1
  const timelineTick = useRef<number | null>(null);
  const [isBuffering, setIsBuffering] = useState(false);

  useEffect(() => {
    // Reset when open changes
    if (!open) {
      setIndex(0);
      setProgress(0);
      setPlaying(autoPlay);
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
      }
    } else {
      // open: try to play current
      setTimeout(() => {
        if (videoRef.current && autoPlay) {
          videoRef.current.play().catch(() => setPlaying(false));
        }
      }, 50);
    }
    // cleanup on unmount
    return () => {
      clearTimeline();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    // Whenever index changes, reset progress and try to play
    setProgress(0);
    if (!open) return;
    const v = videoRef.current;
    if (!v) return;
    v.pause();
    v.currentTime = 0;
    setTimeout(() => {
      if (playing) v.play().catch(() => setPlaying(false));
    }, 50);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  useEffect(() => {
    // play/pause control
    const v = videoRef.current;
    if (!v) return;
    if (playing) {
      v.play().catch(() => setPlaying(false));
    } else {
      v.pause();
    }
  }, [playing]);

  function clearTimeline() {
    if (timelineTick.current) {
      window.clearInterval(timelineTick.current);
      timelineTick.current = null;
    }
  }

  function next() {
    if (index < videos.length - 1) {
      setIndex((s) => s + 1);
    } else {
      // fecha quando termina a última
      close();
    }
  }

  function prev() {
    if (index > 0) {
      setIndex((s) => s - 1);
    } else {
      // ir para começo do vídeo atual
      if (videoRef.current) videoRef.current.currentTime = 0;
    }
  }

  function close() {
    setOpen(false);
    setPlaying(false);
    clearTimeline();
  }

  const onTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    const dur = v.duration || videos[index]?.durationFallback || 5;
    if (!isFinite(dur) || dur === 0) return;
    setProgress(v.currentTime / dur);
  };

  const onEnded = () => {
    next();
  };

  const onLoadedMetadata = () => {
    const v = videoRef.current;
    if (!v) return;
    // if autoplay and supposed to play:
    if (playing) v.play().catch(() => setPlaying(false));
  };

  const onWaiting = () => setIsBuffering(true);
  const onPlaying = () => setIsBuffering(false);

  // click left/right of video to prev/next like stories
  const handleClickArea = (e: React.MouseEvent) => {
    const box = (e.target as HTMLElement).closest(".vs-video-area") as HTMLElement | null;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (x < rect.width / 3) {
      prev();
    } else if (x > (rect.width / 3) * 2) {
      next();
    } else {
      // middle: toggle play/pause
      setPlaying((p) => !p);
    }
  };

  // keyboard navigation while open
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key === " " || e.key === "k") {
        e.preventDefault();
        setPlaying((p) => !p);
      }
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, index]);

  // basic touch swipe
  useEffect(() => {
    if (!open) return;
    let startX: number | null = null;
    const onTouchStart = (ev: TouchEvent) => (startX = ev.touches[0].clientX);
    const onTouchEnd = (ev: TouchEvent) => {
      if (startX == null) return;
      const endX = ev.changedTouches[0].clientX;
      const diff = endX - startX;
      if (diff > 50) prev();
      if (diff < -50) next();
      startX = null;
    };
    window.addEventListener("touchstart", onTouchStart);
    window.addEventListener("touchend", onTouchEnd);
    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, index]);

  return (
    <>
      {/* Bell button */}
      {videos && videos.length > 0 &&(
<button
  aria-label="Abrir vídeos"
  className="fixed z-1050 left-6 top-1/4 flex items-center justify-center w-14 h-14 rounded-full shadow-xl bg-gradient-to-br from-indigo-600 to-pink-500 text-white hover:scale-[1.03] transition-transform z-[99999]"
  onClick={() => setOpen(true)}
>
  <MdOutlineSlowMotionVideo size={22} />
</button>
      )}



      {/* Overlay */}
      {open && videos && videos.length > 0 && (
        <div className="fixed inset-0 z-[1560] flex items-center justify-center bg-black/50 p-4 z-[99999]">
          <div className="relative w-full max-w-[920px] max-h-[90vh] bg-transparent rounded-2xl overflow-hidden">
            {/* Top bar: progress bars and close */}
            <div className="absolute top-4 left-4 right-4 flex items-center gap-2 z-40">
              <div className="flex-1 flex gap-2">
                {videos.map((v, i) => (
                  <div key={v.id} className="h-1 rounded bg-white/30 overflow-hidden">
                    <div
                      className="h-full bg-white"
                      style={{
                        width:
                          i < index
                            ? "100%"
                            : i === index
                            ? `${Math.min(100, Math.max(0, (progress || 0) * 100))}%`
                            : "0%",
                        transition: i === index ? "width 0.12s linear" : "width 0.2s ease",
                      }}
                    />
                  </div>
                ))}
              </div>

              <div className="ml-3 flex items-center gap-2">
                <button
                  onClick={() => {
                    setOpen(false);
                    setPlaying(false);
                  }}
                  className="p-1 rounded-full bg-black/40 text-white hover:bg-black/60"
                  aria-label="Fechar"
                >
                  <FiX size={18} />
                </button>
              </div>
            </div>

            {/* Video area */}
            <div
              className="vs-video-area relative bg-black rounded-2xl flex items-center justify-center"
              style={{ paddingTop: "177.77%" }} // 9:16 ratio box

              onClick={handleClickArea}
            >
              <div className="absolute inset-0 flex items-center justify-center">
                {/* Poster shown behind video to avoid blank */}
                {videos[index]?.poster && (
                  <div className="absolute inset-0 -z-10">
                    <Image src={videos[index].poster} alt="poster" fill className="object-cover" />
                  </div>
                )}

                <video
                  ref={videoRef}
                  src={videos[index].src}
                  onTimeUpdate={onTimeUpdate}
                  onEnded={onEnded}
                  onLoadedMetadata={onLoadedMetadata}
                  onWaiting={onWaiting}
                  onPlaying={onPlaying}
                  className="max-w-full max-h-full rounded-lg"
                  controls={false}
                  playsInline
                  // autoPlay decided via playing state
                />

                {/* Controls overlay */}
                <div className="absolute inset-0 flex items-center justify-between px-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      prev();
                    }}
                    className="p-2 rounded-full bg-black/30 text-white hover:bg-black/50"
                    aria-label="Anterior"
                  >
                    <FiChevronLeft size={28} />
                  </button>

                  <div className="flex flex-col items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setPlaying((p) => !p);
                      }}
                      className="p-3 rounded-full bg-black/40 text-white hover:bg-black/60"
                      aria-label={playing ? "Pausar" : "Reproduzir"}
                    >
                      {playing ? <FiPause size={20} /> : <FiPlay size={20} />}
                    </button>

                    <div className="text-xs text-white/90 bg-black/30 px-2 py-1 rounded-md">
                      {videos[index]?.title || `${index + 1} / ${videos.length}`}
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      next();
                    }}
                    className="p-2 rounded-full bg-black/30 text-white hover:bg-black/50"
                    aria-label="Próximo"
                  >
                    <FiChevronRight size={28} />
                  </button>
                </div>

                {/* buffering indicator */}
                {isBuffering && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full border-4 border-white/30 border-t-white animate-spin" />
                  </div>
                )}
              </div>
            </div>

            {/* small thumbnails / footer */}
            <div className="mt-3 flex items-center gap-3 justify-between px-1">
             {/*  <div className="flex items-center gap-2 overflow-auto py-1">
                {videos.map((v, i) => (
                  <button
                    key={v.id}
                    onClick={() => setIndex(i)}
                    className={`relative w-16 h-10 rounded overflow-hidden border ${i === index ? "border-white" : "border-transparent"} shrink-0`}
                  >
                    {v.poster ? (
                      <Image src={v.poster} alt={`thumb-${i}`} fill className="object-cover" />
                    ) : (
                      <div className="bg-gray-800 flex items-center justify-center text-xs text-white">
                        {i + 1}
                      </div>
                    )}
                    <div className="absolute left-0 bottom-0 h-1 bg-white/40" style={{ width: i < index ? "100%" : "0%" }} />
                  </button>
                ))}
              </div> */}

              <div className="flex items-center gap-2">
              <></>
                <button
                  onClick={() => {
                    setOpen(false);
                    setPlaying(false);
                  }}
                  className="text-sm text-white/90 bg-black/30 px-3 py-1 rounded-md hover:bg-black/50"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default VideoStories;
