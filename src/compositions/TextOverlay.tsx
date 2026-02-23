import React from 'react';
import { Easing, AbsoluteFill, spring, interpolate, useVideoConfig, useCurrentFrame, random } from 'remotion';
import type { TextOverlayProps, AnimationStyle, StylePreset } from '../types';
import { CinematicBackground } from '../backgrounds/CinematicBackground';
import { NeonBackground } from '../backgrounds/NeonBackground';
import { CorporateBackground } from '../backgrounds/CorporateBackground';
import { MinimalBackground } from '../backgrounds/MinimalBackground';

// =============================================================================
// EASINGS
// =============================================================================
const EASE = {
    out: Easing.bezier(0.33, 1, 0.68, 1),
    overshoot: Easing.bezier(0.34, 1.56, 0.64, 1),
    elastic: Easing.bezier(0.68, -0.55, 0.27, 1.55),
};

// =============================================================================
// STYLE GENERATORS — 20 PRESETS
// =============================================================================
const getTextStyle = (
    preset: StylePreset,
    textColor: string,
    accentColor: string,
    fontSize: number,
    fontFamily: string,
    textAlign: 'left' | 'center' | 'right',
): React.CSSProperties => {
    const base: React.CSSProperties = {
        fontFamily,
        fontSize,
        fontWeight: 800,
        lineHeight: 1.2,
        textAlign,
        color: textColor,
        maxWidth: '90%',
    };

    switch (preset) {
        case 'tiktok-bold':
            return {
                ...base,
                WebkitTextStroke: `${Math.max(2, fontSize / 30)}px #000000`,
                textShadow: '3px 3px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 0 4px 8px rgba(0,0,0,0.5)',
                letterSpacing: '-0.02em',
            };
        case 'neon-glow':
            return {
                ...base,
                fontWeight: 700,
                textShadow: `0 0 10px ${accentColor}, 0 0 20px ${accentColor}, 0 0 40px ${accentColor}80, 0 0 80px ${accentColor}40`,
                letterSpacing: '0.02em',
            };
        case 'minimal':
            return {
                ...base,
                fontWeight: 500,
                letterSpacing: '0.01em',
                textShadow: 'none',
            };
        case 'gradient':
            return {
                ...base,
                background: `linear-gradient(135deg, ${textColor}, ${accentColor})`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                filter: 'drop-shadow(2px 4px 6px rgba(0,0,0,0.3))',
            };
        case 'subtitle-box':
            return {
                ...base,
                fontWeight: 600,
                fontSize: fontSize * 0.8,
                textShadow: 'none',
                letterSpacing: '0.01em',
            };
        case 'retro':
            return {
                ...base,
                fontFamily: '"Courier New", monospace',
                fontWeight: 900,
                textShadow: `4px 4px 0 ${accentColor}, 8px 8px 0 rgba(0,0,0,0.3)`,
                letterSpacing: '0.05em',
                textTransform: 'uppercase' as const,
            };
        case 'shadow-3d':
            return {
                ...base,
                textShadow: `1px 1px 0 ${accentColor}, 2px 2px 0 ${accentColor}, 3px 3px 0 ${accentColor}, 4px 4px 0 ${accentColor}, 5px 5px 0 ${accentColor}, 6px 6px 10px rgba(0,0,0,0.4)`,
                letterSpacing: '-0.01em',
            };
        case 'outline':
            return {
                ...base,
                color: 'transparent',
                WebkitTextStroke: `${Math.max(2, fontSize / 25)}px ${textColor}`,
                textShadow: `0 0 20px ${accentColor}60`,
                letterSpacing: '0.02em',
            };
        case 'highlight':
            return {
                ...base,
                fontWeight: 700,
                textShadow: 'none',
            };
        case 'fire':
            return {
                ...base,
                fontWeight: 900,
                background: `linear-gradient(0deg, #FF4500, #FF8C00, #FFD700)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                filter: 'drop-shadow(0 0 8px #FF450080) drop-shadow(0 4px 12px #FF4500)',
                letterSpacing: '-0.01em',
            };

        // =====================================================================
        // NEW 10 STYLE PRESETS
        // =====================================================================
        case 'cyberpunk':
            return {
                ...base,
                color: '#00FFFF',
                textShadow: `0 0 5px #00FFFF, 0 0 15px #00FFFF, 0 0 30px #FF00FF40, 3px 3px 0 #FF00FF`,
                letterSpacing: '0.04em',
                textTransform: 'uppercase' as const,
            };
        case 'golden-luxury':
            return {
                ...base,
                fontWeight: 900,
                background: 'linear-gradient(180deg, #FFD700 0%, #FFA500 30%, #FFD700 50%, #DAA520 70%, #FFD700 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                filter: 'drop-shadow(0 2px 4px rgba(218,165,32,0.6)) drop-shadow(0 0 20px rgba(255,215,0,0.3))',
                letterSpacing: '0.02em',
            };
        case 'ice-frost':
            return {
                ...base,
                fontWeight: 800,
                color: '#E0F7FF',
                textShadow: '0 0 10px #87CEEB, 0 0 25px #ADD8E6, 0 0 50px #87CEEB40, 2px 2px 0 #4682B4',
                letterSpacing: '0.01em',
            };
        case 'vaporwave':
            return {
                ...base,
                fontWeight: 900,
                background: 'linear-gradient(180deg, #FF71CE, #B967FF, #01CDFE, #05FFA1)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                filter: 'drop-shadow(3px 3px 0 #FF71CE80)',
                letterSpacing: '0.06em',
                textTransform: 'uppercase' as const,
            };
        case 'comic-book':
            return {
                ...base,
                fontWeight: 900,
                color: '#FFD700',
                WebkitTextStroke: `${Math.max(3, fontSize / 18)}px #000000`,
                textShadow: '4px 4px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000',
                letterSpacing: '0.03em',
                textTransform: 'uppercase' as const,
            };
        case 'electric-blue':
            return {
                ...base,
                fontWeight: 800,
                color: '#00BFFF',
                textShadow: '0 0 7px #00BFFF, 0 0 15px #1E90FF, 0 0 30px #4169E1, 0 0 60px #0000FF40',
                letterSpacing: '0.01em',
            };
        case 'sunset':
            return {
                ...base,
                fontWeight: 900,
                background: 'linear-gradient(135deg, #FF512F 0%, #F09819 30%, #FF6B6B 60%, #DD2476 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                filter: 'drop-shadow(2px 4px 8px rgba(255,81,47,0.5))',
                letterSpacing: '-0.01em',
            };
        case 'holographic':
            return {
                ...base,
                fontWeight: 800,
                background: 'linear-gradient(90deg, #FF0000, #FF7700, #FFFF00, #00FF00, #0000FF, #8B00FF, #FF0000)',
                backgroundSize: '200% 100%',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.4))',
                letterSpacing: '0.02em',
            };
        case 'chalk':
            return {
                ...base,
                fontWeight: 700,
                color: '#F5F5F5',
                textShadow: '1px 1px 2px rgba(255,255,255,0.3), -1px -1px 1px rgba(0,0,0,0.2)',
                letterSpacing: '0.02em',
                opacity: 0.92,
            };
        case 'glassy':
            return {
                ...base,
                fontWeight: 700,
                color: 'rgba(255,255,255,0.9)',
                textShadow: '0 2px 10px rgba(255,255,255,0.2), 0 0 40px rgba(255,255,255,0.1)',
                letterSpacing: '0.01em',
                WebkitTextStroke: `${Math.max(1, fontSize / 60)}px rgba(255,255,255,0.3)`,
            };
        default:
            return base;
    }
};

