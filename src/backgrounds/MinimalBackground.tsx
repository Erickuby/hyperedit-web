import { useCurrentFrame, useVideoConfig } from "remotion";
import React from 'react';

export const MinimalBackground: React.FC<{ primaryColor: string; secondaryColor: string }> = ({ primaryColor, secondaryColor }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // Smooth, slow moving pulsing blobs
    // Convert frame down to seconds
    const time = frame / fps;

    // We calculate a few orbiting points for the gradients
    const p1x = 50 + Math.sin(time * 0.5) * 30;
    const p1y = 50 + Math.cos(time * 0.4) * 30;

    const p2x = 50 + Math.sin(time * 0.6 + Math.PI) * 40;
    const p2y = 50 + Math.cos(time * 0.5 + Math.PI) * 40;

    return (
        <div style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: '#020617', // Very dark slate
            backgroundImage: `
                radial-gradient(circle 800px at ${p1x}% ${p1y}%, ${primaryColor}25 0%, transparent 100%),
                radial-gradient(circle 1000px at ${p2x}% ${p2y}%, ${secondaryColor}22 0%, transparent 100%)
            `,
            zIndex: 0,
            pointerEvents: 'none'
        }} />
    );
};
