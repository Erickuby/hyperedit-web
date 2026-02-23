import { useCurrentFrame, useVideoConfig } from "remotion";
import React from 'react';

export const CorporateBackground: React.FC<{ primaryColor: string; secondaryColor: string }> = ({ primaryColor, secondaryColor }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // Clean, slow-moving geometric shapes
    // Sliding horizontally and rotating slowly
    const time = frame / fps;

    return (
        <div style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: '#F8FAFC', // Slate 50
            overflow: 'hidden',
            zIndex: 0,
        }}>
            {/* Shape 1 */}
            <div style={{
                position: 'absolute',
                width: '800px', height: '800px',
                borderRadius: '50%',
                border: `2px solid ${primaryColor}15`,
                top: '-20%',
                left: `calc(-10% + ${time * 15}px)`,
                pointerEvents: 'none'
            }} />

            {/* Shape 2 (Solid, sliding left) */}
            <div style={{
                position: 'absolute',
                width: '600px', height: '600px',
                borderRadius: '50%',
                backgroundColor: `${secondaryColor}08`,
                bottom: '-20%',
                right: `calc(-10% + ${time * 20}px)`,
                pointerEvents: 'none'
            }} />

            {/* Diagonal stripe pattern */}
            <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, bottom: 0,
                opacity: 0.03, // extremely subtle
                backgroundImage: 'repeating-linear-gradient(45deg, #000 0, #000 1px, transparent 1px, transparent 20px)',
                backgroundPosition: `${-time * 10}px ${time * 10}px`, // slow pan
            }} />
        </div>
    );
};