// =============================================================================
// WORD ANIMATOR — 32 ANIMATIONS
// =============================================================================
const AnimatedWord: React.FC<{
    word: string;
    index: number;
    totalWords: number;
    animationStyle: AnimationStyle;
    stylePreset: StylePreset;
    accentColor: string;
    fps: number;
    durationFrames: number;
    baseDelayFrames: number;
}> = ({ word, index, totalWords, animationStyle, stylePreset, accentColor, fps, durationFrames, baseDelayFrames }) => {
    const frame = useCurrentFrame();

    const wordDelay = baseDelayFrames + Math.floor((index / totalWords) * Math.min(60, durationFrames * 0.5));
    const activeFrame = Math.max(0, frame - wordDelay);
    const isActive = frame >= wordDelay;

    let style: React.CSSProperties = {
        display: 'inline-block',
        marginRight: '0.25em',
        position: 'relative',
    };

    // Highlight preset adds a colored background box behind each word
    let wrapperStyle: React.CSSProperties = {};
    if (stylePreset === 'highlight' && isActive) {
        const highlightAppear = interpolate(activeFrame, [0, 8], [0, 1], { extrapolateRight: 'clamp', easing: EASE.out });
        wrapperStyle = {
            backgroundColor: `${accentColor}CC`,
            padding: '2px 8px',
            borderRadius: 6,
            transform: `scaleX(${highlightAppear})`,
            transformOrigin: 'left center',
        };
    }

    switch (animationStyle) {
        // =================================================================
        // ORIGINAL 12
        // =================================================================
        case 'word-pop': {
            const s = isActive ? spring({ frame: activeFrame, fps, config: { damping: 8, stiffness: 200 } }) : 0;
            style = { ...style, transform: `scale(${s})`, opacity: s };
            break;
        }
        case 'slide-up': {
            const p = isActive ? interpolate(activeFrame, [0, 12], [0, 1], { extrapolateRight: 'clamp', easing: EASE.out }) : 0;
            style = { ...style, transform: `translateY(${interpolate(p, [0, 1], [40, 0])}px)`, opacity: p };
            break;
        }
        case 'bounce': {
            const s = isActive ? spring({ frame: activeFrame, fps, config: { damping: 6, stiffness: 150, mass: 0.8 } }) : 0;
            style = { ...style, transform: `translateY(${interpolate(s, [0, 1], [-60, 0])}px)`, opacity: Math.min(1, s * 2) };
            break;
        }
        case 'karaoke': {
            const hp = interpolate(frame, [wordDelay, wordDelay + 15], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            style = { ...style, opacity: 0.4 + hp * 0.6, color: hp > 0 ? accentColor : 'inherit', transform: `scale(${1 + hp * 0.08})` };
            break;
        }
        case 'glitch': {
            const appear = isActive ? interpolate(activeFrame, [0, 3], [0, 1], { extrapolateRight: 'clamp' }) : 0;
            const gx = isActive && activeFrame < 10 ? Math.sin(activeFrame * 8) * 4 : 0;
            const gy = isActive && activeFrame < 10 ? Math.cos(activeFrame * 6) * 2 : 0;
            style = {
                ...style,
                transform: `translate(${gx}px, ${gy}px)`,
                opacity: appear,
                textShadow: isActive && activeFrame < 10 ? `${-gx}px 0 #FF0000, ${gx}px 0 #00FFFF` : 'inherit',
            };
            break;
        }
        case 'wave': {
            const waveOffset = Math.sin((frame * 0.15) + (index * 0.8)) * 15;
            const fadeIn = isActive ? interpolate(activeFrame, [0, 10], [0, 1], { extrapolateRight: 'clamp' }) : 0;
            style = { ...style, transform: `translateY(${waveOffset * fadeIn}px)`, opacity: fadeIn };
            break;
        }
        case 'shake': {
            const appear = isActive ? interpolate(activeFrame, [0, 5], [0, 1], { extrapolateRight: 'clamp' }) : 0;
            const shakeX = isActive && activeFrame < 15 ? Math.sin(activeFrame * 12) * (6 - activeFrame * 0.4) : 0;
            const shakeY = isActive && activeFrame < 15 ? Math.cos(activeFrame * 10) * (3 - activeFrame * 0.2) : 0;
            style = { ...style, transform: `translate(${shakeX}px, ${shakeY}px)`, opacity: appear };
            break;
        }
        case 'zoom-rotate': {
            const s = isActive ? spring({ frame: activeFrame, fps, config: { damping: 10, stiffness: 120 } }) : 0;
            const rot = interpolate(s, [0, 1], [-15, 0]);
            const sc = interpolate(s, [0, 1], [0.3, 1]);
            style = { ...style, transform: `scale(${sc}) rotate(${rot}deg)`, opacity: s };
            break;
        }
        case 'flip': {
            const s = isActive ? spring({ frame: activeFrame, fps, config: { damping: 12, stiffness: 180 } }) : 0;
            const rotX = interpolate(s, [0, 1], [90, 0]);
            style = { ...style, transform: `perspective(400px) rotateX(${rotX}deg)`, opacity: s, transformOrigin: 'center bottom' };
            break;
        }
        case 'color-wipe': {
            const wipeProgress = isActive ? interpolate(activeFrame, [0, 15], [0, 1], { extrapolateRight: 'clamp', easing: EASE.out }) : 0;
            style = {
                ...style,
                opacity: 1,
                background: `linear-gradient(90deg, ${accentColor} ${wipeProgress * 100}%, transparent ${wipeProgress * 100}%)`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: isActive ? undefined : 'transparent',
                backgroundClip: 'text',
                color: isActive ? undefined : 'transparent',
            };
            if (!isActive) {
                style.opacity = 0;
            }
            break;
        }
        case 'split': {
            const s = isActive ? spring({ frame: activeFrame, fps, config: { damping: 10, stiffness: 200 } }) : 0;
            const spread = interpolate(s, [0, 1], [20, 0]);
            style = { ...style, letterSpacing: `${spread}px`, opacity: s, transform: `scaleY(${interpolate(s, [0, 1], [1.5, 1])})` };
            break;
        }

        // =================================================================
        // NEW 20 ANIMATIONS
        // =================================================================
        case 'neon-racer': {
            // Words streak in from the left with a neon glow trail
            const s = isActive ? spring({ frame: activeFrame, fps, config: { damping: 12, stiffness: 300 } }) : 0;
            const x = interpolate(s, [0, 1], [-200, 0]);
            const glowIntensity = isActive && activeFrame < 15 ? interpolate(activeFrame, [0, 5, 15], [0, 1, 0.3], { extrapolateRight: 'clamp' }) : (isActive ? 0.3 : 0);
            style = {
                ...style,
                transform: `translateX(${x}px)`,
                opacity: s,
                textShadow: `${-x * 0.1}px 0 ${20 * glowIntensity}px ${accentColor}, 0 0 ${10 * glowIntensity}px ${accentColor}`,
                filter: glowIntensity > 0.5 ? `blur(${(1 - s) * 2}px)` : undefined,
            };
            break;
        }
        case 'galaxy-trail': {
            // Words spiral in from outer space with a rotation
            const s = isActive ? spring({ frame: activeFrame, fps, config: { damping: 14, stiffness: 100 } }) : 0;
            const angle = interpolate(s, [0, 1], [180 + index * 30, 0]);
            const dist = interpolate(s, [0, 1], [150, 0]);
            const radians = (angle * Math.PI) / 180;
            const tx = Math.cos(radians) * dist;
            const ty = Math.sin(radians) * dist;
            const sc = interpolate(s, [0, 1], [0.2, 1]);
            style = {
                ...style,
                transform: `translate(${tx}px, ${ty}px) scale(${sc}) rotate(${angle}deg)`,
                opacity: s,
            };
            break;
        }
        case 'golden-fade': {
            // Soft shimmer golden fade-in with slight scale
            const fadeIn = isActive ? interpolate(activeFrame, [0, 20], [0, 1], { extrapolateRight: 'clamp', easing: EASE.out }) : 0;
            const shimmer = isActive ? Math.sin(activeFrame * 0.3 + index) * 0.1 + 1 : 1;
            style = {
                ...style,
                transform: `scale(${0.9 + fadeIn * 0.1 * shimmer})`,
                opacity: fadeIn,
                filter: `brightness(${1 + (1 - fadeIn) * 0.5})`,
            };
            break;
        }
        case 'scanner': {
            // Horizontal scan-line reveals text — words clip from top
            const scanProgress = isActive ? interpolate(activeFrame, [0, 18], [0, 1], { extrapolateRight: 'clamp', easing: EASE.out }) : 0;
            style = {
                ...style,
                clipPath: `inset(${(1 - scanProgress) * 100}% 0 0 0)`,
                opacity: 1,
                transform: `translateY(${(1 - scanProgress) * 10}px)`,
            };
            if (!isActive) style.opacity = 0;
            break;
        }
        case 'stamp-unfold': {
            // Words slam in with overshoot like a rubber stamp
            const s = isActive ? spring({ frame: activeFrame, fps, config: { damping: 5, stiffness: 400, mass: 0.6 } }) : 0;
            const sc = interpolate(s, [0, 1], [3, 1]);
            const rot = interpolate(s, [0, 1], [-5 + index * 2, 0]);
            style = {
                ...style,
                transform: `scale(${sc}) rotate(${rot}deg)`,
                opacity: Math.min(1, s * 3),
            };
            break;
        }
        case 'electric-rows': {
            // Letters appear with an electric jitter / crackle
            const appear = isActive ? interpolate(activeFrame, [0, 4], [0, 1], { extrapolateRight: 'clamp' }) : 0;
            const jitterPhase = activeFrame * 15 + index * 7;
            const jitterX = isActive && activeFrame < 12 ? Math.sin(jitterPhase) * (5 - activeFrame * 0.4) : 0;
            const jitterY = isActive && activeFrame < 12 ? Math.cos(jitterPhase * 0.7) * (3 - activeFrame * 0.25) : 0;
            const brightness = isActive && activeFrame < 8 ? 1.5 + Math.random() * 0.5 : 1;
            style = {
                ...style,
                transform: `translate(${jitterX}px, ${jitterY}px)`,
                opacity: appear,
                filter: `brightness(${brightness})`,
                textShadow: isActive && activeFrame < 12 ? `0 0 ${8 - activeFrame * 0.5}px #00FFFF, 0 0 ${4}px #FFFFFF` : 'inherit',
            };
            break;
        }
        case 'puddle-jump': {
            // Words bounce up with a squash-and-stretch
            const s = isActive ? spring({ frame: activeFrame, fps, config: { damping: 5, stiffness: 180, mass: 0.7 } }) : 0;
            const squashPhase = Math.min(1, activeFrame / 10);
            const scaleX = isActive ? interpolate(squashPhase, [0, 0.3, 0.6, 1], [1.3, 0.85, 1.05, 1]) : 1;
            const scaleY = isActive ? interpolate(squashPhase, [0, 0.3, 0.6, 1], [0.6, 1.2, 0.95, 1]) : 1;
            const yBounce = interpolate(s, [0, 1], [80, 0]);
            style = {
                ...style,
                transform: `translateY(${yBounce}px) scaleX(${scaleX}) scaleY(${scaleY})`,
                opacity: Math.min(1, s * 2),
                transformOrigin: 'center bottom',
            };
            break;
        }
        case 'pixel-assemble': {
            // Text assembles from pixel-like blocks — sharp snap-in
            const appear = isActive ? interpolate(activeFrame, [0, 3], [0, 1], { extrapolateRight: 'clamp' }) : 0;
            const pixelSize = isActive ? interpolate(activeFrame, [0, 8], [8, 0], { extrapolateRight: 'clamp' }) : 8;
            const offsetX = isActive && activeFrame < 6 ? (Math.floor(Math.sin(index * 3 + activeFrame * 5) * 3)) * 4 : 0;
            const offsetY = isActive && activeFrame < 6 ? (Math.floor(Math.cos(index * 5 + activeFrame * 3) * 3)) * 4 : 0;
            style = {
                ...style,
                transform: `translate(${offsetX}px, ${offsetY}px)`,
                opacity: appear,
                filter: pixelSize > 0.5 ? `blur(${pixelSize * 0.3}px)` : undefined,
                imageRendering: activeFrame < 6 ? 'pixelated' : undefined,
            } as React.CSSProperties;
            break;
        }
        case 'rainbow-bounce': {
            // Words bounce in with cycling rainbow colors
            const s = isActive ? spring({ frame: activeFrame, fps, config: { damping: 6, stiffness: 160, mass: 0.7 } }) : 0;
            const yBounce = interpolate(s, [0, 1], [-70, 0]);
            const hue = ((index * 40) + frame * 3) % 360;
            style = {
                ...style,
                transform: `translateY(${yBounce}px) scale(${s})`,
                opacity: Math.min(1, s * 2),
                color: `hsl(${hue}, 90%, 65%)`,
                textShadow: `0 0 10px hsla(${hue}, 90%, 65%, 0.5)`,
            };
            break;
        }
        case 'billboard-up': {
            // Words scroll up from below like a billboard reveal
            const p = isActive ? interpolate(activeFrame, [0, 15], [0, 1], { extrapolateRight: 'clamp', easing: EASE.out }) : 0;
            style = {
                ...style,
                transform: `translateY(${interpolate(p, [0, 1], [80, 0])}px)`,
                opacity: p,
                clipPath: `inset(0 0 ${(1 - p) * 50}% 0)`,
            };
            break;
        }
        case 'blur-roll': {
            // Words roll in with motion blur from the side
            const s = isActive ? spring({ frame: activeFrame, fps, config: { damping: 14, stiffness: 160 } }) : 0;
            const direction = index % 2 === 0 ? 1 : -1;
            const x = interpolate(s, [0, 1], [80 * direction, 0]);
            const blurAmount = interpolate(s, [0, 1], [12, 0]);
            const rot = interpolate(s, [0, 1], [15 * direction, 0]);
            style = {
                ...style,
                transform: `translateX(${x}px) rotate(${rot}deg)`,
                opacity: s,
                filter: blurAmount > 0.5 ? `blur(${blurAmount}px)` : undefined,
            };
            break;
        }
        case 'chain-drop': {
            // Letters drop one by one like chain links
            const s = isActive ? spring({ frame: activeFrame, fps, config: { damping: 8, stiffness: 250, mass: 1.2 } }) : 0;
            const yDrop = interpolate(s, [0, 1], [-120, 0]);
            const rot = interpolate(s, [0, 1], [-20, 0]);
            const pendulum = isActive && activeFrame > 5 && activeFrame < 20 ? Math.sin((activeFrame - 5) * 0.5) * interpolate(activeFrame, [5, 20], [8, 0], { extrapolateRight: 'clamp' }) : 0;
            style = {
                ...style,
                transform: `translateY(${yDrop}px) rotate(${rot + pendulum}deg)`,
                opacity: Math.min(1, s * 2),
                transformOrigin: 'top center',
            };
            break;
        }
        case 'fire-in': {
            // Words ignite into view with flames upward
            const appear = isActive ? interpolate(activeFrame, [0, 8], [0, 1], { extrapolateRight: 'clamp', easing: EASE.out }) : 0;
            const flicker = isActive && activeFrame < 20 ? Math.sin(activeFrame * 5 + index * 3) * 0.15 : 0;
            const scUp = interpolate(appear, [0, 1], [0.6, 1]);
            const fireGlow = isActive && activeFrame < 15 ? interpolate(activeFrame, [0, 5, 15], [0, 1, 0], { extrapolateRight: 'clamp' }) : 0;
            style = {
                ...style,
                transform: `scale(${scUp + flicker}) translateY(${(1 - appear) * 20}px)`,
                opacity: appear,
                filter: `brightness(${1 + fireGlow * 0.8})`,
                textShadow: fireGlow > 0 ? `0 ${-fireGlow * 15}px ${fireGlow * 20}px #FF4500, 0 ${-fireGlow * 8}px ${fireGlow * 12}px #FF8C00` : 'inherit',
            };
            break;
        }
        case 'brush-down': {
            // Ink-brush-stroke reveal from top to bottom
            const p = isActive ? interpolate(activeFrame, [0, 14], [0, 1], { extrapolateRight: 'clamp', easing: EASE.out }) : 0;
            const skewX = interpolate(p, [0, 0.5, 1], [-8, 3, 0]);
            style = {
                ...style,
                clipPath: `inset(0 0 ${(1 - p) * 100}% 0)`,
                transform: `skewX(${skewX}deg)`,
                opacity: 1,
            };
            if (!isActive) style.opacity = 0;
            break;
        }
        case 'slide-right': {
            // Smooth slide-in from the right side
            const s = isActive ? spring({ frame: activeFrame, fps, config: { damping: 15, stiffness: 180 } }) : 0;
            const x = interpolate(s, [0, 1], [120, 0]);
            style = { ...style, transform: `translateX(${x}px)`, opacity: s };
            break;
        }
        case 'tornado-spin': {
            // Words spiral in with a tornado-like rotation
            const s = isActive ? spring({ frame: activeFrame, fps, config: { damping: 10, stiffness: 80 } }) : 0;
            const spin = interpolate(s, [0, 1], [720 + index * 90, 0]);
            const dist = interpolate(s, [0, 1], [200, 0]);
            const sc = interpolate(s, [0, 1], [0.1, 1]);
            style = {
                ...style,
                transform: `rotate(${spin}deg) translateX(${dist}px) scale(${sc})`,
                opacity: s,
            };
            break;
        }
        case 'heartbeat': {
            // Words pulse in with heartbeat rhythm
            const appear = isActive ? interpolate(activeFrame, [0, 6], [0, 1], { extrapolateRight: 'clamp' }) : 0;
            // Heartbeat: two quick pulses then rest
            const beatCycle = (activeFrame % 30) / 30;
            const beat = isActive
                ? (beatCycle < 0.1 ? interpolate(beatCycle, [0, 0.05, 0.1], [1, 1.25, 1]) :
                    beatCycle < 0.25 ? interpolate(beatCycle, [0.1, 0.15, 0.25], [1, 1.15, 1]) : 1)
                : 0;
            style = {
                ...style,
                transform: `scale(${appear * beat})`,
                opacity: appear,
            };
            break;
        }
        case 'snow-drift': {
            // Words float down gently like snowflakes
            const s = isActive ? interpolate(activeFrame, [0, 25], [0, 1], { extrapolateRight: 'clamp', easing: EASE.out }) : 0;
            const yDrift = interpolate(s, [0, 1], [-40, 0]);
            const xSway = isActive ? Math.sin(activeFrame * 0.15 + index * 2) * 8 * s : 0;
            const rot = isActive ? Math.sin(activeFrame * 0.1 + index * 3) * 5 * (1 - s * 0.7) : 0;
            style = {
                ...style,
                transform: `translate(${xSway}px, ${yDrift}px) rotate(${rot}deg)`,
                opacity: s,
            };
            break;
        }
        case 'cinema-roll': {
            // Dramatic cinematic reveal with scale + blur
            const p = isActive ? interpolate(activeFrame, [0, 18], [0, 1], { extrapolateRight: 'clamp', easing: EASE.out }) : 0;
            const sc = interpolate(p, [0, 0.5, 1], [1.5, 0.95, 1]);
            const blur = interpolate(p, [0, 0.7, 1], [6, 1, 0]);
            style = {
                ...style,
                transform: `scale(${sc})`,
                opacity: p,
                filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
                letterSpacing: `${interpolate(p, [0, 1], [8, 0])}px`,
            };
            break;
        }
        case 'star-scatter': {
            // Words appear with an explosive burst scatter
            const s = isActive ? spring({ frame: activeFrame, fps, config: { damping: 10, stiffness: 200 } }) : 0;
            const angle = (index * 137.5) * Math.PI / 180; // golden-angle scatter
            const burstDist = interpolate(s, [0, 1], [100, 0]);
            const bx = Math.cos(angle) * burstDist;
            const by = Math.sin(angle) * burstDist;
            const rot = interpolate(s, [0, 1], [45, 0]);
            style = {
                ...style,
                transform: `translate(${bx}px, ${by}px) rotate(${rot}deg) scale(${s})`,
                opacity: s,
            };
            break;
        }

        case 'typewriter':
        default: {
            style = { ...style, opacity: isActive ? 1 : 0 };
            break;
        }
    }

    return (
        <span style={style}>
            <span style={wrapperStyle}>{word}</span>
        </span>
    );
};

// =============================================================================
// TYPEWRITER (CHARACTER LEVEL)
// =============================================================================
const TypewriterText: React.FC<{
    text: string;
    textStyle: React.CSSProperties;
    durationFrames: number;
    accentColor: string;
    baseDelayFrames: number;
}> = ({ text, textStyle, durationFrames, accentColor, baseDelayFrames }) => {
    const frame = useCurrentFrame();
    const activeFrame = Math.max(0, frame - baseDelayFrames);
    const totalChars = text.length;
    const revealedChars = Math.floor(interpolate(activeFrame, [0, Math.min(60, durationFrames * 0.6)], [0, totalChars], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
    const visibleText = text.substring(0, revealedChars);
    const isTyping = revealedChars < totalChars;

    return (
        <div style={{ ...textStyle, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
            <span>{visibleText}</span>
            {isTyping && (
                <span style={{ display: 'inline-block', width: 3, height: '0.9em', backgroundColor: accentColor, marginLeft: 2, opacity: Math.sin(frame * 0.4) > 0 ? 1 : 0 }} />
            )}
        </div>
    );
};

// =============================================================================
// EMOJI LAYER
// =============================================================================
const EmojiLayer: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
    const frame = useCurrentFrame();
    const emojis = ['🔥', '💯', '✨', '⚡', '💫', '💥', '🚀'];

    // Generate 15 random particles
    const particles = Array.from({ length: 15 }).map((_, i) => {
        const startFrame = random(`start-${i}`) * durationFrames * 0.5;
        const xPos = random(`x-${i}`) * 100; // vw
        const yPosStart = 100 + random(`y-${i}`) * 20; // vh
        const yPosEnd = -20 - random(`yEnd-${i}`) * 20; // vh
        const size = 30 + random(`size-${i}`) * 50;
        const emoji = emojis[Math.floor(random(`emoji-${i}`) * emojis.length)];
        const rotStart = random(`rot1-${i}`) * 360;
        const rotEnd = rotStart + (random(`rot2-${i}`) - 0.5) * 720;

        return { i, startFrame, xPos, yPosStart, yPosEnd, size, emoji, rotStart, rotEnd };
    });

    return (
        <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 0 }}>
            {particles.map((p) => {
                const activeFrame = frame - p.startFrame;
                if (activeFrame < 0 || activeFrame > 150) return null;

                const y = interpolate(activeFrame, [0, 150], [p.yPosStart, p.yPosEnd]);
                const rot = interpolate(activeFrame, [0, 150], [p.rotStart, p.rotEnd]);
                const scale = interpolate(activeFrame, [0, 15, 135, 150], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

                return (
                    <div key={p.i} style={{
                        position: 'absolute',
                        left: `${p.xPos}%`,
                        top: `${y}%`,
                        fontSize: p.size,
                        transform: `translateX(-50%) rotate(${rot}deg) scale(${scale})`,
                        opacity: scale,
                    }}>
                        {p.emoji}
                    </div>
                );
            })}
        </AbsoluteFill>
    );
};

// =============================================================================
// MAIN COMPOSITION
// =============================================================================
export const TextOverlay: React.FC<TextOverlayProps> = ({
    text = "This is how you create engaging text animations",
    animationStyle = 'word-pop',
    stylePreset = 'tiktok-bold',
    textColor = '#FFFFFF',
    accentColor = '#FF2D55',
    fontSize = 72,
    fontFamily = '"Inter", "SF Pro Display", system-ui, sans-serif',
    textPosition = 'center',
    textAlign = 'center',
    backgroundType = 'transparent',
    showEmojis = false,
    transparentBg = true,
    bgColor = '#000000',
}) => {
    const frame = useCurrentFrame();
    const { fps, durationInFrames } = useVideoConfig();

    const textStyle = getTextStyle(stylePreset, textColor, accentColor, fontSize, fontFamily, textAlign);

    // Multi-line split
    const lines = text.split('\n').filter(line => line.trim().length > 0);
    const msPerLine = 30; // 1 second delay between lines roughly

    const containerOpacity = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: 'clamp' });
    const exitStart = durationInFrames - 15;
    const exitOpacity = interpolate(frame, [exitStart, durationInFrames], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const finalOpacity = Math.min(containerOpacity, exitOpacity);
    const showSubtitleBox = stylePreset === 'subtitle-box';

    let bgElement = null;
    if (backgroundType === 'cinematic') bgElement = <CinematicBackground primaryColor="#1a1a2e" secondaryColor="#16213e" />;
    if (backgroundType === 'neon') bgElement = <NeonBackground primaryColor="#3b0764" secondaryColor="#0f172a" />;
    if (backgroundType === 'corporate') bgElement = <CorporateBackground primaryColor="#0f172a" secondaryColor="#1e293b" />;
    if (backgroundType === 'minimal') bgElement = <MinimalBackground primaryColor="#f8fafc" secondaryColor="#e2e8f0" />;

    const justifyContentMap = { 'top': 'flex-start', 'center': 'center', 'bottom': 'flex-end' };
    const paddingMap = { 'top': '120px 60px', 'center': '40px 60px', 'bottom': '40px 60px 120px' };

    return (
        <AbsoluteFill style={{ backgroundColor: backgroundType === 'solid' ? bgColor : (transparentBg ? 'transparent' : bgColor) }}>
            {bgElement}

            {showEmojis && <EmojiLayer durationFrames={durationInFrames} />}

            <AbsoluteFill style={{ opacity: finalOpacity, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: justifyContentMap[textPosition], padding: paddingMap[textPosition] }}>
                <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: '20px', alignItems: textAlign === 'left' ? 'flex-start' : textAlign === 'right' ? 'flex-end' : 'center', width: '100%', maxWidth: '90%' }}>
                    {lines.map((lineText, lineIdx) => {
                        const words = lineText.split(/\s+/).filter(Boolean);
                        const baseDelayFrames = lineIdx * msPerLine;

                        return (
                            <div key={lineIdx} style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>
                                {showSubtitleBox && (
                                    <div style={{ position: 'absolute', inset: -10, backgroundColor: 'rgba(0, 0, 0, 0.75)', borderRadius: 12, backdropFilter: 'blur(4px)', opacity: frame > baseDelayFrames ? 1 : 0 }} />
                                )}
                                <div style={{ position: 'relative', zIndex: 2 }}>
                                    {animationStyle === 'typewriter' ? (
                                        <TypewriterText text={lineText} textStyle={{ ...textStyle, maxWidth: '100%' }} durationFrames={durationInFrames} accentColor={accentColor} baseDelayFrames={baseDelayFrames} />
                                    ) : (
                                        <div style={{ ...textStyle, maxWidth: '100%', display: 'flex', flexWrap: 'wrap', justifyContent: textAlign === 'left' ? 'flex-start' : textAlign === 'right' ? 'flex-end' : 'center', alignItems: 'center', gap: 0 }}>
                                            {words.map((word, i) => (
                                                <AnimatedWord key={i} word={word} index={i} totalWords={words.length} animationStyle={animationStyle} stylePreset={stylePreset} accentColor={accentColor} fps={fps} durationFrames={durationInFrames} baseDelayFrames={baseDelayFrames} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </AbsoluteFill>
        </AbsoluteFill>
    );
};
