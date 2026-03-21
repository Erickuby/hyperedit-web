import { useState } from 'react';
import { Player } from '@remotion/player';
import { VideoScene } from './VideoScene';
import { Download, Wand2, Type, Sparkles, Music, Cpu, BarChart2, Code2, PieChart } from 'lucide-react';
import OpenAI from "openai";
import type { TextOverlayProps, AnimationStyle, StylePreset } from './types';
import { ANIMATION_LABELS, STYLE_LABELS, DEFAULT_PROPS } from './types';
import { PollResultsReveal } from './compositions/PollResultsReveal';
import type { PollResultsProps, PollOption } from './compositions/PollResultsReveal';
import { BarChartReveal } from './compositions/BarChartReveal';
import type { BarChartRevealProps, BarChartDataPoint } from './compositions/BarChartReveal';
import { CodeShowcase } from './compositions/CodeShowcase';
import type { CodeShowcaseProps } from './compositions/CodeShowcase';

type TemplateMode = 'text' | 'poll' | 'barchart' | 'code';

const DEFAULT_POLL_PROPS: PollResultsProps = {
  question: 'What is your favorite programming language?',
  options: [
    { text: 'TypeScript', percentage: 42, color: '#3178C6' },
    { text: 'Python', percentage: 31, color: '#3776AB' },
    { text: 'Rust', percentage: 18, color: '#DEA584' },
    { text: 'Go', percentage: 9, color: '#00ADD8' },
  ],
  totalVotes: 12847,
  revealStyle: 'sequential',
  accentColor: '#3B82F6',
};

const DEFAULT_BARCHART_PROPS: BarChartRevealProps = {
  title: 'Quarterly Performance',
  subtitle: 'Revenue growth over time',
  data: [
    { label: 'Q1', value: 45 },
    { label: 'Q2', value: 72 },
    { label: 'Q3', value: 58 },
    { label: 'Q4', value: 91 },
  ],
  accentColor: '#3B82F6',
  showValues: true,
};

const DEFAULT_CODE_PROPS: CodeShowcaseProps = {
  title: 'Fibonacci Sequence',
  language: 'python',
  code: `def fibonacci(n):\n    if n <= 1:\n        return n\n    a, b = 0, 1\n    for _ in range(2, n + 1):\n        a, b = b, a + b\n    return b\n\nresult = [fibonacci(i) for i in range(10)]\nprint(f"Fibonacci: {result}")`,
  theme: 'dark',
  accentColor: '#3B82F6',
};

