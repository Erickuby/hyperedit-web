import React from 'react';
import {
    useCurrentFrame,
    useVideoConfig,
    interpolate,
    Easing,
    AbsoluteFill,
} from 'remotion';

// =============================================================================
// TYPES
// =============================================================================
export interface PollOption {
    text: string;
    percentage: number;
    color: string;
}

export interface PollResultsProps {
    question?: string;
    options?: PollOption[];
    totalVotes?: number;
    revealStyle?: 'sequential' | 'simultaneous';
    accentColor?: string;
}

// =============================================================================
// CONSTANTS
// =============================================================================
const COLORS = {
    primary: '#18181B',
    secondary: '#71717A',
    accent: '#3B82F6',
    background: '#FAFAFA',
    barBackground: '#E4E4E7',
    highlight: '#22C55E',
};

const FONT = 'Inter, system-ui, sans-serif';

const EASE = {
    out: Easing.bezier(0.33, 1, 0.68, 1),
    overshoot: Easing.bezier(0.34, 1.56, 0.64, 1),
    barGrow: Easing.bezier(0.22, 1, 0.36, 1),
};

const DEFAULT_OPTIONS: PollOption[] = [
    { text: 'TypeScript', percentage: 42, color: '#3178C6' },
    { text: 'Python', percentage: 31, color: '#3776AB' },
    { text: 'Rust', percentage: 18, color: '#DEA584' },
    { text: 'Go', percentage: 9, color: '#00ADD8' },
];

// =============================================================================
// POLL BAR
// =============================================================================
const PollBar: React.FC<{
    option: PollOption;
    index: number;
    isWinner: boolean;
    revealStyle: string;
    totalVotes: number;
}> = ({ option, index, isWinner, revealStyle, totalVotes }) => {
    const frame = useCurrentFrame();
    const { } = useVideoConfig();

    const barRevealStart = revealStyle === 'sequential' ? 60 + index * 20 : 60;
    const barRevealEnd = barRevealStart + 45;

    // Entry slide
    const entryStart = 45 + index * 8;
    const entryProgress = interpolate(frame, [entryStart, entryStart + 20], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: EASE.out,
    });
    const slideX = interpolate(entryProgress, [0, 1], [-50, 0]);

    // Bar growth
    const barProgress = interpolate(frame, [barRevealStart, barRevealEnd], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: EASE.barGrow,
    });
    const barWidth = barProgress * option.percentage;
    const displayPct = Math.round(barProgress * option.percentage);

    // Votes
    const voteCount = Math.round((option.percentage / 100) * totalVotes);
    const displayVotes = Math.round(barProgress * voteCount);

    // Winner
    const pulseOpacity = isWinner
        ? interpolate(frame, [barRevealEnd + 15, barRevealEnd + 30, barRevealEnd + 45, barRevealEnd + 60], [0, 0.15, 0, 0.1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
        : 0;
    const badgeScale = isWinner
        ? interpolate(frame, [barRevealEnd + 10, barRevealEnd + 25], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.overshoot })
        : 0;

    return (
        <div style={{ position: 'relative', marginBottom: 24, opacity: entryProgress, transform: `translateX(${slideX}px)` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontFamily: FONT, fontSize: 28, fontWeight: 600, color: COLORS.primary }}>{option.text}</span>
                    {isWinner && (
                        <div style={{ background: COLORS.highlight, color: '#FFF', fontSize: 14, fontWeight: 700, fontFamily: FONT, padding: '4px 12px', borderRadius: 20, transform: `scale(${badgeScale})`, opacity: badgeScale }}>
                            WINNER
                        </div>
                    )}
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                    <span style={{ fontFamily: FONT, fontSize: 36, fontWeight: 700, color: option.color }}>{displayPct}%</span>
                    <span style={{ fontFamily: FONT, fontSize: 18, fontWeight: 500, color: COLORS.secondary }}>({displayVotes.toLocaleString()} votes)</span>
                </div>
            </div>
            <div style={{ position: 'relative', width: '100%', height: 64, backgroundColor: COLORS.barBackground, borderRadius: 12, overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, height: '100%', width: `${barWidth}%`, backgroundColor: option.color, borderRadius: 12, boxShadow: isWinner ? `0 4px 20px ${option.color}40` : 'none' }} />
                {isWinner && <div style={{ position: 'absolute', top: 0, left: 0, height: '100%', width: `${barWidth}%`, backgroundColor: '#FFF', borderRadius: 12, opacity: pulseOpacity }} />}
            </div>
        </div>
    );
};

// =============================================================================
// MAIN COMPOSITION
// =============================================================================
export const PollResultsReveal: React.FC<PollResultsProps> = ({
    question = 'What is your favorite programming language?',
    options = DEFAULT_OPTIONS,
    totalVotes = 12847,
    revealStyle = 'sequential',
    accentColor = COLORS.accent,
}) => {
    const frame = useCurrentFrame();
    const { width } = useVideoConfig();
    const maxPct = Math.max(...options.map((o) => o.percentage));

    const questionOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.out });
    const questionY = interpolate(frame, [0, 25], [30, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.out });
    const votesOpacity = interpolate(frame, [20, 40], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const votesScale = interpolate(frame, [20, 45], [0.8, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.overshoot });
    const voteCountProgress = interpolate(frame, [25, 80], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.out });
    const displayTotalVotes = Math.round(voteCountProgress * totalVotes);
    const decorOpacity = interpolate(frame, [10, 30], [0, 0.5], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const lineWidth = interpolate(frame, [150, 170], [0, 200], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.out });

    return (
        <AbsoluteFill style={{ backgroundColor: COLORS.background, fontFamily: FONT }}>
            {/* Gradient overlay */}
            <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 0%, ${accentColor}0D 0%, transparent 60%)`, opacity: decorOpacity * 2 }} />
            {/* Decorative circles */}
            <div style={{ position: 'absolute', top: -100, right: -100, width: 400, height: 400, borderRadius: '50%', border: `2px solid ${accentColor}`, opacity: decorOpacity * 0.3 }} />
            <div style={{ position: 'absolute', bottom: -150, left: -150, width: 500, height: 500, borderRadius: '50%', border: `2px solid ${COLORS.secondary}`, opacity: decorOpacity * 0.2 }} />

            {/* Main content */}
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: width - 300, maxWidth: 1400 }}>
                {/* Header */}
                <div style={{ marginBottom: 50, textAlign: 'center', opacity: questionOpacity, transform: `translateY(${questionY}px)` }}>
                    <div style={{ fontSize: 16, fontWeight: 600, color: accentColor, textTransform: 'uppercase', letterSpacing: 3, marginBottom: 16 }}>Poll Results</div>
                    <h1 style={{ fontSize: 52, fontWeight: 700, color: COLORS.primary, margin: 0, lineHeight: 1.2 }}>{question}</h1>
                    <div style={{ marginTop: 24, opacity: votesOpacity, transform: `scale(${votesScale})` }}>
                        <span style={{ fontSize: 24, fontWeight: 500, color: COLORS.secondary }}>{displayTotalVotes.toLocaleString()} total votes</span>
                    </div>
                </div>

                {/* Bars */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {options.map((option, index) => (
                        <PollBar key={index} option={option} index={index} isWinner={option.percentage === maxPct} revealStyle={revealStyle} totalVotes={totalVotes} />
                    ))}
                </div>
            </div>

            {/* Bottom line */}
            <div style={{ position: 'absolute', bottom: 60, left: '50%', transform: 'translateX(-50%)', width: lineWidth, height: 3, backgroundColor: accentColor, borderRadius: 2, opacity: 0.6 }} />
        </AbsoluteFill>
    );
};
