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
export interface BarChartDataPoint {
    label: string;
    value: number;
    color?: string;
}

export interface BarChartRevealProps {
    title?: string;
    subtitle?: string;
    data?: BarChartDataPoint[];
    accentColor?: string;
    showValues?: boolean;
}

// =============================================================================
// CONSTANTS
// =============================================================================
const FONT = 'Inter, system-ui, sans-serif';
const DEFAULT_COLORS = ['#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#EF4444'];

const EASE = {
    out: Easing.bezier(0.33, 1, 0.68, 1),
    overshoot: Easing.bezier(0.34, 1.56, 0.64, 1),
    barGrow: Easing.bezier(0.22, 1, 0.36, 1),
};

const DEFAULT_DATA: BarChartDataPoint[] = [
    { label: 'Q1', value: 45 },
    { label: 'Q2', value: 72 },
    { label: 'Q3', value: 58 },
    { label: 'Q4', value: 91 },
];

// =============================================================================
// SINGLE BAR
// =============================================================================
const AnimatedBar: React.FC<{
    point: BarChartDataPoint;
    index: number;
    maxValue: number;
    barColor: string;
    chartHeight: number;
    barWidth: number;
    totalBars: number;
}> = ({ point, index, maxValue, barColor, chartHeight, barWidth }) => {
    const frame = useCurrentFrame();
    const { } = useVideoConfig();

    const barStart = 50 + index * 12;
    const barDuration = 40;

    const growProgress = interpolate(frame, [barStart, barStart + barDuration], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: EASE.barGrow,
    });

    const targetHeight = (point.value / maxValue) * chartHeight;
    const currentHeight = growProgress * targetHeight;

    // Label fade in
    const labelOpacity = interpolate(frame, [barStart - 10, barStart + 5], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
    });

    // Value counter
    const displayValue = Math.round(growProgress * point.value);

    // Value pop
    const valueScale = interpolate(frame, [barStart + barDuration - 5, barStart + barDuration + 10], [0.5, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: EASE.overshoot,
    });
    const valueOpacity = interpolate(frame, [barStart + 10, barStart + 20], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
    });

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
            {/* Value label on top */}
            <div style={{
                fontFamily: FONT,
                fontSize: 24,
                fontWeight: 700,
                color: barColor,
                opacity: valueOpacity,
                transform: `scale(${valueScale})`,
                height: 32,
            }}>
                {displayValue}
            </div>

            {/* Bar container */}
            <div style={{
                width: barWidth,
                height: chartHeight,
                display: 'flex',
                alignItems: 'flex-end',
                position: 'relative',
            }}>
                <div style={{
                    width: '100%',
                    height: currentHeight,
                    backgroundColor: barColor,
                    borderRadius: '8px 8px 0 0',
                    boxShadow: `0 -4px 20px ${barColor}30`,
                    position: 'relative',
                }}>
                    {/* Shine effect */}
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '40%',
                        height: '100%',
                        background: 'linear-gradient(90deg, rgba(255,255,255,0.2), transparent)',
                        borderRadius: '8px 0 0 0',
                    }} />
                </div>
            </div>

            {/* Bottom label */}
            <span style={{
                fontFamily: FONT,
                fontSize: 20,
                fontWeight: 600,
                color: '#3F3F46',
                opacity: labelOpacity,
                textAlign: 'center',
            }}>
                {point.label}
            </span>
        </div>
    );
};

// =============================================================================
// MAIN COMPOSITION
// =============================================================================
export const BarChartReveal: React.FC<BarChartRevealProps> = ({
    title = 'Quarterly Performance',
    subtitle = 'Revenue growth over time',
    data = DEFAULT_DATA,
    accentColor = '#3B82F6',
}) => {
    const frame = useCurrentFrame();
    const { width } = useVideoConfig();
    const maxValue = Math.max(...data.map((d) => d.value));

    // Title animation
    const titleOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.out });
    const titleY = interpolate(frame, [0, 25], [30, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.out });
    const subtitleOpacity = interpolate(frame, [10, 30], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

    // Grid lines animation
    const gridOpacity = interpolate(frame, [30, 50], [0, 0.15], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

    const chartHeight = 380;
    const barCount = data.length;
    const totalChartWidth = Math.min(width - 400, 1200);
    const barGap = 40;
    const barWidth = Math.min(120, (totalChartWidth - barGap * (barCount - 1)) / barCount);

    // Bottom line
    const lineWidth = interpolate(frame, [140, 160], [0, 200], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.out });

    return (
        <AbsoluteFill style={{ backgroundColor: '#FAFAFA', fontFamily: FONT }}>
            {/* Subtle gradient */}
            <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 30%, ${accentColor}08 0%, transparent 60%)` }} />

            {/* Main content */}
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: totalChartWidth + 100, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: 60, opacity: titleOpacity, transform: `translateY(${titleY}px)` }}>
                    <div style={{ fontSize: 16, fontWeight: 600, color: accentColor, textTransform: 'uppercase', letterSpacing: 3, marginBottom: 12 }}>Data Visualization</div>
                    <h1 style={{ fontSize: 48, fontWeight: 700, color: '#18181B', margin: 0 }}>{title}</h1>
                    <p style={{ fontSize: 22, color: '#71717A', marginTop: 12, opacity: subtitleOpacity }}>{subtitle}</p>
                </div>

                {/* Chart area */}
                <div style={{ position: 'relative', width: totalChartWidth }}>
                    {/* Horizontal grid lines */}
                    {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => (
                        <div key={i} style={{
                            position: 'absolute',
                            top: 32 + (1 - pct) * chartHeight,
                            left: 0,
                            right: 0,
                            height: 1,
                            backgroundColor: '#D4D4D8',
                            opacity: gridOpacity,
                        }} />
                    ))}

                    {/* Bars */}
                    <div style={{ display: 'flex', justifyContent: 'center', gap: barGap, position: 'relative', zIndex: 1 }}>
                        {data.map((point, index) => (
                            <AnimatedBar
                                key={index}
                                point={point}
                                index={index}
                                maxValue={maxValue}
                                barColor={point.color || DEFAULT_COLORS[index % DEFAULT_COLORS.length]}
                                chartHeight={chartHeight}
                                barWidth={barWidth}
                                totalBars={barCount}
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* Bottom accent */}
            <div style={{ position: 'absolute', bottom: 60, left: '50%', transform: 'translateX(-50%)', width: lineWidth, height: 3, backgroundColor: accentColor, borderRadius: 2, opacity: 0.6 }} />
        </AbsoluteFill>
    );
};
