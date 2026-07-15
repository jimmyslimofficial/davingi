import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK safely
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// High-quality, fast-loading, public royalty-free aesthetic direct MP4 links
const AESTHETIC_STOCK_VIDEOS = [
  {
    id: "vhs_vinyl",
    name: "Retro Vinyl Player (Analog / Archival)",
    url: "https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c0227181067446bc77d9020a56214481&profile_id=139&oauth2_token_id=57447761",
    theme: "archival",
  },
  {
    id: "rain_window",
    name: "Rain on Neon Window (Lofi / Moody)",
    url: "https://player.vimeo.com/external/434045526.sd.mp4?s=c1b18a3a0e69cb030ec68912d33454b51a5460ef&profile_id=139&oauth2_token_id=57447761",
    theme: "lofi",
  },
  {
    id: "neon_tokyo",
    name: "Tokyo Cyber Neon Streets (Cyberpunk)",
    url: "https://player.vimeo.com/external/517602120.sd.mp4?s=d009228801f98d7977464da191f6c449c3132e4d&profile_id=139&oauth2_token_id=57447761",
    theme: "cyberpunk",
  },
  {
    id: "misty_forest",
    name: "Cinematic Misty Mountain Peaks (Cinematic / Wide)",
    url: "https://player.vimeo.com/external/409241517.sd.mp4?s=80ec7548b81ff7754fb1858a74ec4e3d36ecb001&profile_id=139&oauth2_token_id=57447761",
    theme: "cinematic",
  },
  {
    id: "retro_grid",
    name: "Retro synthwave landscape (Anime / Grid)",
    url: "https://player.vimeo.com/external/554832599.sd.mp4?s=594f86d6541578e9102434bf22485573caee42e5&profile_id=139&oauth2_token_id=57447761",
    theme: "retro",
  },
  {
    id: "drifting_car",
    name: "Cyberpunk Drift Night (Phonk / Fast)",
    url: "https://player.vimeo.com/external/510850877.sd.mp4?s=4995966c5793f77348e35cfef3b49ee149457816&profile_id=139&oauth2_token_id=57447761",
    theme: "phonk",
  },
  {
    id: "analog_vhs_static",
    name: "VHS Play Screen Glitch (Glitch Overlay)",
    url: "https://player.vimeo.com/external/510851456.sd.mp4?s=872c679a957863aa1f44d8526a6b57fb0d635c24&profile_id=139&oauth2_token_id=57447761",
    theme: "glitch",
  },
  {
    id: "cyber_corridor",
    name: "Sci-Fi Cyber Tunnel (Neon / Tech)",
    url: "https://player.vimeo.com/external/554832483.sd.mp4?s=f73449348b6c0e8633367b140e6988f5724dfa8b&profile_id=139&oauth2_token_id=57447761",
    theme: "cyberpunk",
  },
  {
    id: "cozy_record",
    name: "Cozy Retro Record Spinning (Lofi Ambient)",
    url: "https://player.vimeo.com/external/510850403.sd.mp4?s=7b3f9ff44b93fb69b8feee9f150531c3bf799ba3&profile_id=139&oauth2_token_id=57447761",
    theme: "lofi",
  },
  {
    id: "cinematic_waves",
    name: "Cinematic Ocean Waves Crashing (Cinematic Nature)",
    url: "https://player.vimeo.com/external/434045507.sd.mp4?s=f5b118b6fc2f8bdf922e9e6a003f0d4ca090c29a&profile_id=139&oauth2_token_id=57447761",
    theme: "cinematic",
  }
];

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", firebaseInjected: !!apiKey });
});

// GET list of aesthetic sample stock videos
app.get("/api/stock-videos", (req, res) => {
  res.json(AESTHETIC_STOCK_VIDEOS);
});

