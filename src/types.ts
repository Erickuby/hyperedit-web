export type AnimationStyle =
    | 'typewriter' | 'word-pop' | 'slide-up' | 'karaoke' | 'bounce' | 'glitch'
    | 'wave' | 'shake' | 'zoom-rotate' | 'flip' | 'color-wipe' | 'split'
    // ── New 20 ──
    | 'neon-racer' | 'galaxy-trail' | 'golden-fade' | 'scanner' | 'stamp-unfold'
    | 'electric-rows' | 'puddle-jump' | 'pixel-assemble' | 'rainbow-bounce' | 'billboard-up'
    | 'blur-roll' | 'chain-drop' | 'fire-in' | 'brush-down' | 'slide-right'
    | 'tornado-spin' | 'heartbeat' | 'snow-drift' | 'cinema-roll' | 'star-scatter';

export type StylePreset =
    | 'tiktok-bold' | 'neon-glow' | 'minimal' | 'gradient' | 'subtitle-box'
    | 'retro' | 'shadow-3d' | 'outline' | 'highlight' | 'fire'
    // ── New 10 ──
    | 'cyberpunk' | 'golden-luxury' | 'ice-frost' | 'vaporwave' | 'comic-book'
    | 'electric-blue' | 'sunset' | 'holographic' | 'chalk' | 'glassy';

export interface TextOverlayProps extends Record<string, unknown> {
    text: string;
    animationStyle: AnimationStyle;
    stylePreset: StylePreset;
    textColor: string;
    accentColor: string;
    fontSize: number;
    fontFamily: string;
    textPosition: 'top' | 'center' | 'bottom';
    textAlign: 'left' | 'center' | 'right';
    aspectRatio: '16:9' | '9:16' | '1:1';
    backgroundType: 'transparent' | 'solid' | 'cinematic' | 'neon' | 'corporate' | 'minimal';
    showEmojis: boolean;
    transparentBg: boolean; // Keep for legacy / transparent export flag
    bgColor: string;
    rendererMode: 'dom' | 'canvas';
    audioUrl?: string;
    audioVolume?: number;
    wordTimings?: Array<{ word: string; startFrame: number; endFrame: number }>;
    durationInSeconds: number;
}

export const ANIMATION_LABELS: Record<AnimationStyle, string> = {
    'typewriter': '⌨️ Typewriter',
    'word-pop': '💥 Word Pop',
    'slide-up': '⬆️ Slide Up',
    'karaoke': '🎤 Karaoke',
    'bounce': '🏀 Bounce',
    'glitch': '⚡ Glitch',
    'wave': '🌊 Wave',
    'shake': '📳 Shake',
    'zoom-rotate': '🔄 Zoom Spin',
    'flip': '🔀 Flip',
    'color-wipe': '🎨 Color Wipe',
    'split': '✂️ Split',
    // ── New ──
    'neon-racer': '🏎️ Neon Racer',
    'galaxy-trail': '🌌 Galaxy Trail',
    'golden-fade': '✨ Golden Fade',
    'scanner': '📡 Scanner',
    'stamp-unfold': '🔨 Stamp',
    'electric-rows': '⚡ Electric Rows',
    'puddle-jump': '💧 Puddle Jump',
    'pixel-assemble': '🧩 Pixel Build',
    'rainbow-bounce': '🌈 Rainbow',
    'billboard-up': '📋 Billboard',
    'blur-roll': '🌀 Blur Roll',
    'chain-drop': '⛓️ Chain Drop',
    'fire-in': '🔥 Fire In',
    'brush-down': '🖌️ Brush Down',
    'slide-right': '➡️ Slide Right',
    'tornado-spin': '🌪️ Tornado',
    'heartbeat': '💓 Heartbeat',
    'snow-drift': '❄️ Snow Drift',
    'cinema-roll': '🎬 Cinema Roll',
    'star-scatter': '⭐ Star Scatter',
};

export const STYLE_LABELS: Record<StylePreset, string> = {
    'tiktok-bold': '🔥 TikTok Bold',
    'neon-glow': '💜 Neon Glow',
    'minimal': '✨ Minimal',
    'gradient': '🌈 Gradient',
    'subtitle-box': '📺 Subtitle Box',
    'retro': '📼 Retro',
    'shadow-3d': '🗿 3D Shadow',
    'outline': '⭕ Outline',
    'highlight': '🖍️ Highlight',
    'fire': '🔥 Fire',
    // ── New ──
    'cyberpunk': '🤖 Cyberpunk',
    'golden-luxury': '👑 Gold Luxury',
    'ice-frost': '🧊 Ice Frost',
    'vaporwave': '🌸 Vaporwave',
    'comic-book': '💬 Comic Book',
    'electric-blue': '💎 Electric Blue',
    'sunset': '🌅 Sunset',
    'holographic': '🪩 Holographic',
    'chalk': '📝 Chalk',
    'glassy': '🪟 Glassy',
};

export const DEFAULT_PROPS: TextOverlayProps = {
    text: "This is how you create engaging text animations for your videos",
    animationStyle: 'word-pop',
    stylePreset: 'tiktok-bold',
    textColor: '#FFFFFF',
    accentColor: '#FF2D55',
    fontSize: 72,
    fontFamily: '"Inter", "SF Pro Display", system-ui, sans-serif',
    textPosition: 'center',
    textAlign: 'center',
    aspectRatio: '16:9',
    backgroundType: 'transparent',
    showEmojis: false,
    transparentBg: true,
    bgColor: '#000000',
    durationInSeconds: 5,
    rendererMode: 'dom',
};
