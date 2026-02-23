import React, { useRef, useEffect } from 'react';
import { useCurrentFrame, useVideoConfig, AbsoluteFill, interpolate, spring, Easing } from 'remotion';
import type { TextOverlayProps } from '../types';

export const CanvasTextOverlay: React.FC<TextOverlayProps> = ({
    text = "",
    animationStyle = 'word-pop',
    stylePreset = 'tiktok-bold',
    textColor = '#FFFFFF',
    accentColor = '#FF2D55',
    fontSize = 72,
    fontFamily = '"Inter", sans-serif',
    textPosition = 'center',
    textAlign = 'center',
    wordTimings,
}) => {
    const frame = useCurrentFrame();
    const { fps, width, height, durationInFrames } = useVideoConfig();
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Clear canvas
        ctx.clearRect(0, 0, width, height);

        // Prep Text rendering
        const lines = text.split('\n').filter(Boolean);
        const msPerLine = 30; // ~1 sec delay

        ctx.textBaseline = 'middle';

        // Handle Y positioning
        let startY = height / 2;
        if (textPosition === 'top') startY = 150;
        if (textPosition === 'bottom') startY = height - 150;

        // Handle X positioning
        let startX = width / 2;
        if (textAlign === 'left') startX = 100;
        if (textAlign === 'right') startX = width - 100;

        // Strip CSS from fontFamily string to render in Canvas
        const cleanFont = fontFamily.split(',')[0].replace(/"/g, '').replace(/'/g, '');
        ctx.font = `800 ${fontSize}px ${cleanFont}`;

        lines.forEach((line, lineIdx) => {
            const words = line.split(/\s+/).filter(Boolean);
            const baseDelayFrames = lineIdx * msPerLine;

            // Layout measuring
            const spaceWidth = ctx.measureText(" ").width;
            let currentX = startX;

            if (textAlign === 'center') {
                const totalWidth = words.reduce((acc, w) => acc + ctx.measureText(w).width, 0) + (words.length - 1) * spaceWidth;
                currentX = (width - totalWidth) / 2;
            } else if (textAlign === 'right') {
                const totalWidth = words.reduce((acc, w) => acc + ctx.measureText(w).width, 0) + (words.length - 1) * spaceWidth;
                currentX = width - 100 - totalWidth;
            }

            words.forEach((word, wordIdx) => {
                let wordDelay = 0;
                let activeFrame = 0;
                let isActive = false;

                // Sync logic: Audio vs Sequential
                if (wordTimings && wordTimings.length > 0) {
                    // Match word sequence to timing array (simplified 1:1 map for demo)
                    const flatIdx = lines.slice(0, lineIdx).reduce((acc, l) => acc + l.split(/\s+/).length, 0) + wordIdx;
                    const timing = wordTimings[flatIdx];
                    if (timing) {
                        wordDelay = timing.startFrame;
                        activeFrame = Math.max(0, frame - wordDelay);
                        isActive = frame >= wordDelay;
                    }
                } else {
                    wordDelay = baseDelayFrames + Math.floor((wordIdx / words.length) * Math.min(60, durationInFrames * 0.5));
                    activeFrame = Math.max(0, frame - wordDelay);
                    isActive = frame >= wordDelay;
                }

                if (!isActive && animationStyle !== 'typewriter') {
                    currentX += ctx.measureText(word).width + spaceWidth;
                    return;
                }

                ctx.save();

                // Base metrics
                const wWidth = ctx.measureText(word).width;
                const centerX = currentX + wWidth / 2;
                const centerY = startY + (lineIdx * (fontSize * 1.5));

                // Setup Animation (Word Pop as default fallback for engine proxy)
                let sLine = 1;
                let yOffset = 0;
                let alpha = 1;

                if (animationStyle === 'word-pop') {
                    sLine = spring({ frame: activeFrame, fps, config: { damping: 8, stiffness: 200 } });
                    alpha = sLine;
                } else if (animationStyle === 'slide-up') {
                    const p = interpolate(activeFrame, [0, 12], [0, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.ease) });
                    yOffset = interpolate(p, [0, 1], [40, 0]);
                    alpha = p;
                }

                // Global out alpha
                const containerOpacity = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: 'clamp' });
                const exitStart = durationInFrames - 15;
                const exitOpacity = interpolate(frame, [exitStart, durationInFrames], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
                ctx.globalAlpha = Math.min(containerOpacity, exitOpacity) * alpha;

                // Apply transforms
                ctx.translate(centerX, centerY + yOffset);
                ctx.scale(sLine, sLine);
                ctx.translate(-centerX, -centerY - yOffset);

                // Set styles
                ctx.fillStyle = textColor;

                if (stylePreset === 'tiktok-bold') {
                    ctx.lineWidth = Math.max(2, fontSize / 30);
                    ctx.strokeStyle = '#000000';
                    ctx.strokeText(word, currentX, centerY);

                    ctx.shadowColor = 'rgba(0,0,0,0.5)';
                    ctx.shadowBlur = 8;
                    ctx.shadowOffsetY = 4;
                } else if (stylePreset === 'neon-glow') {
                    ctx.shadowColor = accentColor;
                    ctx.shadowBlur = 20;
                }

                // Draw Text
                ctx.fillText(word, currentX, centerY);

                ctx.restore();

                currentX += wWidth + spaceWidth;
            });
        });

    }, [frame, fps, width, height, text, animationStyle, stylePreset, textColor, accentColor, fontSize, fontFamily, textPosition, textAlign, durationInFrames, wordTimings]);

    return (
        <AbsoluteFill style={{ zIndex: 10 }}>
            <canvas ref={canvasRef} width={width} height={height} style={{ width: '100%', height: '100%' }} />
        </AbsoluteFill>
    );
};