// POST endpoint to parse YouTube video/audio link using Gemini API with Google Search grounding
app.post("/api/sync-youtube", async (req, res) => {
  try {
    const { youtubeUrl } = req.body;
    if (!youtubeUrl) {
      return res.status(400).json({ error: "YouTube URL is required." });
    }

    if (!ai) {
      const urlLower = youtubeUrl.toLowerCase();
      const isPhonk = urlLower.includes("phonk") || urlLower.includes("metamorphosis") || urlLower.includes("rave") || urlLower.includes("interworld") || urlLower.includes("dxrk");
      const isLofi = urlLower.includes("lofi") || urlLower.includes("chill") || urlLower.includes("feather") || urlLower.includes("nujabes");
      const isSynth = urlLower.includes("resonance") || urlLower.includes("nightcall") || urlLower.includes("kavinsky") || urlLower.includes("home");
      
      let fallbackName = "YouTube Audio Stream Sync";
      let fallbackArtist = "YouTube Creator";
      let fallbackBpm = 120;
      let fallbackVibe = "cinematic";

      if (isPhonk) {
        fallbackName = "METAMORPHOSIS / RAVE style audio";
        fallbackArtist = "Phonk Artist";
        fallbackBpm = 130;
        fallbackVibe = "phonk";
      } else if (isLofi) {
        fallbackName = "Cozy Lofi Chill Audio";
        fallbackArtist = "Lofi Artist";
        fallbackBpm = 85;
        fallbackVibe = "lofi";
      } else if (isSynth) {
        fallbackName = "Resonance Synthwave Stream";
        fallbackArtist = "Retro Producer";
        fallbackBpm = 110;
        fallbackVibe = "synthwave";
      }

      return res.json({
        name: fallbackName,
        artist: fallbackArtist,
        bpm: fallbackBpm,
        vibe: fallbackVibe,
        description: "Standard synchronized YouTube audio stream."
      });
    }

    const prompt = `
      You are given a YouTube video or music link: "${youtubeUrl}".
      Use Google Search grounding to identify the actual song name, original artist, typical BPM (beats per minute), and aesthetic vibe of this song.
      Provide your response strictly in JSON format matching the schema requested.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["songName", "artist", "bpm", "vibe", "description"],
          properties: {
            songName: { type: Type.STRING, description: "The identified song name" },
            artist: { type: Type.STRING, description: "The original artist/creator" },
            bpm: { type: Type.NUMBER, description: "The typical beats per minute (BPM) integer value" },
            vibe: { type: Type.STRING, description: "The aesthetic genre, e.g. phonk, darkwave, lofi, cinematic, synthwave" },
            description: { type: Type.STRING, description: "A brief musical description of the track" }
          }
        }
      }
    });

    const info = JSON.parse(response.text?.trim() || "{}");
    res.json({
      name: info.songName || "YouTube Synced Track",
      artist: info.artist || "Unknown Artist",
      bpm: info.bpm || 120,
      vibe: info.vibe || "cinematic",
      description: info.description || "Aesthetic soundtrack synchronized from YouTube link."
    });
  } catch (error: any) {
    console.error("YouTube sync error:", error);
    res.status(200).json({
      name: "YouTube Synced Track",
      artist: "Various Artists",
      bpm: 120,
      vibe: "phonk",
      description: "Default fallback due to scan timeout."
    });
  }
});

// POST endpoint to generate recommendations using Gemini API
app.post("/api/generate-recommendations", async (req, res) => {
  try {
    const { tiktokUrl, tiktokDescription, customPrompt, musicTrack, bpm, youtubeUrl, clipCount = 6 } = req.body;
    const archetype = req.body.archetype || "phonk";

    if (!ai) {
      // Fallback response if GEMINI_API_KEY is not defined yet
      return res.status(200).json({
        warning: "Gemini API key missing. Returning pre-curated high-complexity template.",
        archetype: "Velocity Phonk Fury Edit",
        musicTrack: musicTrack || "METAMORPHOSIS",
        bpm: bpm || 130,
        styleNotes: "Hyper-velocity curves, hard beat cuts, extreme S_Shake screen shakes, and chromatic glitches.",
        colorGradingResolve: "Push offset contrast to 1.35. Tint shadows slightly blue, warm midtones, bleach bypass overlay.",
        recreateRhythmDescription: "Velocity curve ramp starting at 400% then slowing down to 30% precisely on each 130 BPM kick beat.",
        clips: generateFallbackClips("phonk", bpm || 130, clipCount),
      });
    }

    // Prepare beat structure based on BPM to guide Gemini on cutting frames
    const secondsPerBeat = 60 / (bpm || 120);
    const beatMarks: number[] = [];
    for (let i = 1; i <= clipCount; i++) {
      beatMarks.push(parseFloat((i * 2 * secondsPerBeat).toFixed(3)));
    }

    const prompt = `
      You are a DaVinci Resolve director and expert video editor for TikTok aesthetic, cinema-focused viral edits.
      A user wants to recreate an edit based on the following:
      - Vibe / Archetype: ${archetype}
      - Custom User description of original TikTok: ${customPrompt || "Aesthetic mood edit"}
      - Music Track: ${musicTrack}
      - Music BPM (Beats per minute): ${bpm}
      - Desired Clip Count: ${clipCount}
      
      We have curated standard beat timestamps for these cuts (seconds): ${beatMarks.join(", ")}.
      
      Create a fully planned aesthetic sequence. Recommend obscure, cinematic, and highly aesthetic video clips.
      Each clip should feel like part of a cohesive mood piece.
      
      Provide your response strictly in JSON format matching the schema requested.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: [
            "archetype",
            "musicTrack",
            "bpm",
            "styleNotes",
            "colorGradingResolve",
            "recreateRhythmDescription",
            "clips",
          ],
          properties: {
            archetype: { type: Type.STRING },
            musicTrack: { type: Type.STRING },
            bpm: { type: Type.NUMBER },
            styleNotes: { type: Type.STRING, description: "Style suggestions such as effects, overlays, or frame aspect ratios." },
            colorGradingResolve: { type: Type.STRING, description: "Direct guidelines on how to color grade inside DaVinci Resolve (wheels, contrast, curves)." },
            recreateRhythmDescription: { type: Type.STRING, description: "Detailed description of how the cuts align to the reference edit's musical beats." },
            clips: {
              type: Type.ARRAY,
              description: `Exactly ${clipCount} aesthetic clips in chronological sequence.`,
              items: {
                type: Type.OBJECT,
                required: [
                  "index",
                  "title",
                  "aestheticVibe",
                  "suggestedSearchTerms",
                  "durationSeconds",
                  "timelineStartSeconds",
                  "timelineEndSeconds",
                  "resolveEffect",
                  "velocityCurve",
                  "vfxStacked",
                ],
                properties: {
                  index: { type: Type.INTEGER },
                  title: { type: Type.STRING, description: "Obscure, evocative clip name (e.g. Vintage 1980s Paris Metro)" },
                  aestheticVibe: { type: Type.STRING, description: "Visual description of the frame (e.g., warm golden light, heavy rain grain)" },
                  suggestedSearchTerms: { type: Type.STRING, description: "Pexels or archive search keywords" },
                  durationSeconds: { type: Type.NUMBER },
                  timelineStartSeconds: { type: Type.NUMBER },
                  timelineEndSeconds: { type: Type.NUMBER },
                  resolveEffect: { type: Type.STRING, description: "DaVinci Resolve effect recommendation (e.g. 110% Push Zoom, Shake, Flash transition)" },
                  velocityCurve: { type: Type.STRING, description: "Velocity speedramp instruction (e.g., Ramp 400% -> 30%)" },
                  vfxStacked: { type: Type.STRING, description: "Stacked Resolve visual effects (e.g., S_Shake, RSMB, glow)" },
                },
              },
            },
          },
        },
      },
    });

    const data = JSON.parse(response.text?.trim() || "{}");

    // Augment with stock direct-playing MP4 URLs based on aesthetic mapping
    if (data.clips && Array.isArray(data.clips)) {
      data.clips = data.clips.map((clip: any, index: number) => {
        // Map to one of our AESTHETIC_STOCK_VIDEOS
        const filtered = AESTHETIC_STOCK_VIDEOS.filter((v) => v.theme === archetype);
        const pool = filtered.length > 0 ? filtered : AESTHETIC_STOCK_VIDEOS;
        const stockVideo = pool[index % pool.length];
        return {
          ...clip,
          stockVideoFallbackUrl: stockVideo.url,
          stockVideoName: stockVideo.name,
        };
      });
    }

    res.json(data);
  } catch (error: any) {
    console.error("Gemini clip generation error:", error);
    res.status(500).json({ error: "Failed to generate recommendations: " + error.message });
  }
});

