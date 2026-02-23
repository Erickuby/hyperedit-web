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
export interface CodeShowcaseProps {
    title?: string;
    language?: string;
    code?: string;
    theme?: 'dark' | 'light';
    accentColor?: string;
}

// =============================================================================
// CONSTANTS
// =============================================================================
const FONT = 'Inter, system-ui, sans-serif';
const CODE_FONT = '"Fira Code", "Cascadia Code", monospace';

const EASE = {
    out: Easing.bezier(0.33, 1, 0.68, 1),
    overshoot: Easing.bezier(0.34, 1.56, 0.64, 1),
};

const DARK_THEME = {
    bg: '#1E1E2E',
    headerBg: '#313244',
    text: '#CDD6F4',
    keyword: '#CBA6F7',
    string: '#A6E3A1',
    comment: '#6C7086',
    number: '#FAB387',
    function: '#89B4FA',
    border: '#45475A',
};

const LIGHT_THEME = {
    bg: '#FFFFFF',
    headerBg: '#F5F5F5',
    text: '#383A42',
    keyword: '#A626A4',
    string: '#50A14F',
    comment: '#A0A1A7',
    number: '#986801',
    function: '#4078F2',
    border: '#E5E5E5',
};

const DEFAULT_CODE = `def fibonacci(n):
    """Calculate the nth Fibonacci number."""
    if n <= 1:
        return n
    
    a, b = 0, 1
    for _ in range(2, n + 1):
        a, b = b, a + b
    
    return b

# Calculate first 10 numbers
result = [fibonacci(i) for i in range(10)]
print(f"Fibonacci: {result}")`;

