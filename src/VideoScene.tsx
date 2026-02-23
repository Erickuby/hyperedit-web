import React from 'react';
import { AbsoluteFill, Audio } from 'remotion';
import { TextOverlay } from './compositions/TextOverlay';
import { CanvasTextOverlay } from './compositions/CanvasTextOverlay';
import type { TextOverlayProps } from './types';

export const VideoScene: React.FC<TextOverlayProps> = (props) => {
    return (
        <AbsoluteFill>
            {props.audioUrl && <Audio src={props.audioUrl} volume={props.audioVolume ?? 1} />}
            {props.rendererMode === 'canvas' ? (
                <CanvasTextOverlay {...props} />
            ) : (
                <TextOverlay {...props} />
            )}
        </AbsoluteFill>
    );
};