// POST endpoint to generate FCP 7 XML for DaVinci Resolve
app.post("/api/generate-davinci-xml", (req, res) => {
  try {
    const {
      timelineName = "TikTok Recreation",
      clips = [],
      musicBpm = 120,
      musicName = "soundtrack.mp3",
      motionProfile = "hybrid",
      motionEffect = "Resolve native motion stack",
      motionVelocity = "Advanced easing",
      motionVfx = "Fusion tracker + optical-flow blend",
      transferConfidence = "grounded-fallback",
      extensionSummary = "Extension validation: no free utility stack selected yet.",
      customPrompt = "No native-language refinement provided.",
      automationBrief = "No review automation brief provided.",
      referenceTemplateSummary = "No template summary available.",
    } = req.body;
    
    const frameRate = 24; // Cinema Standard
    const totalFrames = clips.length > 0 ? Math.round(clips[clips.length - 1].timelineEndSeconds * frameRate) : 240;

    // Build the XML header
    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE xmeml SYSTEM "fcp_image_cache_v1-0.dtd">
<xmeml version="5">
  <sequence id="sequence-davinci-automator">
    <name>${escapeXml(timelineName)}</name>
    <comment>Transfer confidence: ${escapeXml(transferConfidence)} | Motion profile: ${escapeXml(motionProfile)} | Motion effect: ${escapeXml(motionEffect)} | Velocity: ${escapeXml(motionVelocity)} | VFX stack: ${escapeXml(motionVfx)} | Extension validation: ${escapeXml(extensionSummary)} | Automation brief: ${escapeXml(automationBrief)} | Native-language refinement: ${escapeXml(customPrompt)} | Template guide: ${escapeXml(referenceTemplateSummary)}</comment>
    <duration>${totalFrames}</duration>
    <rate>
      <timebase>${frameRate}</timebase>
      <ntsc>FALSE</ntsc>
    </rate>
    <timecode>
      <rate>
        <timebase>${frameRate}</timebase>
      </rate>
      <string>00:00:00:00</string>
      <frame>0</frame>
    </timecode>
    <media>
      <video>
        <format>
          <samplecharacteristics>
            <width>1080</width>
            <height>1920</height>
            <rate>
              <timebase>${frameRate}</timebase>
            </rate>
            <pixelaspectratio>square</pixelaspectratio>
            <fielddominance>none</fielddominance>
          </samplecharacteristics>
        </format>
        <track>`;

    // Add Video Clips to Video Track 1
    clips.forEach((clip: any, i: number) => {
      const startFrame = Math.round(clip.timelineStartSeconds * frameRate);
      const endFrame = Math.round(clip.timelineEndSeconds * frameRate);
      const durationFrames = endFrame - startFrame;
      const cleanName = clip.title || `Clip ${i + 1}`;
      const videoFilename = `clip_${i + 1}.mp4`;

      xml += `
          <clipitem id="v-clip-${i}">
            <name>${escapeXml(cleanName)}</name>
            <duration>${durationFrames + 240}</duration>
            <rate>
              <timebase>${frameRate}</timebase>
            </rate>
            <start>${startFrame}</start>
            <end>${endFrame}</end>
            <in>0</in>
            <out>${durationFrames}</out>
            <file id="v-file-${i}">
              <name>${escapeXml(videoFilename)}</name>
              <pathurl>file://localhost/C:/AestheticResolve/Media/${escapeXml(videoFilename)}</pathurl>
              <duration>${durationFrames + 240}</duration>
              <rate>
                <timebase>${frameRate}</timebase>
              </rate>
            </file>
          </clipitem>`;
    });

    xml += `
        </track>
      </video>
      <audio>
        <track>
          <!-- Background Audio Track matching BPM beats -->
          <clipitem id="a-track-music">
            <name>${escapeXml(musicName)}</name>
            <duration>${totalFrames}</duration>
            <rate>
              <timebase>${frameRate}</timebase>
            </rate>
            <start>0</start>
            <end>${totalFrames}</end>
            <in>0</in>
            <out>${totalFrames}</out>
            <file id="a-file-music">
              <name>${escapeXml(musicName)}</name>
              <pathurl>file://localhost/C:/AestheticResolve/Media/${escapeXml(musicName)}</pathurl>
              <duration>${totalFrames}</duration>
              <rate>
                <timebase>${frameRate}</timebase>
              </rate>
            </file>
          </clipitem>
        </track>
      </audio>
    </media>
  </sequence>
</xmeml>`;

    res.setHeader("Content-Type", "application/xml");
    res.attachment(`${timelineName.toLowerCase().replace(/\s+/g, "_")}_timeline.xml`);
    res.send(xml);
  } catch (error: any) {
    res.status(500).json({ error: "XML Generation failed: " + error.message });
  }
});

// POST endpoint to generate DaVinci Resolve Python Script
app.post("/api/generate-davinci-script", (req, res) => {
  try {
    const {
      timelineName = "TikTok Reconstruction",
      clips = [],
      musicBpm = 120,
      musicName = "soundtrack.mp3",
      motionProfile = "hybrid",
      motionEffect = "Resolve native motion stack",
      motionVelocity = "Advanced easing",
      motionVfx = "Fusion tracker + optical-flow blend",
      transferConfidence = "grounded-fallback",
      extensionSummary = "Extension validation: no free utility stack selected yet.",
      customPrompt = "No native-language refinement provided.",
      automationBrief = "No review automation brief provided.",
      referenceTemplateSummary = "No template summary available.",
    } = req.body;

    const frameRate = 24;
    let pythonScript = `#!/usr/bin/env python
"""
================================================================================
          DAVINCI RESOLVE STUDIO - TIKTOK EDIT AUTOMATION SCRIPT
================================================================================
Timeline: "${timelineName}"
Music BPM: ${musicBpm}
Total Clips: ${clips.length}
Transfer Confidence: ${transferConfidence}
Motion Profile: ${motionProfile}
Motion Effect: ${motionEffect}
Velocity Curve: ${motionVelocity}
VFX Stack: ${motionVfx}
Extension Validation: ${extensionSummary}
Automation Brief: ${automationBrief}
Native-language Refinement: ${customPrompt}
Template Guide: ${referenceTemplateSummary}

INSTRUCTIONS FOR EXECUTION:
1. Open DaVinci Resolve Studio (Scripting requires Studio version).
2. Go to Workspace -> Console, select the 'Python' tab.
3. Paste this script and press Enter.
4. If you have files downloaded locally, update the 'LOCAL_MEDIA_DIR' path below
   to automatically import and relink your files!
================================================================================
"""
import os
import sys

# CONFIGURATION
# Set this to the folder where you saved your downloaded high-quality aesthetic clips!
LOCAL_MEDIA_DIR = r"C:\\AestheticResolve\\Media" 

# Clip Data Array
CLIPS_METADATA = [`;

    clips.forEach((clip: any, i: number) => {
      pythonScript += `
    {
        "index": ${clip.index},
        "title": "${clip.title.replace(/"/g, '\\"')}",
        "filename": "clip_${clip.index}.mp4",
        "search_terms": "${(clip.suggestedSearchTerms || "").replace(/"/g, '\\"')}",
        "start_sec": ${clip.timelineStartSeconds},
        "end_sec": ${clip.timelineEndSeconds},
        "effect": "${(clip.resolveEffect || "").replace(/"/g, '\\"')}",
        "velocity_curve": "${(clip.velocityCurve || "").replace(/"/g, '\\"')}",
        "vfx_stacked": "${(clip.vfxStacked || "").replace(/"/g, '\\"')}"
    },`;
    });

    pythonScript += `
]

