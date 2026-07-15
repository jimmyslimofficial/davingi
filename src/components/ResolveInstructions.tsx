import React, { useState } from "react";
import { Download, Copy, Check, FileCode, HelpCircle, Terminal, RefreshCw, Layers } from "lucide-react";
import { ClipItem } from "../types";

interface ResolveInstructionsProps {
  timelineName: string;
  clips: ClipItem[];
  musicTrackName: string;
  musicBpm: number;
  pythonScript: string;
  xmlData: string;
  automationBrief: string;
  onAutomationBriefChange: (value: string) => void;
  onDownloadXml: () => void;
  onDownloadScript: () => void;
}

export default function ResolveInstructions({
  timelineName,
  clips,
  musicTrackName,
  musicBpm,
  pythonScript,
  xmlData,
  automationBrief,
  onAutomationBriefChange,
  onDownloadXml,
  onDownloadScript,
}: ResolveInstructionsProps) {
  const [copied, setCopied] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"xml" | "python" | "guide">("xml");

  const handleCopyCode = () => {
    navigator.clipboard.writeText(pythonScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full bg-[#0F0F11] p-6 rounded-2xl border border-white/5 shadow-xl flex flex-col gap-4" id="resolve-export-panel">
      
      {/* Header Tabs */}
      <div className="flex flex-col gap-1.5 border-b border-white/5 pb-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-mono font-bold uppercase tracking-widest text-gray-300">
            DaVinci Resolve Export Studio
          </h2>
          <span className="text-[10px] bg-indigo-950/40 text-indigo-400 font-mono font-semibold px-2 py-0.5 rounded border border-indigo-800/60">
            Studio Connected
          </span>
        </div>
        <p className="text-xs text-gray-500">
          Sync your browser choices directly with DaVinci Resolve to complete the final high-end render.
        </p>

        {/* Tab Buttons */}
        <div className="flex gap-2 mt-3 bg-white/5 p-1 rounded-lg border border-white/5">
          <button
            onClick={() => setActiveTab("xml")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition ${
              activeTab === "xml"
                ? "bg-[#141417] text-white shadow-sm"
                : "text-gray-400 hover:text-white"
            }`}
            id="tab-xml-button"
          >
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            FCP 7 XML
          </button>
          
          <button
            onClick={() => setActiveTab("python")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition ${
              activeTab === "python"
                ? "bg-[#141417] text-white shadow-sm"
                : "text-gray-400 hover:text-white"
            }`}
            id="tab-python-button"
          >
            <Terminal className="w-3.5 h-3.5 text-indigo-400" />
            Python Script
          </button>

          <button
            onClick={() => setActiveTab("guide")}
            className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition ${
              activeTab === "guide"
                ? "bg-[#141417] text-white shadow-sm"
                : "text-gray-400 hover:text-white"
            }`}
            id="tab-guide-button"
          >
            <HelpCircle className="w-3.5 h-3.5 text-indigo-400" />
            Relink Guide
          </button>
        </div>
      </div>

      <div className="bg-[#141417]/60 border border-white/5 p-4 rounded-xl flex flex-col gap-2">
        <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-widest">
          REVIEW AUTOMATION BRIEF
        </span>
        <textarea
          value={automationBrief}
          onChange={(e) => onAutomationBriefChange(e.target.value)}
          className="w-full h-32 bg-[#0A0A0B] border border-white/5 rounded-xl p-3 text-[11px] text-gray-300 focus:outline-none focus:border-indigo-500 resize-none"
        />
      </div>

      {/* Content of the Active Tab */}
      {activeTab === "xml" && (
        <div className="flex flex-col gap-3">
          <div className="bg-[#141417]/60 border border-white/5 p-4 rounded-xl flex flex-col gap-2">
            <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-widest">
              METHOD A: STANDARD XML IMPORT (RECOMMENDED)
            </span>
            <p className="text-xs text-gray-400 leading-relaxed">
              Importing an FCP 7 XML timeline is the easiest way to recreate your edit.
              It instantly builds the vertical 1080x1920 TikTok project, maps all clips to the precise timing,
              creates cutting markers, and sets up your background audio track.
            </p>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="text-[10px] bg-[#0A0A0B] text-gray-400 border border-white/5 px-2 py-0.5 rounded font-mono">
                Frame Rate: 24fps
              </span>
              <span className="text-[10px] bg-[#0A0A0B] text-gray-400 border border-white/5 px-2 py-0.5 rounded font-mono">
                Resolution: 1080 x 1920
              </span>
              <span className="text-[10px] bg-[#0A0A0B] text-gray-400 border border-white/5 px-2 py-0.5 rounded font-mono">
                Track Format: V1/A1 Split
              </span>
            </div>
          </div>

          {/* Download XML Button */}
          <button
            onClick={onDownloadXml}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 transition text-white py-3 rounded-xl font-medium text-xs font-mono tracking-widest shadow-lg shadow-indigo-500/20 active:scale-[0.99] uppercase"
            id="download-xml-button"
          >
            <Download className="w-4 h-4" />
            DOWNLOAD DAVINCI XML TIMELINE
          </button>
        </div>
      )}

      {activeTab === "python" && (
        <div className="flex flex-col gap-3">
          <div className="bg-[#141417]/60 border border-white/5 p-4 rounded-xl flex flex-col gap-2">
            <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-widest">
              METHOD B: INTERNAL PYTHON CONSOLE AUTOMATION
            </span>
            <p className="text-xs text-gray-400 leading-relaxed">
              DaVinci Resolve Studio supports executing Python code inside its console.
              This automation script automatically constructs the project, configures the frame rate,
              places beat markers on the timeline, and outputs clip timings directly inside the console logs.
            </p>
          </div>

          {/* Interactive Code block preview */}
          <div className="relative border border-white/5 rounded-xl overflow-hidden bg-black max-h-[220px] flex flex-col">
            <div className="flex items-center justify-between px-4 py-2 border-b border-white/5 bg-[#0A0A0B]">
              <span className="text-[10px] font-mono text-gray-500">resolve_tiktok_sync.py</span>
              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-white font-mono"
                id="copy-script-button"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-indigo-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied!" : "Copy Code"}
              </button>
            </div>
            <pre className="p-4 text-[10px] font-mono text-gray-400 overflow-y-auto leading-normal select-all">
              {pythonScript}
            </pre>
          </div>

          <div className="flex gap-2">
            <button
              onClick={onDownloadScript}
              className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 py-2.5 rounded-xl text-xs font-semibold"
              id="download-python-script-button"
            >
              <Download className="w-4 h-4" />
              Download Script (.py)
            </button>
          </div>
        </div>
      )}

      {activeTab === "guide" && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 text-xs text-gray-400 leading-relaxed">
            
            {/* Step 1 */}
            <div className="flex gap-3 bg-[#141417]/40 border border-white/5 p-3 rounded-xl">
              <div className="w-6 h-6 rounded-full bg-indigo-950 border border-indigo-800 text-indigo-400 flex items-center justify-center font-bold font-mono text-[11px] shrink-0">
                1
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-semibold text-gray-200 uppercase text-[10px] font-mono tracking-widest">
                  Download Aesthetic Assets
                </span>
                <p>
                  Search on Pexels/Pixabay or copy the direct links below.
                  Download them onto your computer.
                </p>
                <div className="mt-2 flex flex-col gap-1.5 max-h-[160px] overflow-y-auto pr-2">
                  {clips.map((clip, i) => (
                    <div key={i} className="bg-black/40 border border-white/5 rounded p-1.5 text-[10px] flex items-center justify-between">
                      <span className="truncate max-w-[150px] text-gray-400 font-mono">
                        clip_{clip.index}.mp4
                      </span>
                      {clip.stockVideoFallbackUrl && (
                        <a
                          href={clip.stockVideoFallbackUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-indigo-400 hover:underline flex items-center gap-0.5 text-[9px]"
                        >
                          Direct link →
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex gap-3 bg-[#141417]/40 border border-white/5 p-3 rounded-xl">
              <div className="w-6 h-6 rounded-full bg-indigo-950 border border-indigo-800 text-indigo-400 flex items-center justify-center font-bold font-mono text-[11px] shrink-0">
                2
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-semibold text-gray-200 uppercase text-[10px] font-mono tracking-widest">
                  Place Assets in folder
                </span>
                <p>
                  Put your downloaded video clips and selected soundtrack in a single folder on your machine
                  (e.g., <code className="bg-black text-gray-300 px-1 py-0.5 rounded font-mono">C:\AestheticResolve\Media\</code>). Rename the clips to matches: <code className="text-gray-300 font-mono">clip_1.mp4</code>, <code className="text-gray-300 font-mono">clip_2.mp4</code>, etc.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex gap-3 bg-[#141417]/40 border border-white/5 p-3 rounded-xl">
              <div className="w-6 h-6 rounded-full bg-indigo-950 border border-indigo-800 text-indigo-400 flex items-center justify-center font-bold font-mono text-[11px] shrink-0">
                3
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-semibold text-gray-200 uppercase text-[10px] font-mono tracking-widest">
                  Import FCP XML Timeline
                </span>
                <p>
                  Open DaVinci Resolve. Go to <code className="text-gray-300 font-mono">File &gt; Import &gt; Timeline...</code> and select your downloaded FCP XML file.
                  If prompted, choose the folder where your assets are saved to automatically link everything in one second!
                </p>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
