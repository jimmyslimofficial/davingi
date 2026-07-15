import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Settings, 
  Flame, 
  Coffee, 
  Cpu, 
  Film, 
  Check, 
  RefreshCw, 
  Music, 
  Compass, 
  Tv, 
  Layers, 
  HelpCircle,
  Plus,
  Trash2,
  ListRestart
} from "lucide-react";
import { EditArchetype, ClipItem, Soundtrack, RecommendationResponse } from "./types";
import { SOUNDTRACKS } from "./data/soundtracks";
import InteractivePlayer from "./components/InteractivePlayer";
import TimelineTrack from "./components/TimelineTrack";
import ResolveInstructions from "./components/ResolveInstructions";

export default function App() {
  // --- STATE MANAGEMENT ---
  const [archetype, setArchetype] = useState<EditArchetype>("phonk");
  const [tiktokUrl, setTiktokUrl] = useState<string>("");
  const [tiktokDescription, setTiktokDescription] = useState<string>("");
  const [customPrompt, setCustomPrompt] = useState<string>("");
  const [youtubeUrl, setYoutubeUrl] = useState<string>("");
  const [isSyncingYoutube, setIsSyncingYoutube] = useState<boolean>(false);
  const [selectedSoundtrack, setSelectedSoundtrack] = useState<Soundtrack>(SOUNDTRACKS[0]); // Default to Metamorphosis
  const [customBpm, setCustomBpm] = useState<number>(SOUNDTRACKS[0].bpm);
  const [userClipList, setUserClipList] = useState<string>([
    "Rain on apartment glass",
    "Neon puddle reflection",
    "Tokyo street underpass",
    "Coffee steam close-up",
    "Wired subway tunnel lights",
    "Slow handheld silhouette walk"
  ].join("\n"));
  const [uploadedClipFiles, setUploadedClipFiles] = useState<File[]>([]);
  const [uploadedMusicFile, setUploadedMusicFile] = useState<File | null>(null);
  const [uploadedMusicUrl, setUploadedMusicUrl] = useState<string>("");
  const [referenceTemplateFile, setReferenceTemplateFile] = useState<File | null>(null);
  const [referenceTemplateDuration, setReferenceTemplateDuration] = useState<number>(0);
  const [referenceTemplateSummary, setReferenceTemplateSummary] = useState<string>("No reference edit uploaded yet.");
  const [transferConfidence, setTransferConfidence] = useState<"ai-assisted" | "grounded-fallback">("grounded-fallback");
  const [creativeDepth, setCreativeDepth] = useState<"conservative" | "stacked" | "psychedelic">("stacked");
  const [extraAssetCount, setExtraAssetCount] = useState<number>(2);
  const [extensionValidation, setExtensionValidation] = useState({
    rsmb: false,
    flowFrames: false,
    freeOverlay: false,
    fusionTracker: true,
  });
  
  // Sequence recommendations
  const [clips, setClips] = useState<ClipItem[]>([]);
  const [styleNotes, setStyleNotes] = useState<string>("");
  const [colorGradingResolve, setColorGradingResolve] = useState<string>("");
  const [recreateRhythmDescription, setRecreateRhythmDescription] = useState<string>("");
  const [automationBrief, setAutomationBrief] = useState<string>("");

  // Loading / Generation State
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStep, setGenerationStep] = useState<string>("");

  // Timeline Player State
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [activeClipIndex, setActiveClipIndex] = useState<number>(0);

  // Script Export State
  const [pythonScript, setPythonScript] = useState<string>("");
  const [xmlData, setXmlData] = useState<string>("");

  // Sync Soundtrack and Custom BPM changes
  useEffect(() => {
    setCustomBpm(selectedSoundtrack.bpm);
  }, [selectedSoundtrack]);

  // Load an initial aesthetic project layout on land to ensure instant playability!
  useEffect(() => {
    loadDefaultTimeline("phonk");
  }, []);

  // Whenever clips change, automatically regenerate script preview code!
  useEffect(() => {
    if (clips.length > 0) {
      updateExportCode();
    }
  }, [clips, selectedSoundtrack, customBpm]);

  useEffect(() => {
    setAutomationBrief(getAutomationBrief());
  }, [customPrompt, referenceTemplateSummary, extensionValidation, tiktokDescription, archetype, clips.length, customBpm, creativeDepth, extraAssetCount]);

  const getStyleProfile = () => {
    const sourceText = `${tiktokDescription} ${customPrompt} ${referenceTemplateSummary}`.toLowerCase();
    const flashyKeywords = ["flash", "fury", "blur", "neon", "shake", "strobe", "burst", "hard cut", "tiktok", "rapid", "glitch", "madness", "psychedelic"];
    const smoothKeywords = ["mograph", "motion graphics", "flow", "smooth", "organic", "soft wipe", "liquid", "clean transition", "natural", "tracking", "ease", "parallax"];
    const detailedTransitionKeywords = ["zoom out", "dissolve", "flow shape", "swims out of frame", "fluid motion", "expose the next clip", "morph into", "swim out", "into a flow shape"];

    const isFlashy = flashyKeywords.some((keyword) => sourceText.includes(keyword));
    const isSmooth = smoothKeywords.some((keyword) => sourceText.includes(keyword));
    const hasDetailedTransition = detailedTransitionKeywords.some((keyword) => sourceText.includes(keyword));
    const extensionBoost = extensionValidation.rsmb || extensionValidation.flowFrames || extensionValidation.freeOverlay;
    const ambitionBoost = creativeDepth === "psychedelic" || creativeDepth === "stacked";
    const psychedelicMode = (extensionBoost || ambitionBoost) && (isFlashy || sourceText.includes("psychedelic") || hasDetailedTransition || creativeDepth === "psychedelic");

    if (isFlashy && !isSmooth) {
      return {
        profile: psychedelicMode ? "psychedelic-flash" : "flashy-tiktok",
        resolveEffect: psychedelicMode
          ? "Fusion tracker + flow-frame interpolation + RSMB streak blur + dissolve into a fluid flow shape that swims out to reveal the next clip"
          : "Fusion tracker + optical-flow interpolation + directional streak blur + flash frame",
        velocityCurve: psychedelicMode
          ? "Resolve node-driven remap with amplified motion chaos, chromatic drift, and a fluid beat transition"
          : "Resolve time-remap and transform keyframes, not preset ramp-in/ramp-out",
        vfxStacked: psychedelicMode
          ? "RSMB, frame interpolation, chromatic distortion, diffusion smear, lens bloom, turbulence overlays, morph dissolve"
          : "RSMB, motion blur, flash composite, lens distortion, dynamic turbulence",
      };
    }

    if (isSmooth && !isFlashy) {
      return {
        profile: psychedelicMode ? "psychedelic-mograph" : "smooth-mograph",
        resolveEffect: psychedelicMode
          ? "Tracked parallax + mask blend + fluid morph + zoom out dissolve into a flow shape that swims away to reveal the next clip"
          : "Tracked parallax + mask_BLEND node + eased transform drift + natural motion-graphics continuity",
        velocityCurve: psychedelicMode
          ? "Resolve easing curve with layered transforms, fluid motion interpolation, and morph-based reveal timing"
          : "Resolve easing curve on transform controls with beat-locked interpolation",
        vfxStacked: psychedelicMode
          ? "Fusion tracker, diffusion blur, chroma spill, texture drift, soft bloom, animated smear, morph overlay"
          : "Fusion tracker, diffusion blur, subtle glow, texture offset, chroma continuity",
      };
    }

    return {
      profile: psychedelicMode ? "psychedelic-hybrid" : archetype,
      resolveEffect: psychedelicMode
        ? "Zoom out and dissolve into a flow shape that swims out of frame, then expose the next clip in fluid motion on the beat"
        : "Optical-flow blend + Fusion tracking + layered blur stack + controlled transition matte",
      velocityCurve: psychedelicMode
        ? "Resolve native retime curve with extended node-based easing, chroma drift, and a morphing reveal pass"
        : "Resolve native retime curve with advanced node-based easing",
      vfxStacked: psychedelicMode
        ? "Directional blur, RSMB, soft bloom, flow-frame interpolation, chromatic distortion, morph dissolve, tracked texture overlays"
        : "Directional blur, RSMB, soft glow, flash accents, tracked texture overlays",
    };
  };

  const buildTransferBlueprint = () => {
    const lines = userClipList
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const sourceTitles = uploadedClipFiles.length > 0
      ? uploadedClipFiles.map((file) => file.name.replace(/\.[^/.]+$/, ""))
      : lines.length > 0
        ? lines
        : [
            "Rain on apartment glass",
            "Neon puddle reflection",
            "Tokyo street underpass",
            "Coffee steam close-up",
            "Wired subway tunnel lights",
            "Slow handheld silhouette walk"
          ];

    const secondsPerBeat = 60 / customBpm;
    const multiplier = archetype === "phonk" || archetype === "cyberpunk" ? 2 : 4;
    const styleProfile = getStyleProfile();

    return sourceTitles.map((title, i) => {
      const startSec = parseFloat((i * multiplier * secondsPerBeat).toFixed(3));
      const endSec = parseFloat(((i + 1) * multiplier * secondsPerBeat).toFixed(3));
      const duration = parseFloat((endSec - startSec).toFixed(3));

      return {
        index: i + 1,
        title,
        aestheticVibe: `User-curated ${styleProfile.profile} transfer: ${title}`,
        suggestedSearchTerms: `${title} aesthetic ${archetype}`,
        durationSeconds: duration,
        timelineStartSeconds: startSec,
        timelineEndSeconds: endSec,
        resolveEffect: styleProfile.resolveEffect,
        velocityCurve: styleProfile.velocityCurve,
        vfxStacked: styleProfile.vfxStacked,
        stockVideoFallbackUrl: uploadedClipFiles[i]?.size ? URL.createObjectURL(uploadedClipFiles[i]) : "https://player.vimeo.com/external/510850877.sd.mp4?s=4995966c5793f77348e35cfef3b49ee149457816&profile_id=139&oauth2_token_id=57447761",
        stockVideoName: uploadedClipFiles[i]?.name || title,
      } as ClipItem;
    });
  };

  const getTemplateEstimate = () => {
    const templateLength = referenceTemplateDuration || Math.max(clips.length * (60 / Math.max(customBpm, 1)) * 2, 4);
    const baseVideoCount = Math.max(
      uploadedClipFiles.length,
      userClipList.split("\n").map((item) => item.trim()).filter(Boolean).length,
      clips.length,
      1
    );
    const refinementText = customPrompt.toLowerCase();
    const extraAdditions = /\b(add|extend|more|overlay|layer|extra|continue|append|stack)\b/.test(refinementText) ? 2 : 0;
    const depthBoost = creativeDepth === "psychedelic" ? 3 : creativeDepth === "stacked" ? 2 : 0;
    const estimatedVideoCount = Math.max(baseVideoCount + extraAdditions + extraAssetCount + depthBoost, 1);
    const estimatedAudioSeconds = Math.max(Math.round(templateLength), 1);
    const estimatedVideoSeconds = Math.max(Math.round(estimatedAudioSeconds / Math.max(estimatedVideoCount, 1)), 1);

    return {
      estimatedVideoCount,
      estimatedAudioSeconds,
      estimatedVideoSeconds,
    };
  };

  const getExtensionSummary = () => {
    const available = [] as string[];
    if (extensionValidation.rsmb) available.push("RSMB-style blur");
    if (extensionValidation.flowFrames) available.push("frame interpolation");
    if (extensionValidation.freeOverlay) available.push("overlay pack");
    if (extensionValidation.fusionTracker) available.push("Fusion tracker");

    if (!available.length) {
      return "Extension validation: no free utility stack selected yet. The plan stays conservative and Resolve-safe.";
    }

    return `Extension validation: ${available.join(", ")} enabled. This increases the permitted psychedelic motion and transition layering.`;
  };

  const getAutomationBrief = () => {
    const base = referenceTemplateSummary || inferTemplateRequirements();
    const motion = getStyleProfile();
    const extension = getExtensionSummary();
    const refinement = customPrompt.trim()
      ? `Post-review motion instruction: ${customPrompt.trim()}`
      : "Post-review motion instruction: none provided; keep the initial grounded plan conservative.";
    const ambition = `Creative depth: ${creativeDepth}; extra assets requested: ${extraAssetCount}.`;

    return [
      "Close-to-perfect transfer brief:",
      `- Base envelope: ${base}`,
      `- Motion profile: ${motion.profile}`,
      `- Resolve effect stack: ${motion.resolveEffect}`,
      `- Velocity intent: ${motion.velocityCurve}`,
      `- VFX stack: ${motion.vfxStacked}`,
      `- ${extension}`,
      `- ${ambition}`,
      `- ${refinement}`,
    ].join(" ");
  };

  const inferTemplateRequirements = () => {
    const { estimatedVideoCount, estimatedAudioSeconds, estimatedVideoSeconds } = getTemplateEstimate();
    const refinementSummary = customPrompt.trim()
      ? ` Native-language refinement: "${customPrompt.trim()}".`
      : "";

    return `Grounded template estimate: approximately ${estimatedVideoCount} source segments, ${estimatedVideoSeconds}s per source video segment, and ${estimatedAudioSeconds}s of audio coverage from the reference edit. This fallback plan is conservative and uses the uploaded template as a timing envelope.${refinementSummary}`;
  };

  // Load a pre-built structural template
  const loadDefaultTimeline = (type: EditArchetype) => {
    setArchetype(type);
    const defaultSound = SOUNDTRACKS.find((s) => s.vibe === type) || SOUNDTRACKS[1];
    setSelectedSoundtrack(defaultSound);
    setCustomBpm(defaultSound.bpm);

    const sampleNotes: Record<EditArchetype, string> = {
      lofi: "Warm, cozy pacing with natural motion and low-contrast transitions.",
      phonk: "Hard cut energy with aggressive speed ramps and neon street feel.",
      cyberpunk: "High-contrast neon motion, fast transitions, and digital glitch accents.",
      cinematic: "Slow, emotional pacing with broad cinematic color and dramatic frames."
    };

    const defaultClips = buildTransferBlueprint();
    setClips(defaultClips);
    setStyleNotes(sampleNotes[type]);
    setColorGradingResolve(`Use a ${type} grade: gentle contrast increases, supportive grain, and clean highlights.`);
    setRecreateRhythmDescription(`Cut on the selected BPM grid so the user's clips keep the music drive intact.`);
    setAutomationBrief(getAutomationBrief());
  };

  // --- API CALL: GENERATE AEStHETIC CLIPS WITH GEMINI ---
  const handleGenerateRecommendations = async () => {
    setIsGenerating(true);
    setIsPlaying(false);
    setCurrentTime(0);

    const steps = [
      "Analyzing your reference mood...",
      "Syncing your clip list to the chosen BPM...",
      "Placing transition effects on each beat ...",
      "Preparing Resolve-ready exports..."
    ];

    let stepIndex = 0;
    setGenerationStep(steps[0]);
    const stepInterval = setInterval(() => {
      stepIndex++;
      if (stepIndex < steps.length) {
        setGenerationStep(steps[stepIndex]);
      }
    }, 1800);

    try {
      const response = await fetch("/api/generate-recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tiktokUrl,
          tiktokDescription,
          customPrompt,
          archetype,
          musicTrack: selectedSoundtrack.name,
          bpm: customBpm,
          youtubeUrl,
          clipCount: Math.max(3, Math.min(8, userClipList.split("\n").filter(Boolean).length || 6))
        })
      });

      const data: RecommendationResponse = await response.json();
      
      const transferBlueprint = buildTransferBlueprint();

      if (data.clips && Array.isArray(data.clips) && data.clips.length > 0) {
        setClips(data.clips);
        setTransferConfidence("ai-assisted");
      } else {
        setClips(transferBlueprint);
        setTransferConfidence("grounded-fallback");
      }

      const nextTemplateSummary = inferTemplateRequirements();
      const styleProfile = getStyleProfile();
      const styleSummary = styleProfile.profile === "psychedelic-flash" || styleProfile.profile === "psychedelic-hybrid"
        ? "Recommended output profile: high-creativity Resolve motion with tracked flash cuts, flow-frame interpolation, chromatic drift, and psychedelic transition stacking."
        : styleProfile.profile === "psychedelic-mograph"
          ? "Recommended output profile: fluid tracked parallax, mask-driven continuity, surreal easing, and a richer motion-graphics dream-state flow."
          : styleProfile.profile === "flashy-tiktok"
            ? "Recommended output profile: Fusion tracked flash cuts, directional blur streaks, optical-flow transitions, and punchy rhythmic bursts with Resolve-native motion stacking."
            : styleProfile.profile === "smooth-mograph"
              ? "Recommended output profile: tracked parallax, mask-based continuity, elegant easing, and refined motion-graphics flow using Resolve’s node workflow."
              : "Recommended output profile: balanced hybrid with node-based transforms, layered blurs, and controlled transition sequencing.";

      setReferenceTemplateSummary(nextTemplateSummary);
      setStyleNotes(data.styleNotes || styleNotes || `${nextTemplateSummary} ${styleSummary} ${getExtensionSummary()}`);
      setColorGradingResolve(data.colorGradingResolve || colorGradingResolve || "Keep a subtle cinematic grade and preserve the chosen mood.");
      setRecreateRhythmDescription(data.recreateRhythmDescription || recreateRhythmDescription || `Built from your curated clips and synced to ${selectedSoundtrack.name} at ${customBpm} BPM. ${nextTemplateSummary} ${styleSummary} ${customPrompt.trim() ? `Refinement request: ${customPrompt.trim()}.` : ""}`);
      setAutomationBrief(getAutomationBrief());
    } catch (error) {
      console.error("Failed to generate clips:", error);
      setClips(buildTransferBlueprint());
      setTransferConfidence("grounded-fallback");
      const fallbackSummary = inferTemplateRequirements();
      const fallbackProfile = getStyleProfile();
      const fallbackProfileSummary = fallbackProfile.profile === "psychedelic-flash" || fallbackProfile.profile === "psychedelic-hybrid"
        ? "Fallback behavior: amplified Resolve motion with chromatic drift, flow-frame interpolation, and a more dreamlike transition stack."
        : fallbackProfile.profile === "psychedelic-mograph"
          ? "Fallback behavior: fluid tracked parallax, surreal easing, and a dream-state mograph flow."
          : fallbackProfile.profile === "flashy-tiktok"
            ? "Fallback behavior: Fusion-style flash cuts, intense directional blur, and optical-flow timing tuned for Resolve-level motion energy."
            : fallbackProfile.profile === "smooth-mograph"
              ? "Fallback behavior: mask-driven continuity, tracked motion, and soft layered transitions for a refined mograph feel."
              : "Fallback behavior: balanced node-based rhythm transfer with measured blur and transition layering.";

      setReferenceTemplateSummary(fallbackSummary);
      setStyleNotes(`Local fallback transfer blueprint generated from your clip list and selected music. ${fallbackSummary} ${fallbackProfileSummary} ${getExtensionSummary()}`);
      setColorGradingResolve("Keep highlights clean and use a restrained grade to preserve the source material.");
      setRecreateRhythmDescription(`Fallback sync to ${selectedSoundtrack.name} at ${customBpm} BPM. ${fallbackSummary} ${fallbackProfileSummary} ${customPrompt.trim() ? `Refinement request: ${customPrompt.trim()}.` : ""}`);
      setAutomationBrief(getAutomationBrief());
    } finally {
      clearInterval(stepInterval);
      setIsGenerating(false);
    }
  };

  // --- SYNC CUSTOM YOUTUBE AUDIO SOURCE ---
  const handleSyncYoutubeAudio = async () => {
    if (!youtubeUrl) return;
    setIsSyncingYoutube(true);
    try {
      const res = await fetch("/api/sync-youtube", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ youtubeUrl })
      });
      const data = await res.json();
      if (data && !data.error) {
        const newTrack = {
          id: "custom_youtube",
          name: data.name || "YouTube Track",
          artist: data.artist || "Various Artists",
          bpm: data.bpm || 120,
          vibe: data.vibe || "phonk",
          url: "https://player.vimeo.com/external/510850877.sd.mp4?s=4995966c5793f77348e35cfef3b49ee149457816&profile_id=139&oauth2_token_id=57447761"
        };
        setSelectedSoundtrack(newTrack);
        setCustomBpm(data.bpm || 120);
        if (data.vibe) {
          setArchetype(data.vibe);
        }
        if (!tiktokDescription) {
          setTiktokDescription(`Synced music rhythm: "${data.name}" by ${data.artist} (${data.bpm} BPM). Vibe: ${data.vibe || "high energy"} style edit.`);
        }
      }
    } catch (e) {
      console.error("YouTube audio sync error:", e);
    } finally {
      setIsSyncingYoutube(false);
    }
  };

  // --- RECALCULATE SCRIPT & XML EXPORTERS ---
  const updateExportCode = () => {
    const templateEstimate = getTemplateEstimate();
    const styleProfile = getStyleProfile();

    // Call server to pre-compile the scripts
    const payload = {
      timelineName: `${archetype.toUpperCase()} Aesthetic Edit`,
      clips,
      musicBpm: customBpm,
      musicName: selectedSoundtrack.name + ".mp3",
      transferConfidence,
      referenceTemplateDuration,
      estimatedVideoCount: templateEstimate.estimatedVideoCount,
      estimatedAudioSeconds: templateEstimate.estimatedAudioSeconds,
      estimatedVideoSeconds: templateEstimate.estimatedVideoSeconds,
      referenceTemplateSummary,
      customPrompt,
      automationBrief: getAutomationBrief(),
      motionProfile: styleProfile.profile,
      motionEffect: styleProfile.resolveEffect,
      motionVelocity: styleProfile.velocityCurve,
      motionVfx: styleProfile.vfxStacked,
      extensionValidation,
      extensionSummary: getExtensionSummary(),
    };

    fetch("/api/generate-davinci-script", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then((res) => res.text())
      .then((data) => setPythonScript(data))
      .catch((err) => console.error("Script gen fail:", err));

    fetch("/api/generate-davinci-xml", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then((res) => res.text())
      .then((data) => setXmlData(data))
      .catch((err) => console.error("XML gen fail:", err));
  };

  const handleTemplateUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setReferenceTemplateFile(file);
    setTransferConfidence("grounded-fallback");
    const objectUrl = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.src = objectUrl;
    video.onloadedmetadata = () => {
      setReferenceTemplateDuration(video.duration || 0);
      const inferredSummary = inferTemplateRequirements();
      setReferenceTemplateSummary(inferredSummary);
      setStyleNotes(`Reference template uploaded: ${file.name}. ${inferredSummary}`);
      setRecreateRhythmDescription(`Reference edit template duration inferred at ${Math.round(video.duration || 0)}s. The transfer plan uses this as the timing envelope.`);
      setAutomationBrief(getAutomationBrief());
    };
  };

  const handleClipUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    setUploadedClipFiles(files);
    setUserClipList(files.map((file) => file.name.replace(/\.[^/.]+$/, "")).join("\n"));
    setClips(
      files.map((file, i) => ({
        index: i + 1,
        title: file.name.replace(/\.[^/.]+$/, ""),
        aestheticVibe: `User-curated ${archetype} transfer: ${file.name}`,
        suggestedSearchTerms: `${file.name} aesthetic ${archetype}`,
        durationSeconds: 2.0,
        timelineStartSeconds: i * 2,
        timelineEndSeconds: (i + 1) * 2,
        resolveEffect: i % 2 === 0 ? "Fusion tracker + optical-flow zoom push + flash frame" : "Tracked mask blend + soft wipe with diffusion blur",
        velocityCurve: i % 2 === 0 ? "Resolve remap curve with tracked motion acceleration" : "Resolve easing curve with beat-locked interpolation",
        vfxStacked: i % 2 === 0 ? "RSMB, directional glow, flash pulse" : "Fusion tracker, film grain, chromatic edge",
        stockVideoFallbackUrl: URL.createObjectURL(file),
        stockVideoName: file.name,
      }))
    );
    setStyleNotes("Using your uploaded clip set as the source material for transfer.");
    setRecreateRhythmDescription(`Your uploaded clip stack is being aligned to ${selectedSoundtrack.name} at ${customBpm} BPM.`);
    setReferenceTemplateSummary(inferTemplateRequirements());
    setAutomationBrief(getAutomationBrief());
  };

  const handleMusicUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    setUploadedMusicFile(file);
    setUploadedMusicUrl(objectUrl);
    setSelectedSoundtrack({
      id: "custom_upload",
      name: file.name,
      artist: "Local upload",
      url: objectUrl,
      bpm: customBpm,
      durationSeconds: 0,
      vibe: archetype,
    });
  };

  // Download utilities
  const downloadXmlFile = () => {
    const blob = new Blob([xmlData], { type: "application/xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${archetype}_davinci_timeline.xml`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadPythonScript = () => {
    const blob = new Blob([pythonScript], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `resolve_sync_${archetype}.py`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Edit clip title manually in sequence
  const handleUpdateClipTitle = (index: number, newTitle: string) => {
    const updated = clips.map((clip) => {
      if (clip.index === index) {
        return { ...clip, title: newTitle };
      }
      return clip;
    });
    setClips(updated);
  };

  // Edit clip search terms manually
  const handleUpdateClipSearch = (index: number, terms: string) => {
    const updated = clips.map((clip) => {
      if (clip.index === index) {
        return { ...clip, suggestedSearchTerms: terms };
      }
      return clip;
    });
    setClips(updated);
  };

  // Edit transition effect manually
  const handleUpdateClipEffect = (index: number, effect: string) => {
    const updated = clips.map((clip) => {
      if (clip.index === index) {
        return { ...clip, resolveEffect: effect };
      }
      return clip;
    });
    setClips(updated);
  };

  // Edit velocity curve manually
  const handleUpdateClipVelocity = (index: number, curve: string) => {
    const updated = clips.map((clip) => {
      if (clip.index === index) {
        return { ...clip, velocityCurve: curve };
      }
      return clip;
    });
    setClips(updated);
  };

  // Edit stacked VFX manually
  const handleUpdateClipVfx = (index: number, vfx: string) => {
    const updated = clips.map((clip) => {
      if (clip.index === index) {
        return { ...clip, vfxStacked: vfx };
      }
      return clip;
    });
    setClips(updated);
  };

  // Dynamic aesthetic theme styles to match archetype
  const themeAccentColor = {
    phonk: "border-white/10 text-white bg-white/5",
    lofi: "border-amber-500/20 text-amber-400 bg-amber-500/5",
    cyberpunk: "border-cyan-500/20 text-cyan-400 bg-cyan-500/5",
    cinematic: "border-slate-500/20 text-slate-300 bg-slate-500/5",
  }[archetype];

  const themeBgColor = "bg-[#0A0A0B] text-gray-200 font-sans";

  return (
    <div className={`min-h-screen pb-16 transition-colors duration-500 ${themeBgColor}`} id="app-container">
      <header className="border-b border-white/5 bg-[#0F0F11]/80 backdrop-blur-md py-4 px-6 sticky top-0 z-50 shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600 p-2 rounded-lg text-white font-bold flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Tv className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <h1 className="text-sm font-mono font-black uppercase tracking-widest text-white">
              DaVinci Resolve Edit Transferer
            </h1>
            <p className="text-[10px] text-gray-400 font-mono tracking-wider">
              APPLY A REFERENCE EDIT STYLE TO YOUR OWN CURATED CLIPS + CHOSEN MUSIC
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-gray-500 uppercase">Mode:</span>
          <span className={`text-[10px] font-mono font-bold uppercase px-3 py-1 rounded-full border ${themeAccentColor}`}>
            {archetype}
          </span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-5 flex flex-col gap-6" id="style-setup-panel">
          <div className="bg-[#0F0F11] p-6 rounded-2xl border border-white/5 shadow-xl flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-2.5">
              <Tv className="w-4 h-4 text-indigo-400" />
              <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-gray-300">
                Reference Style
              </h2>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono text-gray-500 uppercase">Reference edit description</label>
              <textarea
                placeholder="Describe the edit style you want to copy: tracker-driven motion, optical-flow blends, mask cuts, glow bursts, Resolve-native transitions..."
                value={tiktokDescription}
                onChange={(e) => setTiktokDescription(e.target.value)}
                className="w-full h-28 bg-[#0A0A0B] border border-white/5 rounded-xl p-3 text-xs text-gray-300 focus:outline-none focus:border-indigo-500 placeholder:text-gray-600 resize-none font-sans"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono text-gray-500 uppercase">Post-review motion instruction</label>
              <textarea
                placeholder="Zoom out and dissolve into a flow shape that swims out of frame to then expose the next clip in fluid motion for this clip's beat transition. Add extra images, layer more transitions, and make the edit feel more psychedelic..."
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                className="w-full h-32 bg-[#0A0A0B] border border-white/5 rounded-xl p-3 text-xs text-gray-300 focus:outline-none focus:border-indigo-500 placeholder:text-gray-600 resize-none font-sans"
              />
              <p className="text-[10px] text-gray-500 font-mono leading-relaxed">This acts like a post-review motion brief: you can describe the actual transition behavior in native language, and the automation plan will preserve the core structure while extending it with your added motion logic.</p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono text-gray-500 uppercase">Upload original edit template</label>
              <input
                type="file"
                accept="video/*"
                onChange={handleTemplateUpload}
                className="w-full bg-[#0A0A0B] border border-white/5 rounded-xl p-3 text-[11px] text-gray-300 file:mr-3 file:rounded file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-white"
              />
              <p className="text-[10px] text-gray-500 font-mono leading-relaxed">{referenceTemplateSummary}</p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono text-gray-500 uppercase">Upload your clips</label>
              <input
                type="file"
                multiple
                accept="video/*"
                onChange={handleClipUpload}
                className="w-full bg-[#0A0A0B] border border-white/5 rounded-xl p-3 text-[11px] text-gray-300 file:mr-3 file:rounded file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-white"
              />
            </div>

            <div className="flex flex-col gap-1.5 rounded-xl border border-white/5 bg-black/30 p-3">
              <label className="text-[10px] font-mono text-gray-500 uppercase">Creative depth</label>
              <select
                value={creativeDepth}
                onChange={(e) => setCreativeDepth(e.target.value as "conservative" | "stacked" | "psychedelic")}
                className="w-full bg-[#0A0A0B] border border-white/5 rounded-xl p-2 text-[11px] text-gray-300"
              >
                <option value="conservative">Conservative</option>
                <option value="stacked">Stacked / layered</option>
                <option value="psychedelic">Psychedelic / dream-state motion</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5 rounded-xl border border-white/5 bg-black/30 p-3">
              <label className="text-[10px] font-mono text-gray-500 uppercase">Extra assets to add</label>
              <input
                type="number"
                min={0}
                max={12}
                value={extraAssetCount}
                onChange={(e) => setExtraAssetCount(Math.max(0, Math.min(12, Number(e.target.value) || 0)))}
                className="w-full bg-[#0A0A0B] border border-white/5 rounded-xl p-2 text-[11px] text-gray-300"
              />
              <p className="text-[10px] text-gray-500 font-mono leading-relaxed">This lets the planner reserve more visual segments for extra images, video layers, and transition extensions.</p>
            </div>

            <div className="flex flex-col gap-1.5 rounded-xl border border-white/5 bg-black/30 p-3">
              <label className="text-[10px] font-mono text-gray-500 uppercase">Validate free Resolve utilities</label>
              <div className="grid grid-cols-1 gap-2 text-[11px] text-gray-300">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={extensionValidation.rsmb}
                    onChange={(e) => setExtensionValidation((prev) => ({ ...prev, rsmb: e.target.checked }))}
                  />
                  RSMB-style blur plugin
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={extensionValidation.flowFrames}
                    onChange={(e) => setExtensionValidation((prev) => ({ ...prev, flowFrames: e.target.checked }))}
                  />
                  Flow-frame / interpolation utility
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={extensionValidation.freeOverlay}
                    onChange={(e) => setExtensionValidation((prev) => ({ ...prev, freeOverlay: e.target.checked }))}
                  />
                  Free overlay / distortion pack
                </label>
                <label className="flex items-center gap-2 text-gray-400">
                  <input type="checkbox" checked={extensionValidation.fusionTracker} readOnly />
                  Fusion tracker available (baseline)
                </label>
              </div>
              <p className="text-[10px] text-gray-500 font-mono leading-relaxed">{getExtensionSummary()}</p>
            </div>
          </div>

          <div className="bg-[#0F0F11] p-6 rounded-2xl border border-white/5 shadow-xl flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-white/5 pb-2.5">
              <Music className="w-4 h-4 text-indigo-400" />
              <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-gray-300">
                Music & BPM
              </h2>
            </div>

            <select
              value={selectedSoundtrack.id}
              onChange={(e) => {
                const sound = SOUNDTRACKS.find((s) => s.id === e.target.value);
                if (sound) {
                  setSelectedSoundtrack(sound);
                  setCustomBpm(sound.bpm);
                  setArchetype(sound.vibe as EditArchetype);
                }
              }}
              className="w-full bg-black/80 border border-white/5 rounded-xl p-2.5 text-xs text-gray-300 focus:outline-none focus:border-indigo-500"
            >
              {SOUNDTRACKS.map((track) => (
                <option key={track.id} value={track.id}>
                  {track.name} — {track.artist} ({track.bpm} BPM)
                </option>
              ))}
            </select>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono text-gray-500 uppercase">Your own curated clip list</label>
              <textarea
                placeholder="Paste one clip idea or title per line"
                value={userClipList}
                onChange={(e) => setUserClipList(e.target.value)}
                className="w-full h-40 bg-[#0A0A0B] border border-white/5 rounded-xl p-3 text-xs text-gray-300 focus:outline-none focus:border-indigo-500 placeholder:text-gray-600 resize-none font-sans"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono text-gray-500 uppercase">Upload your music</label>
              <input
                type="file"
                accept="audio/*"
                onChange={handleMusicUpload}
                className="w-full bg-[#0A0A0B] border border-white/5 rounded-xl p-3 text-[11px] text-gray-300 file:mr-3 file:rounded file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-white"
              />
            </div>

            <button
              onClick={handleGenerateRecommendations}
              disabled={isGenerating}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-mono tracking-widest py-3.5 rounded-xl text-xs font-bold transition duration-200 active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/20"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  TRANSFERING STYLE...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 fill-white" />
                  Build Resolve Transfer Plan
                </>
              )}
            </button>
          </div>
        </section>

        <section className="lg:col-span-7 flex flex-col gap-6" id="editor-workspace-view">
          <InteractivePlayer
            archetype={archetype}
            clips={clips}
            audioUrl={uploadedMusicUrl || selectedSoundtrack.url}
            musicName={uploadedMusicFile ? uploadedMusicFile.name : selectedSoundtrack.name}
            currentTime={currentTime}
            setCurrentTime={setCurrentTime}
            isPlaying={isPlaying}
            setIsPlaying={setIsPlaying}
          />

          <TimelineTrack
            clips={clips}
            currentTime={currentTime}
            onSeek={(sec) => {
              setCurrentTime(sec);
              const audio = document.querySelector("audio");
              if (audio) audio.currentTime = sec;
            }}
            activeClipIndex={activeClipIndex}
            setActiveClipIndex={setActiveClipIndex}
          />

          {clips.length > 0 && (
            <div className="bg-[#0F0F11] p-6 rounded-2xl border border-white/5 shadow-xl flex flex-col gap-3">
              <div className="flex items-center gap-2 border-b border-white/5 pb-2.5">
                <Compass className="w-4 h-4 text-indigo-400" />
                <h2 className="text-xs font-mono font-bold uppercase tracking-widest text-gray-300">
                  Style Notes
                </h2>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-white/5 bg-black/30 px-3 py-2">
                <span className="text-[10px] font-mono text-gray-500 uppercase">Transfer Confidence</span>
                <span className={`text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded-full border ${transferConfidence === "ai-assisted" ? "border-emerald-500/30 text-emerald-300 bg-emerald-500/10" : "border-amber-500/30 text-amber-300 bg-amber-500/10"}`}>
                  {transferConfidence === "ai-assisted" ? "AI-assisted" : "Grounded fallback"}
                </span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">{recreateRhythmDescription}</p>
              <p className="text-[10px] text-gray-500 font-mono">{referenceTemplateSummary}</p>
              <p className="text-[10px] text-gray-500 font-mono">{getExtensionSummary()}</p>
              <p className="text-[10px] text-gray-500 font-mono">{automationBrief || getAutomationBrief()}</p>
              <p className="text-[10px] text-gray-500 font-mono">{colorGradingResolve}</p>
            </div>
          )}
        </section>
      </main>

      {isGenerating && (
        <div className="max-w-6xl mx-auto px-6 mt-8">
          <div className="bg-[#0F0F11] border border-white/5 p-8 rounded-2xl flex flex-col items-center justify-center gap-4 shadow-2xl animate-pulse">
            <div className="p-4 rounded-full bg-indigo-950/40 border border-indigo-800">
              <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
            </div>
            <div className="text-center flex flex-col gap-1.5">
              <h3 className="font-mono text-sm font-bold text-gray-200 uppercase tracking-widest">
                TRANSFER WORKFLOW RUNNING
              </h3>
              <p className="text-xs text-gray-400 font-mono italic">&ldquo;{generationStep}&rdquo;</p>
            </div>
          </div>
        </div>
      )}

      {!isGenerating && clips.length > 0 && (
        <div className="max-w-6xl mx-auto px-6 mt-8" id="resolve-export-section">
          <ResolveInstructions
            timelineName={`${archetype.toUpperCase()} Recreated Edit`}
            clips={clips}
            musicTrackName={selectedSoundtrack.name}
            musicBpm={customBpm}
            pythonScript={pythonScript}
            xmlData={xmlData}
            automationBrief={automationBrief || getAutomationBrief()}
            onAutomationBriefChange={(value) => {
              setAutomationBrief(value);
              setCustomPrompt(value);
            }}
            onDownloadXml={downloadXmlFile}
            onDownloadScript={downloadPythonScript}
          />
        </div>
      )}
    </div>
  );
}