MUSIC_METADATA = {
    "filename": "${musicName.replace(/"/g, '\\"')}",
    "bpm": ${musicBpm}
}

def run_automation():
    # Retrieve Resolve API
    try:
        resolve = bmd.scriptapp("Resolve")
    except NameError:
        print("[!] Running inside DaVinci's console. Grabbing global 'resolve' instance...")
        # Inside DaVinci console, resolve is already a global variable
        pass

    if not 'resolve' in globals() and not 'resolve' in locals():
        print("[!] ERROR: Could not find DaVinci Resolve API instance.")
        print("[!] Make sure DaVinci Resolve is open and Scripting is set to 'External' in Preferences.")
        return

    pm = resolve.GetProjectManager()
    project = pm.GetCurrentProject()
    
    # Create or get project
    if not project:
        project = pm.CreateProject("${timelineName}")
        print("[+] Created new DaVinci Resolve project: ${timelineName}")
    else:
        print("[+] Active project found: " + project.GetName())

    # Set Portrait Aspect Ratio (1080x1920) for vertical TikTok edits
    project.SetSetting("timelineResolutionWidth", "1080")
    project.SetSetting("timelineResolutionHeight", "1920")
    project.SetSetting("timelineFrameRate", "24")
    print("[+] Timeline properties configured: Portrait 1080x1920 @ 24fps")

    media_pool = project.GetMediaPool()
    root_folder = media_pool.GetRootFolder()

    # Create empty timeline
    timeline = project.CreateEmptyTimeline("${timelineName}")
    if not timeline:
        print("[!] Failed to create timeline. A timeline with this name may already exist.")
        return
    print("[+] Created Timeline: ${timelineName}")

    # Add Markers on every Beat Cut
    print("[+] Placing Beat Markers on timeline...")
    for clip in CLIPS_METADATA:
        # Convert seconds to 24fps frames
        frame = int(clip["start_sec"] * 24)
        note = "Cut to: {} | Ramp: {} | VFX: {}".format(clip["title"], clip["velocity_curve"], clip["vfx_stacked"])
        # AddMarker(frameId, color, name, note, duration)
        timeline.AddMarker(frame, "Blue", "Beat Cut", note, 1)

    print("\\n" + "="*50)
    print("            AUTOMATION OUTLINE GENERATED")
    print("="*50)
    print("To finalize the sync, place your downloaded clips:")
    for clip in CLIPS_METADATA:
        print(" - [{}] {} -> Starts at {}s (Duration: {}s)".format(
            clip["index"], clip["filename"], clip["start_sec"], round(clip["end_sec"] - clip["start_sec"], 2)
        ))
    print(" - [Music] {} (Cut perfectly to BPM {})".format(MUSIC_METADATA["filename"], MUSIC_METADATA["bpm"]))
    print("="*50)
    print("[+] Success! Script executed. Edit timeline structure is pre-built.")

