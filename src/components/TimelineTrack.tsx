import React from "react";
import { Music, Video, Star } from "lucide-react";
import { ClipItem } from "../types";

interface TimelineTrackProps {
  clips: ClipItem[];
  currentTime: number;
  onSeek: (seconds: number) => void;
  activeClipIndex: number;
  setActiveClipIndex: (index: number) => void;
}

export default function TimelineTrack({
  clips,
  currentTime,
  onSeek,
  activeClipIndex,
  setActiveClipIndex,
}: TimelineTrackProps) {
  const totalDuration = clips.length > 0 ? clips[clips.length - 1].timelineEndSeconds : 30;

  // Handler when clicking on a clip block in the timeline
  const handleClipClick = (clip: ClipItem, index: number) => {
    setActiveClipIndex(index);
    onSeek(clip.timelineStartSeconds);
  };

  return (
    <div className="w-full bg-[#0F0F11] p-4 rounded-xl border border-white/5 shadow-xl" id="davinci-timeline-track">
      <div className="flex items-center justify-between mb-3 border-b border-white/5 pb-2">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-gray-300">
            DaVinci Resolve Timeline V1/A1
          </h3>
        </div>
        <span className="text-[10px] font-mono text-gray-500">
          Duration: {totalDuration.toFixed(2)}s | 24 fps
        </span>
      </div>

      {/* The main scrollable timeline track system */}
      <div className="relative w-full overflow-x-auto select-none pt-4 bg-[#0A0A0B] rounded-lg p-2.5 border border-white/5">
        <div className="relative min-w-[640px] h-32 flex flex-col gap-2">
          
          {/* Timecode ticks and labels */}
          <div className="relative h-5 border-b border-white/5 text-[9px] font-mono text-gray-500">
            {Array.from({ length: Math.ceil(totalDuration) + 1 }).map((_, sec) => {
              const percentage = (sec / totalDuration) * 100;
              if (percentage > 100) return null;
              return (
                <div
                  key={sec}
                  className="absolute bottom-0 flex flex-col items-center"
                  style={{ left: `${percentage}%` }}
                >
                  <span className="mb-0.5">{sec}s</span>
                  <div className="w-px h-1.5 bg-gray-800" />
                </div>
              );
            })}
          </div>

          {/* Track V1: Video Blocks */}
          <div className="relative flex items-center h-10 bg-[#0F0F11]/40 rounded-md border border-white/5 p-0.5">
            <div className="absolute left-2 text-gray-400 font-mono text-[9px] font-bold z-10 flex items-center gap-1 bg-[#0F0F11]/80 px-1 py-0.5 rounded border border-white/10">
              <Video className="w-2.5 h-2.5" />
              V1
            </div>

            {/* Render video segments proportionate to their timeline durations */}
            <div className="relative w-full h-full flex">
              {clips.map((clip, i) => {
                const widthPercent = ((clip.timelineEndSeconds - clip.timelineStartSeconds) / totalDuration) * 100;
                const isActive = activeClipIndex === i;

                return (
                  <button
                    key={clip.index}
                    onClick={() => handleClipClick(clip, i)}
                    style={{ width: `${widthPercent}%` }}
                    className={`h-full relative overflow-hidden transition-all duration-150 border-r border-[#0A0A0B]/60 text-left p-1 flex flex-col justify-between group active:scale-[0.99] ${
                      isActive
                        ? "bg-indigo-600/30 border-y-2 border-y-indigo-500 shadow-md shadow-indigo-500/10 text-indigo-100 font-semibold"
                        : "bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white"
                    }`}
                  >
                    <div className="text-[10px] font-medium truncate leading-tight">
                      {clip.index}. {clip.title}
                    </div>
                    
                    <div className="flex items-center justify-between text-[8px] font-mono text-gray-400">
                      <span>{(clip.timelineEndSeconds - clip.timelineStartSeconds).toFixed(1)}s</span>
                      <span className="bg-[#0A0A0B]/60 px-1 rounded truncate max-w-[60px] text-gray-500 group-hover:text-gray-300">
                        {clip.resolveEffect.split(" ")[0] || "Cut"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Track A1: Audio Music Track */}
          <div className="relative flex items-center h-8 bg-indigo-950/10 rounded-md border border-indigo-900/20 p-0.5">
            <div className="absolute left-2 text-indigo-400/70 font-mono text-[9px] font-bold z-10 flex items-center gap-1 bg-[#0F0F11]/90 px-1 py-0.5 rounded border border-indigo-900/20">
              <Music className="w-2.5 h-2.5" />
              A1
            </div>

            {/* Direct full-timeline music block representing the audio waveform */}
            <div className="w-full h-full bg-indigo-950/30 rounded flex items-center px-4 overflow-hidden border border-indigo-900/30">
              <div className="w-full h-3 flex items-center justify-around gap-0.5 opacity-40">
                {Array.from({ length: 48 }).map((_, i) => {
                  const h = 2 + Math.abs(Math.sin(i * 0.3)) * 8;
                  return (
                    <div
                      key={i}
                      className="bg-indigo-500/80 rounded"
                      style={{ height: `${h}px`, width: "2px" }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Vertical Red Playhead Indicator Line */}
          {totalDuration > 0 && (
            <div
              className="absolute top-0 bottom-0 w-[2px] bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)] z-20 pointer-events-none transition-all duration-75"
              style={{ left: `${(currentTime / totalDuration) * 100}%` }}
            >
              {/* Playhead Handle Drag Cap */}
              <div className="absolute -top-1 -left-[5px] w-3 h-3 bg-indigo-500 rounded-full border border-white" />
            </div>
          )}

          {/* Beat cut marker notches */}
          <div className="absolute inset-x-0 bottom-1 flex pointer-events-none">
            {clips.map((clip, i) => {
              if (i === 0) return null;
              const percentage = (clip.timelineStartSeconds / totalDuration) * 100;
              return (
                <div
                  key={i}
                  className="absolute flex flex-col items-center justify-center text-[8px] z-30"
                  style={{ left: `${percentage}%` }}
                >
                  <div className="w-0.5 h-full min-h-[110px] bg-dashed border-l border-indigo-500/30" />
                  <div className="bg-indigo-600 border border-indigo-400 text-white px-1.5 py-0.5 rounded-sm flex items-center gap-0.5 font-bold scale-75 -translate-y-2 shadow-[0_0_8px_rgba(99,102,241,0.4)]">
                    <Star className="w-2 h-2 fill-white" />
                    <span>Cut</span>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </div>

      <div className="mt-3 flex items-center gap-4 text-[10px] text-gray-500 font-mono">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 bg-white/5 border border-white/10 rounded-sm" />
          <span>V1 recommended aesthetic clips</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 bg-indigo-950/30 border border-indigo-900/40 rounded-sm" />
          <span>A1 soundbeat guide</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-3 bg-indigo-500 rounded-sm" />
          <span>Automatic cut markers on the beat</span>
        </div>
      </div>
    </div>
  );
}
