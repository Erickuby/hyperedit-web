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
export interface JobSearchCTAProps {
    dayNumber?: number;
    totalDays?: number;
    challengeName?: string;
    accentColor?: string;
}

// =============================================================================
// CONSTANTS
// =============================================================================
const FONT = 'Inter, system-ui, sans-serif';

// =============================================================================
// ORBITING RING (decorative 3D feel)
// =============================================================================
const OrbitRing: React.FC<{ frame: number; radius: number; speed: number; color: string; opacity: number }> = ({
    frame, radius, speed, color, opacity,
}) => {
    const angle = (frame * speed * Math.PI) / 180;
    return (
        <div style={{
            position: 'absolute',
            top: '42%', left: '50%',
            width: radius * 2, height: radius * 2,
            marginLeft: -radius, marginTop: -radius,
            border: `1px solid ${color}`,
            borderRadius: '50%',
            opacity,
            transform: `rotateX(70deg) rotateZ(${angle}rad)`,
        }} />
    );
};

// =============================================================================
// MAIN COMPOSITION (9:16 | 8 seconds = 240 frames @ 30fps)
// Script section: "Day 7 of my 30-Day AI Job Upgrade Challenge"
// =============================================================================
export const JobSearchCTA: React.FC<JobSearchCTAProps> = ({
    dayNumber    = 7,
    totalDays    = 30,
    challengeName = 'AI Job Upgrade Challenge',
    accentColor  = '#6366F1',
}) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // Pulsing aura
    const aura = 0.55 + Math.sin(frame * 0.07) * 0.25;

    // Day badge — 3D spin on Y axis (like a coin flip)
    const badgeSpin    = spring({ frame, fps, config: { damping: 14, stiffness: 65 } });
    const badgeRotateY = interpolate(badgeSpin, [0, 1], [180, 0]);
    const badgeScale   = interpolate(badgeSpin, [0, 1], [0.5, 1]);
    const badgeOpacity = interpolate(frame, [0, 22], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

    // "of 30" — slides up
    const of30Progress = spring({ frame: frame - 45, fps, config: { damping: 20, stiffness: 100 } });
    const of30Y        = interpolate(of30Progress, [0, 1], [40, 0]);
    const of30Opacity  = interpolate(frame, [45, 65], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

    // Challenge pill — rises from below
    const pillProgress = spring({ frame: frame - 75, fps, config: { damping: 18, stiffness: 80 } });
    const pillY        = interpolate(pillProgress, [0, 1], [60, 0]);
    const pillOpacity  = interpolate(frame, [75, 96], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

    // CTA text pulse
    const ctaOpacity = interpolate(frame, [115, 138], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const ctaPulse   = 1 + Math.sin(frame * 0.13) * 0.018;

    // Shine sweep across badge
    const shineProgress = interpolate(frame, [20, 80], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const shineX = interpolate(shineProgress, [0, 1], [-200, 600]);

    return (
        <AbsoluteFill style={{
            background: 'linear-gradient(180deg, #03030F 0%, #0A0A25 40%, #050510 100%)',
            fontFamily: FONT,
            overflow: 'hidden',
        }}>
            {/* Aura glow */}
            <div style={{
                position: 'absolute', top: '42%', left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 1400, height: 1400, borderRadius: '50%',
                background: `radial-gradient(circle, ${accentColor}24 0%, transparent 60%)`,
                opacity: aura,
            }} />

            {/* Decorative orbit rings */}
            <OrbitRing frame={frame} radius={420} speed={0.25}  color={`${accentColor}30`} opacity={1} />
            <OrbitRing frame={frame} radius={560} speed={-0.18} color={`${accentColor}18`} opacity={1} />
            <OrbitRing frame={frame} radius={680} speed={0.12}  color={`${accentColor}10`} opacity={1} />

            {/* ── Content ── */}
            <div style={{
                position: 'absolute', inset: 0,
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                gap: 52, padding: '0 68px',
            }}>

                {/* Day badge — 3D coin-flip in */}
                <div style={{ perspective: '1100px' }}>
                    <div style={{
                        transform: `rotateY(${badgeRotateY}deg) scale(${badgeScale})`,
                        opacity: badgeOpacity,
                        transformOrigin: 'center center',
                    }}>
                        <div style={{
                            background: `linear-gradient(145deg, ${accentColor} 0%, ${accentColor}BB 60%, ${accentColor}EE 100%)`,
                            borderRadius: 44,
                            padding: '56px 88px',
                            textAlign: 'center',
                            boxShadow: [
                                `0 50px 100px ${accentColor}55`,
                                '0 10px 40px rgba(0,0,0,0.75)',
                                'inset 0 1px 0 rgba(255,255,255,0.25)',
                                'inset 0 -3px 0 rgba(0,0,0,0.25)',
                            ].join(', '),
                            position: 'relative',
                            overflow: 'hidden',
                        }}>
                            {/* Shine sweep */}
                            <div style={{
                                position: 'absolute', top: 0, bottom: 0,
                                left: shineX, width: 160,
                                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)',
                                transform: 'skewX(-15deg)',
                                pointerEvents: 'none',
                            }} />

                            <div style={{
                                fontSize: 32, fontWeight: 700,
                                color: 'rgba(255,255,255,0.72)',
                                letterSpacing: 10, textTransform: 'uppercase',
                                marginBottom: 6,
                            }}>
                                DAY
                            </div>
                            <div style={{
                                fontSize: 210, fontWeight: 900,
                                color: '#FFFFFF', lineHeight: 0.88,
                                textShadow: '0 8px 0 rgba(0,0,0,0.28), 0 0 80px rgba(255,255,255,0.18)',
                            }}>
                                {dayNumber}
                            </div>
                        </div>
                    </div>
                </div>

                {/* "of 30" */}
                <div style={{
                    opacity: of30Opacity,
                    transform: `translateY(${of30Y}px)`,
                    textAlign: 'center',
                }}>
                    <span style={{ fontSize: 68, fontWeight: 600, color: 'rgba(255,255,255,0.65)' }}>
                        of{' '}
                    </span>
                    <span style={{
                        fontSize: 84, fontWeight: 900, color: '#FFFFFF',
                        textShadow: `0 0 36px ${accentColor}90`,
                    }}>
                        {totalDays}
                    </span>
                </div>

                {/* Challenge name pill */}
                <div style={{
                    opacity: pillOpacity,
                    transform: `translateY(${pillY}px)`,
                    textAlign: 'center',
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.09), rgba(255,255,255,0.03))',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: 28,
                    padding: '34px 64px',
                    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.09)',
                }}>
                    <div style={{
                        fontSize: 30, fontWeight: 600, color: accentColor,
                        letterSpacing: 5, textTransform: 'uppercase', marginBottom: 14,
                    }}>
                        30-Day Challenge
                    </div>
                    <div style={{
                        fontSize: 54, fontWeight: 800, color: '#FFFFFF', lineHeight: 1.2,
                    }}>
                        {challengeName}
                    </div>
                </div>

                {/* CTA prompt */}
                <div style={{
                    opacity: ctaOpacity,
                    transform: `scale(${ctaPulse})`,
                    textAlign: 'center',
                }}>
                    <span style={{
                        fontSize: 40, color: 'rgba(255,255,255,0.48)', fontStyle: 'italic',
                    }}>
                        Get the full process below 👇
                    </span>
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