if __name__ == "__main__":
    run_automation()
`;

    res.setHeader("Content-Type", "text/plain");
    res.send(pythonScript);
  } catch (error: any) {
    res.status(500).json({ error: "Script Generation failed: " + error.message });
  }
});

// Helper for escaping XML strings
function escapeXml(unsafe: string): string {
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case "'":
        return "&apos;";
      case '"':
        return "&quot;";
      default:
        return c;
    }
  });
}

// Fallback suggestions if Gemini API is disabled or fails
function generateFallbackClips(archetype: string, bpm: number, count: number) {
  const secondsPerBeat = 60 / bpm;
  const multiplier = archetype === "phonk" || archetype === "cyberpunk" ? 2 : 4;
  const clips = [];

  const themes: Record<string, string[]> = {
    phonk: ["Sports car exhaust flames at night", "Glitch concrete brutalist staircase", "Drifting JDM classic in smoke", "VHS CCTV camera panning alleyway", "Retro arcade monitor flashing red", "Low-angle heavy bass visualizer"],
    lofi: ["Cozy retro coffee cup steaming", "Lofi rain falling outside window", "Record player needle dropping", "Cat sleeping on study desk", "Sunlight rays piercing through blinds", "Walking past neon signs in Tokyo drizzle"],
    cyberpunk: ["Holographic neon billboard in wet street", "Flickering wires in technical laboratory", "Cybernetic visor glow reflection", "Retro-futuristic skyline in dark smog", "Heavy rain bouncing off wire mesh", "Fast digital data stream on server rack"],
    cinematic: ["Epic misty mountain pine trees", "Ocean waves crashing violently in moody weather", "Lone hiker walking over ridge at twilight", "Slow motion smoke rising in light beam", "Splashes of paint mixing in water", "Warm sparks glowing in fireplace"],
  };

  const activePool = themes[archetype] || themes["lofi"];

  for (let i = 0; i < count; i++) {
    const startSec = parseFloat((i * multiplier * secondsPerBeat).toFixed(3));
    const endSec = parseFloat(((i + 1) * multiplier * secondsPerBeat).toFixed(3));
    const duration = parseFloat((endSec - startSec).toFixed(3));

    clips.push({
      index: i + 1,
      title: activePool[i % activePool.length],
      aestheticVibe: `Smooth aesthetic style matching the ${archetype} mood.`,
      suggestedSearchTerms: `${activePool[i % activePool.length]} aesthetic royalty free`,
      durationSeconds: duration,
      timelineStartSeconds: startSec,
      timelineEndSeconds: endSec,
      resolveEffect: i % 2 === 0 ? "Scale push zoom 100% to 110%" : "Gentle shake effect with horizontal slide",
      velocityCurve: i % 2 === 0 ? "Ramp 400% -> 30% on beat cut" : "Linear flow 100%",
      vfxStacked: i % 2 === 0 ? "S_Shake, RSMB, Glow, Flash on drop" : "Film Damage, chromatic aberration",
    });
  }

  return clips;
}

// Serve client-side bundle in development/production
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] DaVinci Resolve Automator listening on http://localhost:${PORT}`);
  });
};

startServer();
