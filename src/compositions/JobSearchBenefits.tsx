import React from 'react';
import {
    useCurrentFrame,
    useVideoConfig,
    interpolate,
    spring,
    AbsoluteFill,
} from 'remotion';

// =============================================================================
// TYPES
// =============================================================================
export interface JobSearchBenefitsProps {
    accentColor?: string;
}

// =============================================================================
// CONSTANTS
// =============================================================================
const FONT = 'Inter, system-ui, sans-serif';

const BENEFITS = [
    {
        icon: '⚡',
        title: 'Saves Time',
        desc: 'Stop hunting through tabs and emails',
        color: '#F59E0B',
    },
    {
        icon: '🧘',
        title: 'Reduces Stress',
        desc: 'Everything organised in one place',
        color: '#10B981',
    },
    {
        icon: '🎯',
        title: 'Apply Smarter',
        desc: 'Strategic, focused, and effective',
        color: '#6366F1',
    },
];

// =============================================================================
// MAIN COMPOSITION (9:16 | 8 seconds = 240 frames @ 30fps)
// Script section: "saves time, reduces stress, and helps you apply smarter"
// =============================================================================
export const JobSearchBenefits: React.FC<JobSearchBenefitsProps> = ({
    accentColor = '#6366F1',
}) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // Pulsing glow
    const glow = 0.7 + Math.sin(frame * 0.06) * 0.2;

    // Title drop-in
    const titleProgress = spring({ frame, fps, config: { damping: 18, stiffness: 80 } });
    const titleY       = interpolate(titleProgress, [0, 1], [70, 0]);
    const titleOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

    return (
        <AbsoluteFill style={{
            background: 'linear-gradient(180deg, #050510 0%, #0B0B26 50%, #050510 100%)',
            fontFamily: FONT,
            overflow: 'hidden',
        }}>
            {/* Radial glow */}
            <div style={{
                position: 'absolute', top: '40%', left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 1300, height: 1300, borderRadius: '50%',
                background: `radial-gradient(circle, ${accentColor}1C 0%, transparent 65%)`,
                opacity: glow,
            }} />

            {/* ── Content ── */}
            <div style={{
                position: 'absolute', inset: 0,
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                padding: '0 68px', gap: 56,
            }}>

                {/* Header */}
                <div style={{
                    textAlign: 'center',
                    opacity: titleOpacity,
                    transform: `translateY(${titleY}px)`,
                }}>
                    <div style={{
                        fontSize: 28, fontWeight: 700, color: accentColor,
                        letterSpacing: 8, textTransform: 'uppercase', marginBottom: 18,
                    }}>
                        This system will
                    </div>
                    <h1 style={{
                        fontSize: 90, fontWeight: 900, color: '#FFFFFF',
                        margin: 0, lineHeight: 1.1,
                        textShadow: '0 4px 32px rgba(0,0,0,0.55)',
                    }}>
                        Change How You Apply
                    </h1>
                </div>

                {/* Benefit cards — slide in from left with 3D tilt */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 34, width: '100%' }}>
                    {BENEFITS.map((b, i) => {
                        const start = 38 + i * 38;
                        const cardProgress = spring({
                            frame: frame - start,
                            fps,
                            config: { damping: 18, stiffness: 80 },
                        });
                        const cardX        = interpolate(cardProgress, [0, 1], [-560, 0]);
                        const cardRotateY  = interpolate(cardProgress, [0, 1], [-18, 0]);
                        const cardOpacity  = interpolate(frame, [start, start + 18], [0, 1], {
                            extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
                        });
                        const iconBounce   = spring({ frame: frame - start - 18, fps, config: { damping: 12, stiffness: 180 } });
                        const iconScale    = interpolate(iconBounce, [0, 1], [0.3, 1]);

                        return (
                            <div
                                key={i}
                                style={{
                                    transform: `translateX(${cardX}px)`,
                                    opacity: cardOpacity,
                                    perspective: '900px',
                                }}
                            >
                                <div style={{
                                    transform: `rotateY(${cardRotateY}deg)`,
                                    background: 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.025) 100%)',
                                    border: `2px solid ${b.color}40`,
                                    borderRadius: 32,
                                    padding: '46px 52px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 42,
                                    boxShadow: [
                                        '0 24px 56px rgba(0,0,0,0.45)',
                                        'inset 0 1px 0 rgba(255,255,255,0.1)',
                                        `0 0 50px ${b.color}18`,
                                    ].join(', '),
                                    position: 'relative',
                                    overflow: 'hidden',
                                }}>
                                    {/* Left accent bar */}
                                    <div style={{
                                        position: 'absolute', left: 0, top: 0, bottom: 0,
                                        width: 7,
                                        background: `linear-gradient(180deg, ${b.color} 0%, ${b.color}88 100%)`,
                                        borderRadius: '32px 0 0 32px',
                                    }} />

                                    {/* Icon */}
                                    <span style={{
                                        fontSize: 82,
                                        transform: `scale(${iconScale})`,
                                        display: 'block',
                                        flexShrink: 0,
                                        filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.4))',
                                    }}>
                                        {b.icon}
                                    </span>

                                    {/* Text */}
                                    <div>
                                        <div style={{
                                            fontSize: 58, fontWeight: 800, color: '#FFFFFF', marginBottom: 10,
                                            lineHeight: 1.1,
                                        }}>
                                            {b.title}
                                        </div>
                                        <div style={{
                                            fontSize: 34, color: 'rgba(255,255,255,0.55)', lineHeight: 1.4,
                                        }}>
                                            {b.desc}
                                        </div>
                                    </div>

                                    {/* Corner glow */}
                                    <div style={{
                                        position: 'absolute', bottom: -60, right: -60,
                                        width: 200, height: 200, borderRadius: '50%',
                                        background: `radial-gradient(circle, ${b.color}22 0%, transparent 70%)`,
                                        pointerEvents: 'none',
                                    }} />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Scanline */}
            <div style={{
                position: 'absolute', inset: 0,
                background: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.015) 3px, rgba(0,0,0,0.015) 4px)',
                pointerEvents: 'none',
            }} />
        </AbsoluteFill>
    );
};
