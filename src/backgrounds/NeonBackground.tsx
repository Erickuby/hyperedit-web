import { useCurrentFrame, useVideoConfig } from "remotion";
import React from 'react';

export const NeonBackground: React.FC<{ primaryColor: string; secondaryColor: string }> = ({ primaryColor, secondaryColor }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // A synthwave / cyberpunk style moving grid
    // It creates an illusion of infinite forward motion
    const speed = 150; // pixels per second
    const yOffset = (frame / fps) * speed;

    return (
        <div style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: '#000000',
            overflow: 'hidden',
            zIndex: 0,
        }}>
            {/* Top dark fade to cover the horizon */}
            <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, height: '60%',
                background: 'linear-gradient(to bottom, #000 30%, transparent 100%)',
                zIndex: 2,
            }} />

            {/* Glowing horizon line */}
            <div style={{
                position: 'absolute',
                top: '55%', left: 0, right: 0, height: '2px',
                backgroundColor: primaryColor,
                boxShadow: `0 0 30px 5px ${primaryColor}, 0 -10px 50px ${secondaryColor}`,
                zIndex: 1,
            }} />

            {/* The 3D Grid */}
            <div style={{
                position: 'absolute',
                top: '55%', left: '-50%', right: '-50%', height: '100%',
                perspective: '500px',
                transformStyle: 'preserve-3d',
                zIndex: 0,
            }}>
                <div style={{
                    position: 'absolute',
                    top: 0, bottom: 0, left: 0, right: 0,
                    // The grid pattern
                    backgroundImage: `
                        linear-gradient(to right, ${primaryColor}40 2px, transparent 2px),
                        linear-gradient(to bottom, ${secondaryColor}40 2px, transparent 2px)
                    `,
                    backgroundSize: '80px 80px',
                    // The animation mapping the frame to background-position
                    backgroundPosition: `center ${yOffset}px`,
                    // Rotate and stretch to create perspective floor
                    transform: 'rotateX(75deg) scale(1.5)',
                    transformOrigin: 'top center',
                }} />
            </div>
        </div>
    );
};