// =============================================================================
// SIMPLE SYNTAX HIGHLIGHTER
// =============================================================================
const highlightLine = (line: string, theme: typeof DARK_THEME): React.ReactNode[] => {
    const remaining = line;

    // For simplicity, just color the whole line with basic regex replacement
    const segments: { text: string; color: string; start: number }[] = [];

    // Find comments
    const commentMatch = /(#.*)$/g.exec(remaining);

    if (commentMatch) {
        const beforeComment = remaining.substring(0, commentMatch.index);
        segments.push({ text: beforeComment, color: theme.text, start: 0 });
        segments.push({ text: commentMatch[0], color: theme.comment, start: commentMatch.index });
    } else {
        segments.push({ text: remaining, color: theme.text, start: 0 });
    }

    // Render each segment, applying keyword/string colors
    return segments.map((seg, i) => {
        if (seg.color === theme.comment) {
            return <span key={i} style={{ color: seg.color, fontStyle: 'italic' }}>{seg.text}</span>;
        }

        // Apply keyword highlighting within this segment
        const highlighted = seg.text.replace(
            /\b(def|class|if|else|elif|for|while|return|import|from|in|range|print|True|False|None|and|or|not|lambda|yield|with|as)\b/g,
            '⌘KW⌘$1⌘/KW⌘'
        ).replace(
            /(["'](?:[^"'\\]|\\.)*["']|f["'](?:[^"'\\]|\\.)*["'])/g,
            '⌘STR⌘$1⌘/STR⌘'
        ).replace(
            /\b(\d+)\b/g,
            '⌘NUM⌘$1⌘/NUM⌘'
        );

        // Split by markers and render
        const tokens = highlighted.split(/⌘(KW|STR|NUM|\/KW|\/STR|\/NUM)⌘/);
        let currentColor = seg.color;

        return tokens.map((token, j) => {
            if (token === 'KW') { currentColor = theme.keyword; return null; }
            if (token === 'STR') { currentColor = theme.string; return null; }
            if (token === 'NUM') { currentColor = theme.number; return null; }
            if (token === '/KW' || token === '/STR' || token === '/NUM') { currentColor = seg.color; return null; }
            if (!token) return null;
            return <span key={`${i}-${j}`} style={{ color: currentColor }}>{token}</span>;
        });
    });
};

// =============================================================================
// MAIN COMPOSITION
// =============================================================================
export const CodeShowcase: React.FC<CodeShowcaseProps> = ({
    title = 'Fibonacci Sequence',
    language = 'python',
    code = DEFAULT_CODE,
    theme = 'dark',
    accentColor = '#3B82F6',
}) => {
    const frame = useCurrentFrame();
    const { fps, width } = useVideoConfig();

    const colors = theme === 'dark' ? DARK_THEME : LIGHT_THEME;
    const lines = code.split('\n');

    // Window entrance
    const windowScale = interpolate(frame, [5, 30], [0.9, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.overshoot });
    const windowOpacity = interpolate(frame, [5, 20], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

    // Title
    const titleOpacity = interpolate(frame, [0, 15], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.out });
    const titleY = interpolate(frame, [0, 20], [20, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE.out });

    // Typing effect: reveal chars over 3 seconds starting at frame 30
    const totalChars = code.length;
    const typingStart = 30;
    const typingDuration = fps * 3;
    const revealedChars = Math.floor(interpolate(frame, [typingStart, typingStart + typingDuration], [0, totalChars], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));

    // Build visible lines
    let charCount = 0;
    const visibleLines: string[] = [];
    for (const line of lines) {
        if (charCount >= revealedChars) break;
        const lineEnd = charCount + line.length + 1; // +1 for newline
        if (lineEnd <= revealedChars) {
            visibleLines.push(line);
        } else {
            visibleLines.push(line.substring(0, revealedChars - charCount));
        }
        charCount = lineEnd;
    }

    const isTyping = frame >= typingStart && frame <= typingStart + typingDuration;

    // Scan line
    const scanY = interpolate(frame, [typingStart, typingStart + typingDuration], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const scanOpacity = isTyping ? 0.6 : 0;

    return (
        <AbsoluteFill style={{ backgroundColor: theme === 'dark' ? '#0F0F23' : '#F8FAFC', fontFamily: FONT }}>
            {/* Background subtle gradient */}
            <div style={{
                position: 'absolute', inset: 0, background: theme === 'dark'
                    ? `radial-gradient(ellipse at 30% 20%, ${accentColor}15 0%, transparent 50%), radial-gradient(ellipse at 70% 80%, #8B5CF615 0%, transparent 50%)`
                    : `radial-gradient(ellipse at 50% 0%, ${accentColor}08 0%, transparent 60%)`
            }} />

            {/* Main content */}
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: `translate(-50%, -50%) scale(${windowScale})`, opacity: windowOpacity, width: Math.min(width - 200, 1400), display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

                {/* Title */}
                <div style={{ textAlign: 'center', marginBottom: 40, opacity: titleOpacity, transform: `translateY(${titleY}px)` }}>
                    <div style={{ fontSize: 16, fontWeight: 600, color: accentColor, textTransform: 'uppercase', letterSpacing: 3, marginBottom: 12 }}>Code</div>
                    <h1 style={{ fontSize: 44, fontWeight: 700, color: theme === 'dark' ? '#E4E4E7' : '#18181B', margin: 0 }}>{title}</h1>
                </div>

                {/* Code window */}
                <div style={{
                    width: '100%',
                    maxWidth: 1100,
                    backgroundColor: colors.bg,
                    borderRadius: 16,
                    overflow: 'hidden',
                    boxShadow: theme === 'dark'
                        ? `0 25px 50px rgba(0,0,0,0.5), 0 0 0 1px ${colors.border}`
                        : `0 25px 50px rgba(0,0,0,0.1), 0 0 0 1px ${colors.border}`,
                }}>
                    {/* Window header */}
                    <div style={{
                        height: 44,
                        backgroundColor: colors.headerBg,
                        display: 'flex',
                        alignItems: 'center',
                        padding: '0 16px',
                        gap: 8,
                        borderBottom: `1px solid ${colors.border}`,
                    }}>
                        <div style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#FF5F56' }} />
                        <div style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#FFBD2E' }} />
                        <div style={{ width: 14, height: 14, borderRadius: '50%', backgroundColor: '#27C93F' }} />
                        <span style={{ flex: 1, textAlign: 'center', fontSize: 13, color: colors.comment, fontFamily: FONT }}>
                            {language}
                        </span>
                    </div>

                    {/* Code content */}
                    <div style={{ padding: '24px 28px', position: 'relative', minHeight: 300 }}>
                        {/* Line numbers + code */}
                        {visibleLines.map((line, i) => (
                            <div key={i} style={{ display: 'flex', height: 28, alignItems: 'center' }}>
                                <span style={{
                                    width: 40,
                                    textAlign: 'right',
                                    marginRight: 20,
                                    fontFamily: CODE_FONT,
                                    fontSize: 14,
                                    color: colors.comment,
                                    userSelect: 'none',
                                }}>
                                    {i + 1}
                                </span>
                                <span style={{ fontFamily: CODE_FONT, fontSize: 16, lineHeight: '28px', whiteSpace: 'pre' }}>
                                    {highlightLine(line, colors)}
                                </span>
                            </div>
                        ))}

                        {/* Blinking cursor */}
                        {isTyping && (
                            <span style={{
                                display: 'inline-block',
                                width: 2,
                                height: 20,
                                backgroundColor: accentColor,
                                marginLeft: 60,
                                opacity: Math.sin(frame * 0.3) > 0 ? 1 : 0,
                            }} />
                        )}

                        {/* Scan line */}
                        <div style={{
                            position: 'absolute',
                            top: `${scanY}%`,
                            left: 0,
                            right: 0,
                            height: 2,
                            backgroundColor: accentColor,
                            boxShadow: `0 0 10px ${accentColor}60`,
                            opacity: scanOpacity,
                        }} />
                    </div>
                </div>
            </div>
        </AbsoluteFill>
    );
};
