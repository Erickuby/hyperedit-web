import React from 'react';
import {
    useCurrentFrame,
    useVideoConfig,
    interpolate,
    spring,
    Easing,
    AbsoluteFill,
    random,
} from 'remotion';

// =============================================================================
// TYPES
// =============================================================================
export interface JobSearchHookProps {
    accentColor?: string;
    title?: string;
}

// =============================================================================
// CONSTANTS
// =============================================================================
const W = 1080;
const H = 1920;
const FONT = 'Inter, system-ui, sans-serif';

// =============================================================================
// FLOATING PARTICLES
// =============================================================================
const FloatingParticles: React.FC<{ frame: number; color: string }> = ({ frame, color }) => {
    const count = 40;
    return (
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            {Array.from({ length: count }, (_, i) => {
                const x = random(`px${i}`) * W;
                const baseY = random(`py${i}`) * H;
                const speed = random(`pspd${i}`) * 0.8 + 0.3;
                const size = random(`psz${i}`) * 5 + 2;
                const opacity = random(`pop${i}`) * 0.5 + 0.2;
                const y = ((baseY - frame * speed) % H + H) % H;
                const fadeY = interpolate(y, [0, H * 0.1, H * 0.9, H], [0, 1, 1, 0], {
                    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
                });
                return (
                    <div
                        key={i}
                        style={{
                            position: 'absolute',
                            left: x,
                            top: y,
                            width: size,
                            height: size,
                            borderRadius: '50%',
                            backgroundColor: color,
                            opacity: opacity * fadeY,
                            boxShadow: `0 0 ${size * 3}px ${color}80`,
                        }}
                    />
                );
            })}
        </div>
    );
};

// =============================================================================
// PERSPECTIVE GRID
// =============================================================================
const PerspectiveGrid: React.FC<{ frame: number; color: string }> = ({ frame, color }) => {
    const vpX = W / 2;
    const vpY = H * 0.62;
    const scrollOffset = (frame * 4) % 120;

    const lines: React.ReactNode[] = [];

    // Radial lines from vanishing point
    const numRadial = 18;
    for (let i = 0; i <= numRadial; i++) {
        const t = i / numRadial;
        const endX = t * W;
        lines.push(
            <line
                key={`r${i}`}
                x1={vpX} y1={vpY}
                x2={endX} y2={H + 50}
                stroke={color}
                strokeWidth="0.8"
                opacity="0.18"
            />
        );
    }

    // Horizontal perspective lines scrolling toward viewer
    for (let i = 0; i < 16; i++) {
        const t = Math.pow(i / 15, 1.6);
        const baseY = vpY + t * (H + 100 - vpY);
        const y = ((baseY - vpY + scrollOffset * (0.5 + t)) % (H - vpY + 100)) + vpY;
        if (y >= vpY && y < H + 20) {
            const lerpFactor = (y - vpY) / (H + 100 - vpY);
            const xLeft = vpX * (1 - lerpFactor);
            const xRight = vpX + (W - vpX) * lerpFactor;
            lines.push(
                <line
                    key={`h${i}`}
                    x1={xLeft} y1={y}
                    x2={xRight} y2={y}
                    stroke={color}
                    strokeWidth="0.8"
                    opacity={0.15 * lerpFactor}
                />
            );
        }
    }

    return (
        <svg
            style={{ position: 'absolute', inset: 0 }}
            width={W} height={H}
            viewBox={`0 0 ${W} ${H}`}
        >
            {lines}
        </svg>
    );
};

