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
export interface JobSearchStepsProps {
    accentColor?: string;
}

// =============================================================================
// CONSTANTS
// =============================================================================
const W = 1080;
const H = 1920;
const FONT = 'Inter, system-ui, sans-serif';

const INTRO_DURATION = 65;  // frames for "7 STEPS" title
const STEP_DURATION  = 95;  // frames per step (≈ 3.2 s each)
// Total: 65 + 7×95 = 730 frames ≈ 24.3 seconds

const STEPS = [
    { num: 1, icon: '🎯', title: 'Target Role\nDashboard',   desc: 'Track the jobs you actually want',      color: '#6366F1' },
    { num: 2, icon: '📊', title: 'Application\nTracker',     desc: "Know exactly what you've applied for",  color: '#3B82F6' },
    { num: 3, icon: '📅', title: 'Follow-up\nDate',          desc: 'So nothing gets forgotten',             color: '#10B981' },
    { num: 4, icon: '📋', title: 'Weekly\nAction Plan',      desc: 'Know exactly what to do next',          color: '#F59E0B' },
    { num: 5, icon: '💡', title: 'Prompt\nLibrary',          desc: 'Every great AI prompt in one place',    color: '#8B5CF6' },
    { num: 6, icon: '📄', title: 'CV & Cover\nLetter',       desc: 'Keep everything organised',             color: '#EC4899' },
    { num: 7, icon: '📝', title: 'Notes\nSection',           desc: 'Interview prep and feedback',           color: '#14B8A6' },
];

// =============================================================================
// BACKGROUND PARTICLES (subtle)
// =============================================================================
const BgParticles: React.FC<{ frame: number; color: string }> = ({ frame, color }) => (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {Array.from({ length: 25 }, (_, i) => {
            const x    = random(`bx${i}`) * W;
            const baseY = random(`by${i}`) * H;
            const speed = random(`bs${i}`) * 0.5 + 0.2;
            const size  = random(`bz${i}`) * 4 + 1.5;
            const y = ((baseY - frame * speed) % H + H) % H;
            return (
                <div key={i} style={{
                    position: 'absolute', left: x, top: y,
                    width: size, height: size, borderRadius: '50%',
                    backgroundColor: color, opacity: 0.15,
                    boxShadow: `0 0 ${size * 4}px ${color}60`,
                }} />
            );
        })}
    </div>
);