function App() {
  const [apiKey, setApiKey] = useState(localStorage.getItem('openrouter_api_key') || '');
  const [isLoading, setIsLoading] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [templateMode, setTemplateMode] = useState<TemplateMode>('text');

  const [props, setProps] = useState<TextOverlayProps>({ ...DEFAULT_PROPS });
  const [pollProps, setPollProps] = useState<PollResultsProps>({ ...DEFAULT_POLL_PROPS });
  const [barProps, setBarProps] = useState<BarChartRevealProps>({ ...DEFAULT_BARCHART_PROPS });
  const [codeProps, setCodeProps] = useState<CodeShowcaseProps>({ ...DEFAULT_CODE_PROPS });

  const updateProp = <K extends keyof TextOverlayProps>(key: K, value: TextOverlayProps[K]) => {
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

      let component: React.ComponentType<any>;
      let inputProps: Record<string, unknown>;
      let durationInFrames: number;
      let compositionWidth = 1920;
      let compositionHeight = 1080;

      if (templateMode === 'poll') {
        component = PollResultsReveal;
        inputProps = pollProps as unknown as Record<string, unknown>;
        durationInFrames = 10 * 30;
      } else if (templateMode === 'barchart') {
        component = BarChartReveal;
        inputProps = barProps as unknown as Record<string, unknown>;
        durationInFrames = 8 * 30;
      } else if (templateMode === 'code') {
        component = CodeShowcase;
        inputProps = codeProps as unknown as Record<string, unknown>;
        durationInFrames = 10 * 30;
      } else {
        let finalBgColor = props.bgColor;
        let finalTransparentBg = props.transparentBg;
        if (exportFormat === 'mp4-greenscreen') { finalBgColor = '#00FF00'; finalTransparentBg = false; }
        else if (exportFormat === 'mp4-bg') { finalTransparentBg = false; }
        else if (exportFormat === 'webm-transparent') { finalTransparentBg = true; }

        component = VideoScene;
        inputProps = { ...props, transparentBg: finalTransparentBg, bgColor: finalBgColor };
        durationInFrames = props.durationInSeconds * 30;
        if (props.aspectRatio === '9:16') { compositionWidth = 1080; compositionHeight = 1920; }
        else if (props.aspectRatio === '1:1') { compositionWidth = 1080; compositionHeight = 1080; }
      }

      const { getBlob } = await renderMediaOnWeb({
        composition: {
          id: "composition",
          component,
          durationInFrames,
          fps: 30,
          width: compositionWidth,
          height: compositionHeight,
          defaultProps: inputProps,
        },
        inputProps,
        videoCodec: exportFormat === 'webm-transparent' ? "vp8" : "h264",
        hardwareAcceleration: "prefer-software",
        onProgress: ({ encodedFrames }) => {
          setRenderProgress(Math.min(100, Math.floor((encodedFrames / durationInFrames) * 100)));
        },
      });

      const blob = await getBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      const extension = exportFormat === 'webm-transparent' ? 'webm' : 'mp4';
      a.download = `hyperedit-${templateMode}-${Date.now()}.${extension}`;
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
        <div className="p-5 border-b border-slate-800 flex items-center gap-3">
          <div className="p-2 bg-pink-500/20 rounded-lg">
            <Type className="w-5 h-5 text-pink-400" />
          </div>
          <div>
            <h1 className="text-lg font-bold bg-gradient-to-r from-pink-400 to-orange-400 bg-clip-text text-transparent">HyperEdit</h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest">Animated Video Overlays</p>
          </div>
        </div>

        {/* Template Mode Switcher */}
        <div className="p-3 border-b border-slate-800 grid grid-cols-4 gap-1.5">
          {([
            { mode: 'text' as TemplateMode, icon: <Type className="w-3.5 h-3.5" />, label: 'Text' },
            { mode: 'poll' as TemplateMode, icon: <PieChart className="w-3.5 h-3.5" />, label: 'Poll' },
            { mode: 'barchart' as TemplateMode, icon: <BarChart2 className="w-3.5 h-3.5" />, label: 'Chart' },
            { mode: 'code' as TemplateMode, icon: <Code2 className="w-3.5 h-3.5" />, label: 'Code' },
          ] as const).map(({ mode, icon, label }) => (
            <button
              key={mode}
              onClick={() => setTemplateMode(mode)}
              className={`flex items-center justify-center gap-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider border transition-all ${templateMode === mode
                ? 'bg-pink-600/30 border-pink-500 text-pink-300'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
              }`}
            >
              {icon}{label}
            </button>
          ))}
        </div>

        {/* Controls scroll area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">

          {/* ── POLL RESULTS CONTROLS ── */}
          {templateMode === 'poll' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Question</label>
                <input
                  type="text"
                  value={pollProps.question ?? ''}
                  onChange={(e) => setPollProps((p) => ({ ...p, question: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-pink-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Total Votes</label>
                <input
                  type="number"
                  value={pollProps.totalVotes ?? 0}
                  onChange={(e) => setPollProps((p) => ({ ...p, totalVotes: Number(e.target.value) }))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-pink-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Reveal Style</label>
                <div className="flex gap-2">
                  {(['sequential', 'simultaneous'] as const).map((s) => (
                    <button key={s} onClick={() => setPollProps((p) => ({ ...p, revealStyle: s }))}
                      className={`flex-1 py-1.5 rounded-lg text-[10px] font-medium border capitalize ${pollProps.revealStyle === s ? 'bg-pink-600/30 border-pink-500 text-pink-300' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                    >{s}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Accent Color</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={pollProps.accentColor ?? '#3B82F6'} onChange={(e) => setPollProps((p) => ({ ...p, accentColor: e.target.value }))} className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent" />
                  <input type="text" value={pollProps.accentColor ?? '#3B82F6'} onChange={(e) => setPollProps((p) => ({ ...p, accentColor: e.target.value }))} className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs font-mono" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-3 uppercase tracking-wider">Options</label>
                <div className="space-y-2">
                  {(pollProps.options ?? []).map((opt: PollOption, i: number) => (
                    <div key={i} className="p-3 bg-slate-950 border border-slate-800 rounded-lg space-y-2">
                      <div className="flex items-center gap-2">
                        <input type="color" value={opt.color} onChange={(e) => setPollProps((p) => { const opts = [...(p.options ?? [])]; opts[i] = { ...opts[i], color: e.target.value }; return { ...p, options: opts }; })} className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent flex-shrink-0" />
                        <input type="text" value={opt.text} placeholder="Option label" onChange={(e) => setPollProps((p) => { const opts = [...(p.options ?? [])]; opts[i] = { ...opts[i], text: e.target.value }; return { ...p, options: opts }; })} className="flex-1 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs focus:outline-none focus:border-pink-500" />
                        <span className="text-slate-500 text-xs w-8 text-right">{opt.percentage}%</span>
                      </div>
                      <input type="range" min="0" max="100" value={opt.percentage} onChange={(e) => setPollProps((p) => { const opts = [...(p.options ?? [])]; opts[i] = { ...opts[i], percentage: Number(e.target.value) }; return { ...p, options: opts }; })} className="w-full accent-pink-500" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── BAR CHART CONTROLS ── */}
          {templateMode === 'barchart' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Title</label>
                <input type="text" value={barProps.title ?? ''} onChange={(e) => setBarProps((p) => ({ ...p, title: e.target.value }))} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-pink-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Subtitle</label>
                <input type="text" value={barProps.subtitle ?? ''} onChange={(e) => setBarProps((p) => ({ ...p, subtitle: e.target.value }))} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-pink-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Accent Color</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={barProps.accentColor ?? '#3B82F6'} onChange={(e) => setBarProps((p) => ({ ...p, accentColor: e.target.value }))} className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent" />
                  <input type="text" value={barProps.accentColor ?? '#3B82F6'} onChange={(e) => setBarProps((p) => ({ ...p, accentColor: e.target.value }))} className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs font-mono" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-3 uppercase tracking-wider">Data Points</label>
                <div className="space-y-2">
                  {(barProps.data ?? []).map((pt: BarChartDataPoint, i: number) => (
                    <div key={i} className="flex items-center gap-2 p-2 bg-slate-950 border border-slate-800 rounded-lg">
                      <input type="text" value={pt.label} placeholder="Label" onChange={(e) => setBarProps((p) => { const d = [...(p.data ?? [])]; d[i] = { ...d[i], label: e.target.value }; return { ...p, data: d }; })} className="w-16 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs focus:outline-none focus:border-pink-500" />
                      <input type="number" value={pt.value} placeholder="Value" onChange={(e) => setBarProps((p) => { const d = [...(p.data ?? [])]; d[i] = { ...d[i], value: Number(e.target.value) }; return { ...p, data: d }; })} className="flex-1 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-xs focus:outline-none focus:border-pink-500" />
                      <input type="color" value={pt.color ?? '#3B82F6'} onChange={(e) => setBarProps((p) => { const d = [...(p.data ?? [])]; d[i] = { ...d[i], color: e.target.value }; return { ...p, data: d }; })} className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent flex-shrink-0" />
                      <button onClick={() => setBarProps((p) => ({ ...p, data: (p.data ?? []).filter((_, j) => j !== i) }))} className="text-slate-600 hover:text-red-400 text-xs px-1">✕</button>
                    </div>
                  ))}
                  <button onClick={() => setBarProps((p) => ({ ...p, data: [...(p.data ?? []), { label: 'New', value: 50 }] }))} className="w-full py-1.5 text-xs text-slate-500 border border-dashed border-slate-700 rounded-lg hover:border-slate-500 hover:text-slate-300">+ Add Data Point</button>
                </div>
              </div>
            </div>
          )}

          {/* ── CODE SHOWCASE CONTROLS ── */}
          {templateMode === 'code' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Title</label>
                <input type="text" value={codeProps.title ?? ''} onChange={(e) => setCodeProps((p) => ({ ...p, title: e.target.value }))} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-pink-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Language</label>
                <input type="text" value={codeProps.language ?? 'python'} onChange={(e) => setCodeProps((p) => ({ ...p, language: e.target.value }))} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-pink-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Theme</label>
                <div className="flex gap-2">
                  {(['dark', 'light'] as const).map((t) => (
                    <button key={t} onClick={() => setCodeProps((p) => ({ ...p, theme: t }))}
                      className={`flex-1 py-1.5 rounded-lg text-[10px] font-medium border capitalize ${codeProps.theme === t ? 'bg-pink-600/30 border-pink-500 text-pink-300' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
                    >{t}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Accent Color</label>
                <div className="flex items-center gap-2">
                  <input type="color" value={codeProps.accentColor ?? '#3B82F6'} onChange={(e) => setCodeProps((p) => ({ ...p, accentColor: e.target.value }))} className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent" />
                  <input type="text" value={codeProps.accentColor ?? '#3B82F6'} onChange={(e) => setCodeProps((p) => ({ ...p, accentColor: e.target.value }))} className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs font-mono" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2 uppercase tracking-wider">Code</label>
                <textarea
                  value={codeProps.code ?? ''}
                  onChange={(e) => setCodeProps((p) => ({ ...p, code: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-pink-500/50 focus:border-pink-500 resize-none font-mono text-emerald-300/80"
                  rows={10}
                />
              </div>
            </div>
          )}

          {/* ── TEXT OVERLAY CONTROLS (existing) ── */}
          {templateMode === 'text' && <>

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

          </> /* end templateMode === 'text' */}
        </div>

        {/* Export Buttons */}
        <div className="p-5 border-t border-slate-800 space-y-2">
          {isRendering ? (
            <div className="flex items-center justify-center gap-2 bg-slate-800 text-slate-300 px-4 py-3 rounded-xl text-sm font-medium">
              <Wand2 className="w-4 h-4 animate-spin" />
              Encoding {renderProgress}%
            </div>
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
        <div className="w-full max-w-5xl aspect-video rounded-xl overflow-hidden shadow-2xl ring-4 ring-black relative z-10" style={{ background: templateMode === 'text' ? previewBg : '#ffffff' }}>
          {templateMode === 'text' && (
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
          )}
          {templateMode === 'poll' && (
            <Player
              component={PollResultsReveal}
              inputProps={pollProps}
              durationInFrames={10 * 30}
              fps={30}
              compositionWidth={1920}
              compositionHeight={1080}
              style={{ width: "100%", height: "100%" }}
              controls
              loop
              autoPlay
            />
          )}
          {templateMode === 'barchart' && (
            <Player
              component={BarChartReveal}
              inputProps={barProps}
              durationInFrames={8 * 30}
              fps={30}
              compositionWidth={1920}
              compositionHeight={1080}
              style={{ width: "100%", height: "100%" }}
              controls
              loop
              autoPlay
            />
          )}
          {templateMode === 'code' && (
            <Player
              component={CodeShowcase}
              inputProps={codeProps}
              durationInFrames={10 * 30}
              fps={30}
              compositionWidth={1920}
              compositionHeight={1080}
              style={{ width: "100%", height: "100%" }}
              controls
              loop
              autoPlay
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