// =============================================================================
// MAIN COMPOSITION  (9:16 | 8 seconds = 240 frames @ 30fps)
// Script section: "What if AI could build your entire job search system while you watched?"
// =============================================================================
export const JobSearchHook: React.FC<JobSearchHookProps> = ({
    accentColor = '#6366F1',
    title = 'What if AI could build your entire job search system?',
}) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // Background fade in
    const bgOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

    // Pulsing center glow
    const glow = 0.8 + Math.sin(frame * 0.05) * 0.2;

    // "AI AGENT" badge — 3D flip in on X axis
    const badgeProgress = spring({ frame, fps, config: { damping: 16, stiffness: 80 } });
    const badgeRotateX = interpolate(badgeProgress, [0, 1], [-90, 0]);
    const badgeOpacity = interpolate(frame, [0, 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

    // Main question — word-by-word reveal
    const words = title.split(' ');

    // "While you watched." punch in
    const punchProgress = spring({ frame: frame - 150, fps, config: { damping: 20, stiffness: 200 } });
    const punchScale = interpolate(punchProgress, [0, 1], [0.3, 1]);
    const punchOpacity = interpolate(frame, [150, 165], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

    return (
        <AbsoluteFill style={{
            background: 'linear-gradient(180deg, #03030F 0%, #0A0A25 35%, #080820 70%, #050510 100%)',
            fontFamily: FONT,
            overflow: 'hidden',
            opacity: bgOpacity,
        }}>
            {/* Central radial glow */}
            <div style={{
                position: 'absolute',
                top: '44%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 1100,
                height: 1100,
                borderRadius: '50%',
                background: `radial-gradient(circle, ${accentColor}28 0%, transparent 65%)`,
                opacity: glow,
            }} />

            {/* Perspective floor grid */}
            <PerspectiveGrid frame={frame} color={accentColor} />

            {/* Ascending particles */}
            <FloatingParticles frame={frame} color={accentColor} />

            {/* ── Main content ── */}
            <div style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0 80px',
                gap: 72,
            }}>

                {/* AI AGENT badge with 3D rotateX flip */}
                <div style={{ perspective: '900px' }}>
                    <div style={{
                        transform: `rotateX(${badgeRotateX}deg)`,
                        opacity: badgeOpacity,
                        transformOrigin: 'center top',
                        background: `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}CC 100%)`,
                        padding: '20px 64px',
                        borderRadius: 100,
                        boxShadow: `0 30px 60px ${accentColor}55, 0 8px 24px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.25)`,
                    }}>
                        <span style={{
                            fontSize: 52,
                            fontWeight: 900,
                            color: '#FFFFFF',
                            letterSpacing: 10,
                            textTransform: 'uppercase',
                        }}>
                            AI AGENT
                        </span>
                    </div>
                </div>

                {/* Question — word-by-word drop in */}
                <h1 style={{
                    fontSize: 86,
                    fontWeight: 800,
                    color: '#FFFFFF',
                    textAlign: 'center',
                    lineHeight: 1.18,
                    margin: 0,
                    textShadow: '0 6px 32px rgba(0,0,0,0.7)',
                }}>
                    {words.map((word, i) => {
                        const wordOpacity = interpolate(
                            frame, [28 + i * 8, 44 + i * 8], [0, 1],
                            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }
                        );
                        const wordY = interpolate(
                            frame, [28 + i * 8, 44 + i * 8], [44, 0],
                            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }
                        );
                        const isAI = word === 'AI';
                        return (
                            <span
                                key={i}
                                style={{
                                    display: 'inline-block',
                                    opacity: wordOpacity,
                                    transform: `translateY(${wordY}px)`,
                                    marginRight: '0.28em',
                                    color: isAI ? accentColor : '#FFFFFF',
                                    textShadow: isAI ? `0 0 40px ${accentColor}` : '0 6px 32px rgba(0,0,0,0.7)',
                                }}
                            >
                                {word}
                            </span>
                        );
                    })}
                </h1>

                {/* "While you watched." — punch in */}
                <div style={{
                    opacity: punchOpacity,
                    transform: `scale(${punchScale})`,
                    textAlign: 'center',
                }}>
                    <span style={{
                        fontSize: 58,
                        fontWeight: 900,
                        color: accentColor,
                        letterSpacing: 8,
                        textTransform: 'uppercase',
                        textShadow: `0 0 50px ${accentColor}90, 0 0 100px ${accentColor}40`,
                    }}>
                        While You Watched.
                    </span>
                </div>
            </div>

            {/* Cinematic scanline overlay */}
            <div style={{
                position: 'absolute', inset: 0,
                background: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.02) 3px, rgba(0,0,0,0.02) 4px)',
                pointerEvents: 'none',
            }} />
        </AbsoluteFill>
    );
};