// =============================================================================
// INTRO SCENE — "7 STEPS" with 3D extruded number
// =============================================================================
const IntroScene: React.FC<{ frame: number; accentColor: string; fadeOut: number }> = ({
    frame, accentColor, fadeOut,
}) => {
    const { fps } = useVideoConfig();

    const sevenProgress = spring({ frame, fps, config: { damping: 14, stiffness: 70 } });
    const sevenY = interpolate(sevenProgress, [0, 1], [-280, 0]);
    const sevenOpacity = interpolate(frame, [0, 22], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

    const stepsProgress = spring({ frame: frame - 22, fps, config: { damping: 20, stiffness: 100 } });
    const stepsScale = interpolate(stepsProgress, [0, 1], [0.4, 1]);
    const stepsOpacity = interpolate(frame, [22, 45], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

    const subOpacity = interpolate(frame, [38, 58], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

    // Extrusion: stack of offset text-shadows
    const extrude = Array.from({ length: 18 }, (_, i) =>
        `${i + 1}px ${i + 1}px 0 ${accentColor}${Math.max(0x30, 0xCC - i * 8).toString(16).padStart(2, '0')}`
    ).join(', ');

    return (
        <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            opacity: fadeOut,
        }}>
            {/* 3D extruded "7" */}
            <div style={{
                transform: `translateY(${sevenY}px)`,
                opacity: sevenOpacity,
                lineHeight: 1,
            }}>
                <span style={{
                    fontSize: 380,
                    fontWeight: 900,
                    color: accentColor,
                    display: 'block',
                    lineHeight: 0.9,
                    textShadow: extrude + `, 0 0 120px ${accentColor}50`,
                }}>
                    7
                </span>
            </div>

            {/* "STEPS" */}
            <div style={{
                transform: `scale(${stepsScale})`,
                opacity: stepsOpacity,
                textAlign: 'center',
                marginTop: -20,
            }}>
                <span style={{
                    fontSize: 108,
                    fontWeight: 900,
                    color: '#FFFFFF',
                    letterSpacing: 28,
                    textTransform: 'uppercase',
                    textShadow: '0 4px 40px rgba(0,0,0,0.6)',
                    display: 'block',
                }}>
                    STEPS
                </span>
                <div style={{
                    fontSize: 36,
                    color: 'rgba(255,255,255,0.45)',
                    letterSpacing: 6,
                    marginTop: 20,
                    opacity: subOpacity,
                    textTransform: 'uppercase',
                }}>
                    Built into the system
                </div>
            </div>
        </div>
    );
};

// =============================================================================
// STEP CARD (3D flip-in → hold → slide-off)
// =============================================================================
const StepCard: React.FC<{
    step: typeof STEPS[0];
    localFrame: number;
    fps: number;
}> = ({ step, localFrame, fps }) => {

    // Entry: 3D flip in from left side (rotateY: -90 → 0)
    const entryProgress = spring({ frame: localFrame, fps, config: { damping: 18, stiffness: 85 } });
    const entryRotateY  = interpolate(entryProgress, [0, 1], [-90, 0]);
    const entryOpacity  = interpolate(localFrame, [0, 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

    // Exit: slide off to the right + slight forward tilt
    const exitProgress    = interpolate(localFrame, [STEP_DURATION - 28, STEP_DURATION], [0, 1], {
        extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
        easing: Easing.in(Easing.cubic),
    });
    const exitTranslateX  = interpolate(exitProgress, [0, 1], [0, 1500]);
    const exitRotateY     = interpolate(exitProgress, [0, 1], [0, 45]);
    const exitOpacity     = interpolate(exitProgress, [0.55, 1], [1, 0]);

    // Icon scale bounce
    const iconBounce = spring({ frame: localFrame - 20, fps, config: { damping: 12, stiffness: 160 } });
    const iconScale  = interpolate(iconBounce, [0, 1], [0.4, 1]);

    return (
        <div style={{ perspective: '1400px', width: '100%' }}>
            <div style={{
                transform: `rotateY(${entryRotateY + exitRotateY}deg) translateX(${exitTranslateX}px)`,
                opacity: Math.min(entryOpacity, exitOpacity),
                transformOrigin: 'center center',
            }}>
                {/* Card */}
                <div style={{
                    background: 'linear-gradient(145deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 100%)',
                    border: `2px solid ${step.color}45`,
                    borderRadius: 44,
                    padding: '72px 68px 68px',
                    boxShadow: [
                        '0 50px 100px rgba(0,0,0,0.65)',
                        '0 0 0 1px rgba(255,255,255,0.04)',
                        'inset 0 1px 0 rgba(255,255,255,0.12)',
                        `0 0 80px ${step.color}22`,
                    ].join(', '),
                    position: 'relative',
                    overflow: 'hidden',
                }}>

                    {/* Corner shimmer blob */}
                    <div style={{
                        position: 'absolute', top: -120, right: -120,
                        width: 500, height: 500, borderRadius: '50%',
                        background: `radial-gradient(circle, ${step.color}28 0%, transparent 65%)`,
                        pointerEvents: 'none',
                    }} />

                    {/* Step number badge (top-right) */}
                    <div style={{
                        position: 'absolute', top: 56, right: 60,
                        width: 96, height: 96, borderRadius: '50%',
                        background: step.color,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: `0 12px 36px ${step.color}55, 0 4px 12px rgba(0,0,0,0.5)`,
                    }}>
                        <span style={{ fontSize: 50, fontWeight: 900, color: '#FFF', lineHeight: 1 }}>
                            {step.num}
                        </span>
                    </div>

                    {/* Step label */}
                    <div style={{
                        fontSize: 26, fontWeight: 700, color: step.color,
                        textTransform: 'uppercase', letterSpacing: 8, marginBottom: 36,
                    }}>
                        STEP {step.num} OF 7
                    </div>

                    {/* Icon with bounce */}
                    <div style={{
                        fontSize: 130,
                        transform: `scale(${iconScale})`,
                        display: 'block',
                        marginBottom: 36,
                        filter: 'drop-shadow(0 12px 24px rgba(0,0,0,0.5))',
                    }}>
                        {step.icon}
                    </div>

                    {/* Title (supports newlines) */}
                    <h2 style={{
                        fontSize: 74,
                        fontWeight: 800,
                        color: '#FFFFFF',
                        margin: '0 0 28px',
                        lineHeight: 1.12,
                        whiteSpace: 'pre-line',
                        textShadow: '0 4px 24px rgba(0,0,0,0.5)',
                    }}>
                        {step.title}
                    </h2>

                    {/* Description */}
                    <p style={{
                        fontSize: 40,
                        color: 'rgba(255,255,255,0.6)',
                        margin: 0,
                        lineHeight: 1.45,
                    }}>
                        {step.desc}
                    </p>

                    {/* Progress dots */}
                    <div style={{ display: 'flex', gap: 14, marginTop: 56 }}>
                        {STEPS.map((_, dotI) => (
                            <div key={dotI} style={{
                                width: dotI === step.num - 1 ? 52 : 14,
                                height: 14,
                                borderRadius: 7,
                                backgroundColor: dotI === step.num - 1 ? step.color : 'rgba(255,255,255,0.18)',
                            }} />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

// =============================================================================
// MAIN COMPOSITION (9:16 | ~24 seconds = 730 frames @ 30fps)
// Script section: "Here are the 7 steps it built into the system" + Steps 1-7
// =============================================================================
export const JobSearchSteps: React.FC<JobSearchStepsProps> = ({
    accentColor = '#6366F1',
}) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    const stepFrame = frame - INTRO_DURATION;
    const currentStepIndex = Math.min(Math.max(Math.floor(stepFrame / STEP_DURATION), 0), 6);
    const showSteps = frame >= INTRO_DURATION;
    const currentColor = showSteps ? STEPS[currentStepIndex].color : accentColor;

    // Intro fade-out
    const introFadeOut = interpolate(frame, [INTRO_DURATION - 15, INTRO_DURATION], [1, 0], {
        extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
    });

    return (
        <AbsoluteFill style={{
            background: 'linear-gradient(180deg, #050510 0%, #0A0A25 50%, #050510 100%)',
            fontFamily: FONT,
            overflow: 'hidden',
        }}>
            {/* Dynamic colour glow (changes per step) */}
            <div style={{
                position: 'absolute', top: '50%', left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 1400, height: 1400, borderRadius: '50%',
                background: `radial-gradient(circle, ${currentColor}1E 0%, transparent 65%)`,
                transition: 'background 0.4s',
            }} />

            <BgParticles frame={frame} color={currentColor} />

            {/* Intro title */}
            {frame < INTRO_DURATION + 5 && (
                <IntroScene frame={frame} accentColor={accentColor} fadeOut={introFadeOut} />
            )}

            {/* Step cards */}
            {showSteps && STEPS.map((step, i) => {
                const localFrame = stepFrame - i * STEP_DURATION;
                if (localFrame < -12 || localFrame > STEP_DURATION + 12) return null;
                return (
                    <div key={i} style={{
                        position: 'absolute', inset: 0,
                        display: 'flex', flexDirection: 'column',
                        alignItems: 'center', justifyContent: 'center',
                        padding: '0 56px',
                    }}>
                        <StepCard step={step} localFrame={localFrame} fps={fps} />
                    </div>
                );
            })}

            {/* Scanline */}
            <div style={{
                position: 'absolute', inset: 0,
                background: 'repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.015) 3px, rgba(0,0,0,0.015) 4px)',
                pointerEvents: 'none',
            }} />
        </AbsoluteFill>
    );
};
