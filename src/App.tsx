import { useState } from 'react';
import { Player } from '@remotion/player';
import { VideoScene } from './VideoScene';
import { JobSearchHook } from './compositions/JobSearchHook';
import { JobSearchSteps } from './compositions/JobSearchSteps';
import { JobSearchBenefits } from './compositions/JobSearchBenefits';
import { JobSearchCTA } from './compositions/JobSearchCTA';
import { Download, Wand2, Type, Sparkles, Music, Cpu, Film } from 'lucide-react';
import OpenAI from "openai";
import type { TextOverlayProps, AnimationStyle, StylePreset } from './types';
import { ANIMATION_LABELS, STYLE_LABELS, DEFAULT_PROPS } from './types';

function App() {
  const [apiKey, setApiKey] = useState(localStorage.getItem('openrouter_api_key') || '');
  const [isLoading, setIsLoading] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);

  const [props, setProps] = useState<TextOverlayProps>({ ...DEFAULT_PROPS });
  const [brollMode, setBrollMode] = useState(false);
  const [selectedBroll, setSelectedBroll] = useState(0);

  const BROLL_SCENES = [
    {
      id: 'job-search-hook',
      label: 'AI Hook',
      scriptSection: '"What if AI could build your entire job search system while you watched?"',
      component: JobSearchHook,
      defaultProps: { accentColor: '#6366F1' },
      durationInFrames: 240,
    },
    {
      id: 'job-search-steps',
      label: '7 Steps',
      scriptSection: '"Here are the 7 steps it built into the system" + Steps 1–7',
      component: JobSearchSteps,
      defaultProps: { accentColor: '#6366F1' },
      durationInFrames: 730,
    },
    {
      id: 'job-search-benefits',
      label: 'Benefits',
      scriptSection: '"saves time, reduces stress, and helps you apply smarter"',
      component: JobSearchBenefits,
      defaultProps: { accentColor: '#6366F1' },
      durationInFrames: 240,
    },
    {
      id: 'job-search-cta',
      label: 'CTA',
      scriptSection: '"Day 7 of my 30-Day AI Job Upgrade Challenge"',
      component: JobSearchCTA,
      defaultProps: { dayNumber: 7, totalDays: 30, challengeName: 'AI Job Upgrade Challenge', accentColor: '#6366F1' },
      durationInFrames: 240,
    },
  ] as const;

  const handleBrollDownload = async () => {
    setIsRendering(true);
    setRenderProgress(0);
    const scene = BROLL_SCENES[selectedBroll];
    try {
      const { renderMediaOnWeb } = await import('@remotion/web-renderer');
      const { getBlob } = await renderMediaOnWeb({
        composition: {
          id: scene.id,
          component: scene.component as React.ComponentType<Record<string, unknown>>,
          durationInFrames: scene.durationInFrames,
          fps: 30,
          width: 1080,
          height: 1920,
          defaultProps: scene.defaultProps as Record<string, unknown>,
        },
        inputProps: scene.defaultProps as Record<string, unknown>,
        videoCodec: 'h264',
        hardwareAcceleration: 'prefer-software',
        onProgress: ({ encodedFrames }: { encodedFrames: number }) => {
          setRenderProgress(Math.min(100, Math.floor((encodedFrames / scene.durationInFrames) * 100)));
        },
      });
      const blob = await getBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `broll-${scene.id}-${Date.now()}.mp4`;
      document.body.appendChild(a);
      a.click();
      URL.revokeObjectURL(url);
    } catch (e: any) {
      console.error('B-Roll export failed:', e);
      alert('Export failed: ' + e.message);
    } finally {
      setIsRendering(false);
      setRenderProgress(0);
    }
  };

  const updateProp =<K extends keyof TextOverlayProps>(key: K, value: TextOverlayProps[K]) => {
    setProps((p) => ({ ...p, [key]: value }));
  };

  // AI enhance: send text to AI and get back styled version
  const aiEnhance = async () => {
    if (!apiKey) { alert("Please enter your OpenRouter API Key."); return; }
    if (!props.text) return;

    const openai = new OpenAI({
      apiKey, baseURL: "https://openrouter.ai/api/v1", dangerouslyAllowBrowser: true,
    });

    setIsLoading(true);
    try {
      const resp = await openai.chat.completions.create({
        model: "qwen/qwen3-235b-a22b",
        messages: [
          {
            role: "system",
            content: `You rewrite text to be more engaging for TikTok/Reels captions. Keep it punchy, impactful, and short. Also suggest the best animationStyle and stylePreset.

Return JSON only:
{
  "text": "rewritten punchy text",
  "animationStyle": "word-pop" | "slide-up" | "typewriter" | "karaoke" | "bounce" | "glitch" | "wave" | "shake" | "zoom-rotate" | "flip" | "color-wipe" | "split" | "neon-racer" | "galaxy-trail" | "golden-fade" | "scanner" | "stamp-unfold" | "electric-rows" | "puddle-jump" | "pixel-assemble" | "rainbow-bounce" | "billboard-up" | "blur-roll" | "chain-drop" | "fire-in" | "brush-down" | "slide-right" | "tornado-spin" | "heartbeat" | "snow-drift" | "cinema-roll" | "star-scatter",
  "stylePreset": "tiktok-bold" | "neon-glow" | "minimal" | "gradient" | "subtitle-box" | "retro" | "shadow-3d" | "outline" | "highlight" | "fire" | "cyberpunk" | "golden-luxury" | "ice-frost" | "vaporwave" | "comic-book" | "electric-blue" | "sunset" | "holographic" | "chalk" | "glassy",
  "textColor": "#hex",
  "accentColor": "#hex",
  "fontFamily": "Inter" | "Bebas Neue" | "Montserrat" | "Permanent Marker" | "Bangers",
  "aspectRatio": "16:9" | "9:16" | "1:1",
  "backgroundType": "transparent" | "solid" | "cinematic" | "neon" | "corporate" | "minimal",
  "textPosition": "top" | "center" | "bottom",
  "textAlign": "left" | "center" | "right",
  "showEmojis": boolean
}

No markdown. JSON only.`
          },
          { role: "user", content: props.text }
        ],
        temperature: 0.8,
      });

      const raw = resp.choices[0].message.content || "{}";
      const clean = raw.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
      const parsed = JSON.parse(clean);

      setProps((p) => ({
        ...p,
        text: parsed.text || p.text,
        animationStyle: parsed.animationStyle || p.animationStyle,
        stylePreset: parsed.stylePreset || p.stylePreset,
        textColor: parsed.textColor || p.textColor,
        accentColor: parsed.accentColor || p.accentColor,
        fontFamily: parsed.fontFamily || p.fontFamily,
        aspectRatio: parsed.aspectRatio || p.aspectRatio,
        backgroundType: parsed.backgroundType || p.backgroundType,
        textPosition: parsed.textPosition || p.textPosition,
        textAlign: parsed.textAlign || p.textAlign,
        showEmojis: parsed.showEmojis !== undefined ? parsed.showEmojis : p.showEmojis,
      }));
    } catch (e) {
      console.error("AI enhance failed:", e);
      alert("AI enhancement failed. Check API key and console.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      updateProp('audioUrl', url);
    } else {
      updateProp('audioUrl', undefined);
    }
  };

  const handleTimingsUpload = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    if (!val.trim()) {
      updateProp('wordTimings', undefined);
      return;
    }
    try {
      const timings = JSON.parse(val);
      if (Array.isArray(timings)) {
        updateProp('wordTimings', timings);
      }
    } catch {
      // Ignore invalid JSON while typing
    }
  };

  const handleDownload = async (exportFormat: 'mp4-greenscreen' | 'mp4-bg' | 'webm-transparent') => {
    setIsRendering(true);
    setRenderProgress(0);
    try {
      const { renderMediaOnWeb } = await import('@remotion/web-renderer');

      let finalBgColor = props.bgColor;
      let finalTransparentBg = props.transparentBg;

      if (exportFormat === 'mp4-greenscreen') {
        finalBgColor = '#00FF00';
        finalTransparentBg = false;
      } else if (exportFormat === 'mp4-bg') {
        finalTransparentBg = false;
      } else if (exportFormat === 'webm-transparent') {
        finalTransparentBg = true;
      }

      const exportProps: TextOverlayProps = {
        ...props,
        transparentBg: finalTransparentBg,
        bgColor: finalBgColor,
      };

      let compositionWidth = 1920;
      let compositionHeight = 1080;
      if (props.aspectRatio === '9:16') {
        compositionWidth = 1080;
        compositionHeight = 1920;
      } else if (props.aspectRatio === '1:1') {
        compositionWidth = 1080;
        compositionHeight = 1080;
      }

      const { getBlob } = await renderMediaOnWeb({
        composition: {
          id: "text-overlay",
          component: VideoScene,
          durationInFrames: props.durationInSeconds * 30,
          fps: 30,
          width: compositionWidth,
          height: compositionHeight,
          defaultProps: exportProps,
        },
        inputProps: exportProps,
        videoCodec: exportFormat === 'webm-transparent' ? "vp8" : "h264",
        hardwareAcceleration: "prefer-software",
        onProgress: ({ encodedFrames }) => {
          const total = props.durationInSeconds * 30;
          setRenderProgress(Math.min(100, Math.floor((encodedFrames / total) * 100)));
        },
      });

      const blob = await getBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      const extension = exportFormat === 'webm-transparent' ? 'webm' : 'mp4';
      a.download = `textmotion-${exportFormat}-${Date.now()}.${extension}`;
      document.body.appendChild(a);
      a.click();
      URL.revokeObjectURL(url);
    } catch (e: any) {
      console.error("Export failed:", e);
      alert("Export failed: " + e.message);
    } finally {
      setIsRendering(false);
      setRenderProgress(0);
    }
  };

  // Preset Combos
  const applyPresetCombo = (combo: 'viral' | 'cinematic' | 'fun' | 'neon') => {
    if (combo === 'viral') setProps({ ...props, animationStyle: 'word-pop', stylePreset: 'tiktok-bold', fontFamily: 'Bangers', textPosition: 'center', textAlign: 'center', backgroundType: 'transparent', showEmojis: true });
    if (combo === 'cinematic') setProps({ ...props, animationStyle: 'cinema-roll', stylePreset: 'minimal', fontFamily: 'Montserrat', textPosition: 'bottom', textAlign: 'center', backgroundType: 'cinematic', showEmojis: false });
    if (combo === 'fun') setProps({ ...props, animationStyle: 'puddle-jump', stylePreset: 'comic-book', fontFamily: 'Permanent Marker', textPosition: 'center', textAlign: 'center', backgroundType: 'transparent', showEmojis: true });
    if (combo === 'neon') setProps({ ...props, animationStyle: 'neon-racer', stylePreset: 'cyberpunk', fontFamily: 'Inter', textPosition: 'center', textAlign: 'center', backgroundType: 'neon', showEmojis: false });
  };

  // Checkerboard for transparent preview
  const previewBg = props.transparentBg
    ? 'url("data:image/svg+xml,%3Csvg width=\'20\' height=\'20\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Crect width=\'10\' height=\'10\' fill=\'%23ccc\'/%3E%3Crect x=\'10\' y=\'10\' width=\'10\' height=\'10\' fill=\'%23ccc\'/%3E%3Crect x=\'10\' width=\'10\' height=\'10\' fill=\'%23eee\'/%3E%3Crect y=\'10\' width=\'10\' height=\'10\' fill=\'%23eee\'/%3E%3C/svg%3E")'
    : props.bgColor;

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">

      {/* Left Controls */}
      <div className="w-[380px] border-r border-slate-800 bg-slate-900 flex flex-col shadow-2xl z-10">
        {/* Header */}
        <div className="p-5 border-b border-slate-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-pink-500/20 rounded-lg">
              <Type className="w-5 h-5 text-pink-400" />
            </div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-pink-400 to-orange-400 bg-clip-text text-transparent">TextMotion</h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest">Animated Text Overlays</p>
            </div>
          </div>
          {/* Mode tabs */}
          <div className="flex gap-2">
            <button
              onClick={() => setBrollMode(false)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-bold border transition-colors ${!brollMode ? 'bg-pink-500/20 border-pink-500/60 text-pink-300' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}
            >
              <Type className="w-3 h-3" />
              Text Overlay
            </button>
            <button
              onClick={() => setBrollMode(true)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-[11px] font-bold border transition-colors ${brollMode ? 'bg-indigo-500/20 border-indigo-500/60 text-indigo-300' : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'}`}
            >
              <Film className="w-3 h-3" />
              B-Roll Graphics
            </button>
          </div>
        </div>

        {/* B-Roll panel */}
        {brollMode && (
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-2 mb-3">
              Job Search Script — B-Roll Graphics
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed">
              Select a scene to preview it, then export as MP4 (9:16 vertical).
            </p>
            {BROLL_SCENES.map((scene, i) => (
              <button
                key={scene.id}
                onClick={() => setSelectedBroll(i)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  selectedBroll === i
                    ? 'bg-indigo-600/20 border-indigo-500/60 ring-1 ring-indigo-500/40'
                    : 'bg-slate-800/60 border-slate-700 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    selectedBroll === i ? 'bg-indigo-500/30 text-indigo-300' : 'bg-slate-700 text-slate-400'
                  }`}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className={`text-xs font-bold ${selectedBroll === i ? 'text-white' : 'text-slate-300'}`}>
                    {scene.label}
                  </span>
                  <span className="ml-auto text-[10px] text-slate-500">
                    {Math.round(scene.durationInFrames / 30)}s
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 italic leading-snug line-clamp-2">
                  {scene.scriptSection}
                </p>
              </button>
            ))}
            <div className="pt-2 text-[10px] text-slate-600 space-y-1">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-indigo-500" />
                All scenes are 9:16 vertical (1080×1920)
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-indigo-500" />
                3D CSS animations at 30fps
              </div>
            </div>
          </div>
        )}

        {/* Controls scroll area */}
        {!brollMode && <div className="flex-1 overflow-y-auto p-5 space-y-5">

          {/* Presets Row */}
          <div className="flex gap-2 mb-4">
            <button onClick={() => applyPresetCombo('viral')} className="flex-1 bg-yellow-600/20 text-yellow-400 border border-yellow-600/50 hover:bg-yellow-600/30 px-2 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider">🔥 Viral</button>
            <button onClick={() => applyPresetCombo('cinematic')} className="flex-1 bg-slate-700/50 text-slate-300 border border-slate-600 hover:bg-slate-700 px-2 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider">🎬 Cinematic</button>
            <button onClick={() => applyPresetCombo('fun')} className="flex-1 bg-pink-600/20 text-pink-400 border border-pink-600/50 hover:bg-pink-600/30 px-2 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider">🎈 Fun</button>
            <button onClick={() => applyPresetCombo('neon')} className="flex-1 bg-cyan-600/20 text-cyan-400 border border-cyan-600/50 hover:bg-cyan-600/30 px-2 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider">⚡ Neon</button>
          </div>

          {/* AI Enhance */}
          <div className="flex gap-2">
            <input
              type="password"
              placeholder="OpenRouter API Key"
              value={apiKey}
              onChange={(e) => { setApiKey(e.target.value); localStorage.setItem('openrouter_api_key', e.target.value); }}
              className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-pink-500"
            />
            <button
              onClick={aiEnhance}
              disabled={isLoading || !props.text}
              className="flex items-center gap-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:opacity-90 disabled:opacity-40 text-white px-4 py-2 rounded-lg text-xs font-bold shadow-lg shadow-purple-500/25"
            >
              {isLoading ? <Wand2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
              AI Magic
            </button>
          </div>

          {/* Text Input */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Caption Text (Use Enter for new lines)</label>
            <textarea
              value={props.text}
              onChange={(e) => updateProp('text', e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500/50 focus:border-pink-500 resize-none font-mono"
              rows={4}
              placeholder="Line 1&#10;Line 2&#10;Line 3..."
            />
          </div>

          {/* Engine & Audio Settings */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 mb-2 uppercase tracking-widest border-b border-slate-800 pb-2">Engine & Sync</label>
            <div className="space-y-4">

              {/* Renderer Engine Toggle */}
              <div className="flex items-center justify-between p-3 bg-slate-900 border border-slate-800 rounded-xl">
                <div className="flex items-center gap-2">
                  <Cpu className={`w-4 h-4 ${props.rendererMode === 'canvas' ? 'text-pink-400' : 'text-slate-500'}`} />
                  <div>
                    <div className="text-xs font-medium text-slate-300">2D Canvas Engine</div>
                    <div className="text-[10px] text-slate-500">Enable advanced rendering</div>
                  </div>
                </div>
                <button onClick={() => updateProp('rendererMode', props.rendererMode === 'canvas' ? 'dom' : 'canvas')} className={`w-10 h-6 rounded-full transition-colors relative ${props.rendererMode === 'canvas' ? 'bg-pink-500' : 'bg-slate-700'}`}>
                  <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${props.rendererMode === 'canvas' ? 'translate-x-5' : 'translate-x-1'}`} />
                </button>
              </div>

              {/* Audio Upload */}
              <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
                <div className="flex items-center gap-2 mb-2">
                  <Music className="w-4 h-4 text-emerald-400" />
                  <div className="text-xs font-medium text-slate-300">Audio Sync (Voiceover)</div>
                </div>

                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleAudioUpload}
                  className="block w-full text-xs text-slate-400 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-500/20 file:text-emerald-400 hover:file:bg-emerald-500/30"
                />

                {props.audioUrl && (
                  <textarea
                    onChange={handleTimingsUpload}
                    placeholder='[{"word": "Hello", "startFrame": 0, "endFrame": 15}]'
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-[10px] focus:outline-none focus:border-emerald-500 font-mono text-emerald-300/80 resize-none h-16"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Animation Style */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Animation</label>
            <div className="grid grid-cols-4 gap-1.5">
              {(Object.entries(ANIMATION_LABELS) as [AnimationStyle, string][]).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => updateProp('animationStyle', key)}
                  className={`px-2 py-1.5 rounded-lg text-[10px] font-medium border transition-all ${props.animationStyle === key
                    ? 'bg-pink-600 border-pink-500 text-white shadow-lg shadow-pink-500/20'
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-600'
                    }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Style Preset */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Style</label>
            <div className="grid grid-cols-2 gap-1.5">
              {(Object.entries(STYLE_LABELS) as [StylePreset, string][]).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => updateProp('stylePreset', key)}
                  className={`px-2 py-1.5 rounded-lg text-[10px] font-medium border transition-all ${props.stylePreset === key
                    ? 'bg-orange-600 border-orange-500 text-white shadow-lg shadow-orange-500/20'
                    : 'bg-slate-800 border-slate-700 text-slate-300 hover:border-slate-600'
                    }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Colors */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Text Color</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={props.textColor}
                  onChange={(e) => updateProp('textColor', e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                />
                <input
                  type="text"
                  value={props.textColor}
                  onChange={(e) => updateProp('textColor', e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Accent</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={props.accentColor}
                  onChange={(e) => updateProp('accentColor', e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                />
                <input
                  type="text"
                  value={props.accentColor}
                  onChange={(e) => updateProp('accentColor', e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* Typography */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 mb-2 uppercase tracking-widest border-b border-slate-800 pb-2">Typography & Layout</label>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">Font Family</label>
                <select
                  value={props.fontFamily}
                  onChange={(e) => updateProp('fontFamily', e.target.value as TextOverlayProps['fontFamily'])}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-pink-500 text-slate-200"
                >
                  <option value='"Inter", "SF Pro Display", system-ui, sans-serif'>Inter (Default)</option>
                  <option value='"Bebas Neue", cursive'>Bebas Neue (Bold)</option>
                  <option value='"Montserrat", sans-serif'>Montserrat (Modern)</option>
                  <option value='"Permanent Marker", cursive'>Permanent Marker (Marker)</option>
                  <option value='"Bangers", cursive'>Bangers (Comic)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">Alignment</label>
                  <div className="flex bg-slate-950 rounded-lg border border-slate-700 p-1">
                    {['left', 'center', 'right'].map((align) => (
                      <button key={align} onClick={() => updateProp('textAlign', align as any)} className={`flex-1 py-1 text-[10px] uppercase rounded ${props.textAlign === align ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-slate-300'}`}>
                        {align}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-2">Position</label>
                  <div className="flex bg-slate-950 rounded-lg border border-slate-700 p-1">
                    {['top', 'center', 'bottom'].map((pos) => (
                      <button key={pos} onClick={() => updateProp('textPosition', pos as any)} className={`flex-1 py-1 text-[10px] uppercase rounded ${props.textPosition === pos ? 'bg-slate-700 text-white' : 'text-slate-500 hover:text-slate-300'}`}>
                        {pos}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Font Size */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">
              Font Size: {props.fontSize}px
            </label>
            <input
              type="range"
              min="32"
              max="144"
              value={props.fontSize}
              onChange={(e) => updateProp('fontSize', Number(e.target.value))}
              className="w-full accent-pink-500"
            />
          </div>

          {/* Duration */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">
              Duration: {props.durationInSeconds}s
            </label>
            <input
              type="range"
              min="2"
              max="15"
              value={props.durationInSeconds}
              onChange={(e) => updateProp('durationInSeconds', Number(e.target.value))}
              className="w-full accent-pink-500"
            />
          </div>

          {/* Scene Composition */}
          <div>
            <label className="block text-[10px] font-bold text-slate-500 mb-2 uppercase tracking-widest border-b border-slate-800 pb-2">Scene Composition</label>
            <div className="space-y-4">

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">Aspect Ratio</label>
                <div className="flex gap-2">
                  {[
                    { val: '16:9', label: '16:9 (YouTube)' },
                    { val: '9:16', label: '9:16 (TikTok)' },
                    { val: '1:1', label: '1:1 (Insta)' }
                  ].map((ar) => (
                    <button key={ar.val} onClick={() => updateProp('aspectRatio', ar.val as any)} className={`flex-1 py-2 rounded-lg text-[10px] font-medium border ${props.aspectRatio === ar.val ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300' : 'bg-slate-800 border-slate-700 text-slate-400'}`}>
                      {ar.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">Background System</label>
                <select
                  value={props.backgroundType}
                  onChange={(e) => updateProp('backgroundType', e.target.value as TextOverlayProps['backgroundType'])}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-pink-500 text-slate-200 mb-2"
                >
                  <option value="transparent">Transparent (For Export)</option>
                  <option value="solid">Solid Color (Use picker)</option>
                  <option value="cinematic">Animated Cinematic</option>
                  <option value="neon">Animated Neon Mesh</option>
                  <option value="corporate">Animated Corporate</option>
                  <option value="minimal">Animated Minimal Light</option>
                </select>

                {props.backgroundType === 'solid' && (
                  <div className="flex items-center gap-2 mt-2 p-2 bg-slate-900 rounded-lg border border-slate-800">
                    <input type="color" value={props.bgColor} onChange={(e) => updateProp('bgColor', e.target.value)} className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent" />
                    <span className="text-[10px] text-slate-500">Pick Solid Color</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between p-3 bg-slate-900 border border-slate-800 rounded-xl">
                <div>
                  <div className="text-xs font-medium text-slate-300">Emoji Particle Layer</div>
                  <div className="text-[10px] text-slate-500">Adds floating emojis 🚀🔥</div>
                </div>
                <button onClick={() => updateProp('showEmojis', !props.showEmojis)} className={`w-10 h-6 rounded-full transition-colors relative ${props.showEmojis ? 'bg-pink-500' : 'bg-slate-700'}`}>
                  <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${props.showEmojis ? 'translate-x-5' : 'translate-x-1'}`} />
                </button>
              </div>

            </div>
          </div>
        </div>}

        {/* Export Buttons */}
        <div className="p-5 border-t border-slate-800 space-y-2">
          {isRendering ? (
            <div className="flex items-center justify-center gap-2 bg-slate-800 text-slate-300 px-4 py-3 rounded-xl text-sm font-medium">
              <Wand2 className="w-4 h-4 animate-spin" />
              Encoding {renderProgress}%
            </div>
          ) : brollMode ? (
            <button
              onClick={handleBrollDownload}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-4 py-3 rounded-xl text-sm font-semibold shadow-lg shadow-indigo-500/25"
            >
              <Download className="w-4 h-4" />
              Export B-Roll MP4 (9:16)
            </button>
          ) : (
            <>
              <button
                onClick={() => handleDownload('mp4-greenscreen')}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-500 hover:to-emerald-400 text-white px-4 py-3 rounded-xl text-sm font-semibold shadow-lg shadow-green-500/20"
              >
                <Download className="w-4 h-4" />
                Export Green Screen (MP4)
              </button>

              <button
                onClick={() => handleDownload('webm-transparent')}
                className="w-full flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-pink-400 px-4 py-3 rounded-xl text-sm font-medium border border-pink-500/30 shadow-inner shadow-pink-500/10"
              >
                <Download className="w-4 h-4" />
                Export Transparent (WebM)
              </button>

              <button
                onClick={() => handleDownload('mp4-bg')}
                className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-slate-400 px-4 py-3 rounded-xl text-[11px] font-medium border border-slate-800"
              >
                <Download className="w-3 h-3" />
                Export with Background (MP4)
              </button>
            </>
          )}
        </div>
      </div>

      {/* Right Preview */}
      <div className="flex-1 flex items-center justify-center relative overflow-hidden" style={{ background: '#1a1a2e' }}>
        {brollMode ? (
          /* B-Roll 9:16 preview */
          <div className="h-full flex items-center justify-center py-6">
            <div style={{
              height: 'calc(100vh - 48px)',
              aspectRatio: '9/16',
              borderRadius: 16,
              overflow: 'hidden',
              boxShadow: '0 0 0 4px #000, 0 30px 80px rgba(0,0,0,0.8)',
            }}>
              <Player
                key={selectedBroll}
                component={BROLL_SCENES[selectedBroll].component as React.ComponentType<Record<string, unknown>>}
                inputProps={BROLL_SCENES[selectedBroll].defaultProps as Record<string, unknown>}
                durationInFrames={BROLL_SCENES[selectedBroll].durationInFrames}
                fps={30}
                compositionWidth={1080}
                compositionHeight={1920}
                style={{ width: '100%', height: '100%' }}
                controls
                loop
                autoPlay
              />
            </div>
          </div>
        ) : (
          /* Text overlay preview */
          <div className="w-full max-w-5xl aspect-video rounded-xl overflow-hidden shadow-2xl ring-4 ring-black relative z-10" style={{ background: previewBg }}>
            <Player
              component={VideoScene}
              inputProps={props}
              durationInFrames={props.durationInSeconds * 30}
              fps={30}
              compositionWidth={props.aspectRatio === '9:16' ? 1080 : (props.aspectRatio === '1:1' ? 1080 : 1920)}
              compositionHeight={props.aspectRatio === '9:16' ? 1920 : 1080}
              style={{
                width: "100%",
                height: "100%",
                aspectRatio: props.aspectRatio === '9:16' ? '9/16' : (props.aspectRatio === '1:1' ? '1/1' : '16/9'),
                maxHeight: "100%"
              }}
              controls
              loop
              autoPlay
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
