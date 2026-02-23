import { useCurrentFrame, useVideoConfig, random } from "remotion";
import React, { useMemo } from 'react';

export const CinematicBackground: React.FC<{ primaryColor: string; secondaryColor: string }> = ({ primaryColor, secondaryColor }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // Determine the number of particles based on your preference
    const particleCount = 100;

    // We statically generate particle data based on a fixed random seed
    // so they are deterministic across frames
    const particles = useMemo(() => {
        return new Array(particleCount).fill(0).map((_, i) => {
            return {
                x: random(`x-${i}`) * 100, // percentage 0-100
                y: random(`y-${i}`) * 100, // percentage 0-100
                size: random(`s-${i}`) * 4 + 1, // 1px to 5px
                speedX: (random(`sx-${i}`) - 0.5) * 2, // -1 to 1 drift
                speedY: (random(`sy-${i}`) - 0.5) * 2 - 0.5, // slightly drifting upwards
                opacity: random(`o-${i}`) * 0.5 + 0.1, // 0.1 to 0.6
                color: random(`c-${i}`) > 0.5 ? primaryColor : '#FFFFFF'
            };
        });
    }, [primaryColor]);

    const time = frame / fps;

    return (
        <div style={{
            position: 'absolute',
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: '#050505',
            overflow: 'hidden',
            zIndex: 0,
        }}>
            {/* Soft vignette */}
            <div style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, bottom: 0,
                background: 'radial-gradient(circle at center, transparent 40%, rgba(0,0,0,0.8) 100%)',
                zIndex: 2,
            }} />

            {/* Ambient subtle glow from secondaryColor */}
            <div style={{
                position: 'absolute',
                top: '30%', left: '30%', width: '40%', height: '40%',
                background: `radial-gradient(circle, ${secondaryColor}15 0%, transparent 70%)`,
                filter: 'blur(60px)',
                zIndex: 1,
            }} />

            {/* Particles */}
            {particles.map((p, i) => {
                // Calculate position based on time + base
                // Use modulo to wrap around screen conceptually (though CSS leaves viewport anyway)
                // We'll just let them drift out or drift in depending on the start
                const currentY = p.y + (p.speedY * time * 5);
                const currentX = p.x + (p.speedX * time * 5);

                const opacityPulse = Math.sin(time * 2 + i) * 0.3 + 0.7; // twinkle

                return (
                    <div
                        key={i}
                        style={{
                            position: 'absolute',
                            left: `${currentX}%`,
                            top: `${currentY}%`,
                            width: `${p.size}px`,
                            height: `${p.size}px`,
                            borderRadius: '50%',
                            backgroundColor: p.color,
                            opacity: p.opacity * opacityPulse,
                            boxShadow: `0 0 ${p.size * 2}px ${p.color}`,
                            zIndex: 1
                        }}
                    />
                );
            })}
        </div>
    );
};
