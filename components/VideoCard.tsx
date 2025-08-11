import React from 'react';
import type { VideoClip } from '../types';

interface VideoCardProps {
  clip: VideoClip;
  onSelect: (clip: VideoClip) => void;
}

const formatDuration = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.floor(totalSeconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

const VideoCard: React.FC<VideoCardProps> = ({ clip, onSelect }) => {
  return (
    <div 
      className="group cursor-pointer rounded-lg overflow-hidden bg-gray-800 shadow-lg hover:shadow-blue-500/20 transition-all duration-300 transform hover:-translate-y-1"
      onClick={() => onSelect(clip)}
    >
      <div className="relative">
        <img 
          src={clip.thumbnailDataUrl} 
          alt={clip.name} 
          className="w-full h-40 object-cover transition-transform duration-300 group-hover:scale-105 bg-gray-700"
        />
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-300"></div>
        <div className="absolute top-2 start-2 bg-black/50 text-white text-xs px-2 py-1 rounded font-mono">
          #{clip.serialNumber}
        </div>
        <div className="absolute bottom-2 end-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
          {formatDuration(clip.duration)}
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-md font-bold text-gray-100 truncate group-hover:text-blue-400 transition-colors duration-300" title={clip.name}>{clip.name}</h3>
        <p className="text-sm text-gray-400 mt-1 truncate">{clip.description}</p>
      </div>
    </div>
  );
};

export default VideoCard;