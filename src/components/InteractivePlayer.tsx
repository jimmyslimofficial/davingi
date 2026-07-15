import React, { useEffect, useRef, useState } from "react";
import { Play, Pause, RotateCcw, Volume2, Sparkles, Film, Eye } from "lucide-react";
import { ClipItem, EditArchetype } from "../types";

interface InteractivePlayerProps {
  archetype: EditArchetype;
  clips: ClipItem[];
  audioUrl: string;
  musicName: string;
  currentTime: number;
  setCurrentTime: React.Dispatch<React.SetStateAction<number>>;
  isPlaying: boolean;
  setIsPlaying: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function InteractivePlayer({
  archetype,
  clips,
  audioUrl,
  musicName,
  currentTime,
  setCurrentTime,
  isPlaying,
  setIsPlaying,
}: InteractivePlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const [activeClipIndex, setActiveClipIndex] = useState<number>(0);
  const [volume, setVolume] = useState<number>(0.5);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [showFilters, setShowFilters] = useState<boolean>(true);

  // Keep track of total duration
  const totalDuration = clips.length > 0 ? clips[clips.length - 1].timelineEndSeconds : 30;

  // Find the active clip based on current playhead time
  useEffect(() => {
    const activeIndex = clips.findIndex(
      (clip) => currentTime >= clip.timelineStartSeconds && currentTime < clip.timelineEndSeconds
    );
    if (activeIndex !== -1) {
      setActiveClipIndex(activeIndex);
    } else if (currentTime >= totalDuration) {
      // Loop or stop
      setIsPlaying(false);
      setCurrentTime(0);
      setActiveClipIndex(0);
    }
  }, [currentTime, clips, totalDuration, setIsPlaying, setCurrentTime]);

  // Sync Audio Playback
  useEffect(() => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.play().catch((err) => {
        console.warn("Audio play blocked by browser:", err);
        setIsPlaying(false);
      });
    } else {
      audioRef.current.pause();
    }
  }, [isPlaying, setIsPlaying]);

  // Handle Playhead ticking
  useEffect(() => {
    const updatePlayhead = () => {
      if (audioRef.current && isPlaying) {
        setCurrentTime(audioRef.current.currentTime);
        animationFrameRef.current = requestAnimationFrame(updatePlayhead);
      }
    };

    if (isPlaying) {
      animationFrameRef.current = requestAnimationFrame(updatePlayhead);
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, setCurrentTime]);

  // Volume control
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  // Handle seeking
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    setCurrentTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  const activeClip = clips[activeClipIndex] || clips[0];

  // Visual filter configurations for different archetypes
  const getFilterStyles = () => {
    if (!showFilters) return "";
    switch (archetype) {
      case "phonk":
        // Brutalist high-contrast monochrome with subtle scanlines
        return "contrast-150 brightness-110 saturate-50 sepia-20 hue-rotate-15";
      case "lofi":
        // Warm retro cozy hue with slight blur and warm overlay
        return "sepia-30 brightness-95 saturate-90 contrast-95 blur-[0.3px]";
      case "cyberpunk":
        // Heavy neon saturation, high contrast, blue/pink hues
        return "saturate-200 contrast-125 hue-rotate-30 brightness-105";
      case "cinematic":
        // Deep cinema colors, high dynamic range look, clean letterboxes
        return "contrast-115 saturate-105 brightness-90";
      default:
        return "";
    }
  };

  // Re-sync video source when active clip changes
  useEffect(() => {
    if (videoRef.current && activeClip?.stockVideoFallbackUrl) {
      // Set to play looping clip in background
      videoRef.current.load();
      videoRef.current.play().catch(() => {});
    }
  }, [activeClipIndex, activeClip?.stockVideoFallbackUrl]);

  return (
    <div className="flex flex-col items-center bg-[#0F0F11] p-6 rounded-2xl border border-white/5 shadow-2xl w-full max-w-md mx-auto" id="interactive-preview-player">
      {/* Sound Controller in BG */}
      <audio ref={audioRef} src={audioUrl} loop={false} />

      {/* Portrait TikTok-style aspect frame: 9:16 ratio */}
      <div className="relative w-full aspect-[9/16] max-h-[520px] bg-black rounded-xl overflow-hidden shadow-inner border border-white/10 flex flex-col justify-between">
        
        {/* Absolute Top Status Overlay */}
        <div className="absolute top-0 inset-x-0 bg-gradient-to-b from-black/80 to-transparent p-4 flex items-center justify-between z-10 pointer-events-none">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-pulse" />
            <span className="text-[10px] font-mono tracking-wider text-zinc-300">RESOLVE SIMULATOR v1.2</span>
          </div>
          <span className="text-[10px] font-mono bg-indigo-600/20 border border-indigo-500/30 px-2 py-0.5 rounded text-indigo-300 uppercase">
            {archetype}
          </span>
        </div>

        {/* The video frame */}
        <div className="absolute inset-0 flex items-center justify-center bg-zinc-900">
          {activeClip?.stockVideoFallbackUrl ? (
            <video
              ref={videoRef}
              src={activeClip.stockVideoFallbackUrl}
              className={`w-full h-full object-cover transition-all duration-300 ${getFilterStyles()}`}
              muted
              playsInline
              loop
            />
          ) : (
            <div className="flex flex-col items-center text-center p-6 text-zinc-500">
              <Film className="w-12 h-12 mb-3 stroke-[1.5] text-zinc-600" />
              <p className="text-xs font-mono">No recommended video source</p>
            </div>
          )}

          {/* Aesthetic CSS Overlays based on Archetype */}
          {showFilters && (
            <>
              {archetype === "lofi" && (
                <div className="absolute inset-0 pointer-events-none bg-amber-500/10 mix-blend-color-burn" />
              )}
              {archetype === "phonk" && (
                <div className="absolute inset-0 pointer-events-none bg-zinc-950/20 mix-blend-difference" />
              )}
              {archetype === "cyberpunk" && (
                <div className="absolute inset-0 pointer-events-none bg-cyan-500/10 mix-blend-color-dodge" />
              )}
              
              {/* Retro Film Scanlines Overlay */}
              <div className="absolute inset-0 pointer-events-none bg-scanlines opacity-[0.03]" />
              {/* Vintage Film Noise / Dust overlay simulation */}
              <div className="absolute inset-0 pointer-events-none opacity-[0.08] mix-blend-overlay bg-film-noise" />
            </>
          )}

          {/* Dynamic "Beat Cut Splash / Shake" Animation Triggered on Cuts */}
          {isPlaying && Math.abs((currentTime % 1.2)) < 0.15 && (
            <div className="absolute inset-0 bg-white/10 pointer-events-none mix-blend-screen transition-opacity duration-150 animate-flash" />
          )}
        </div>

        {/* Absolute Bottom Info Overlay */}
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4 flex flex-col gap-1 z-10 text-white pointer-events-none">
          <span className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase">
            CLIP {activeClipIndex + 1} OF {clips.length}
          </span>
          <h4 className="text-sm font-semibold tracking-tight text-white drop-shadow-md truncate">
            {activeClip?.title || "Loading..."}
          </h4>
          <p className="text-[11px] text-zinc-300 italic line-clamp-1 drop-shadow-sm font-light">
            Vibe: {activeClip?.aestheticVibe}
          </p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-[9px] bg-red-600/90 text-white font-semibold font-mono px-1.5 py-0.5 rounded">
              FX
            </span>
            <span className="text-[9px] font-mono text-zinc-300 truncate">
              {activeClip?.resolveEffect || "Cut transition"}
            </span>
          </div>
        </div>
      </div>

      {/* Control Station Panel */}
      <div className="w-full mt-4 flex flex-col gap-3">
        {/* Timeline Slider */}
        <div className="flex flex-col gap-1 w-full">
          <div className="flex justify-between items-center text-[11px] font-mono text-gray-400">
            <span>{currentTime.toFixed(2)}s</span>
            <span>{totalDuration.toFixed(2)}s</span>
          </div>
          <input
            type="range"
            min={0}
            max={totalDuration}
            step={0.01}
            value={currentTime}
            onChange={handleSeek}
            className="w-full accent-indigo-500 bg-white/5 h-1.5 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        {/* Player Controls Buttons */}
        <div className="flex items-center justify-between mt-1">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (audioRef.current) {
                  audioRef.current.currentTime = 0;
                  setCurrentTime(0);
                }
              }}
              title="Reset Timeline"
              className="p-2 rounded-lg bg-white/5 text-gray-400 hover:text-white border border-white/5 active:bg-white/10 transition"
              id="reset-preview-button"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`flex items-center justify-center gap-2 px-5 py-2 rounded-xl text-white font-medium text-xs transition shadow-lg ${
                isPlaying
                  ? "bg-red-600 hover:bg-red-700 shadow-red-900/20"
                  : "bg-indigo-600 hover:bg-indigo-500 shadow-indigo-500/20"
              }`}
              id="play-pause-preview-button"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-white" />
                  Pause Preview
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  Play Preview
                </>
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              title={showFilters ? "Disable Aesthetic Filters" : "Enable Aesthetic Filters"}
              className={`p-2 rounded-lg border transition ${
                showFilters
                  ? "bg-indigo-950/40 text-indigo-400 border-indigo-800/60"
                  : "bg-white/5 text-gray-400 border-white/5"
              }`}
              id="toggle-filters-button"
            >
              {showFilters ? <Sparkles className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>

            {/* Volume */}
            <div className="flex items-center gap-1.5 bg-white/5 border border-white/5 rounded-lg px-2 py-1">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className="text-gray-400 hover:text-white"
                id="toggle-mute-button"
              >
                <Volume2 className={`w-3.5 h-3.5 ${isMuted ? "opacity-40 line-through" : ""}`} />
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => setVolume(parseFloat(e.target.value))}
                className="w-12 accent-indigo-400 bg-white/10 h-1 rounded cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Selected Soundtrack Status */}
        <div className="bg-[#141417] border border-white/5 p-2.5 rounded-xl flex items-center justify-between text-xs">
          <div className="flex flex-col">
            <span className="text-[10px] font-mono text-gray-500">SOUNDTRACK SYNC</span>
            <span className="font-semibold text-gray-200 truncate max-w-[180px]">{musicName}</span>
          </div>
          <span className="font-mono text-[10px] bg-white/5 border border-white/10 px-2 py-0.5 rounded text-gray-400">
            {clips.length > 0 ? (60 / (totalDuration / clips.length)).toFixed(0) : 0} Avg cuts/m
          </span>
        </div>
      </div>
    </div>
  );
}
