import React, { useState, useEffect } from 'react';
import type { VideoClip } from '../types';
import { XIcon, PlayIcon } from './icons/Icons';
import { getVideo } from '../db';
import Spinner from './Spinner';


interface VideoDetailModalProps {
  clip: VideoClip;
  onClose: () => void;
}

const formatDuration = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.floor(totalSeconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = {
        year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit',
    };
    return new Date(dateString).toLocaleDateString('ar-EG', options);
};

const VideoDetailModal: React.FC<VideoDetailModalProps> = ({ clip, onClose }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Cleanup function to revoke object URL
    return () => {
      if (videoSrc) {
        URL.revokeObjectURL(videoSrc);
      }
    };
  }, [videoSrc]);

  const handlePlay = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const videoFile = await getVideo(clip.id);
      if (videoFile) {
        const url = URL.createObjectURL(videoFile);
        setVideoSrc(url);
        setIsPlaying(true);
      } else {
        setError('تعذر العثور على ملف الفيديو.');
      }
    } catch (err) {
      console.error("Error loading video from DB:", err);
      setError('حدث خطأ أثناء تحميل الفيديو.');
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div 
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-gray-800 rounded-xl overflow-hidden w-full max-w-4xl shadow-2xl relative transform transition-all duration-300 scale-95 animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 end-4 w-10 h-10 bg-gray-900/50 rounded-full flex items-center justify-center hover:bg-gray-700 transition-colors z-20"
        >
          <XIcon className="w-6 h-6 text-gray-300" />
        </button>
        <div className="grid md:grid-cols-5">
          <div className="md:col-span-3 bg-black flex items-center justify-center relative">
            {isPlaying && videoSrc ? (
              <video src={videoSrc} controls autoPlay className="w-full h-full max-h-[60vh] object-contain"></video>
            ) : (
              <div className="relative w-full h-full cursor-pointer" onClick={handlePlay}>
                <img src={clip.thumbnailDataUrl} alt={clip.name} className="w-full h-full object-contain bg-black max-h-[60vh]"/>
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center transition-opacity opacity-0 hover:opacity-100">
                  {isLoading ? (
                    <Spinner text="جاري التحميل..."/>
                  ) : (
                    <div className="w-20 h-20 bg-black/50 rounded-full flex items-center justify-center">
                      <PlayIcon className="w-10 h-10 text-white" />
                    </div>
                  )}
                </div>
                {error && <div className="absolute bottom-4 left-4 right-4 text-center text-red-400 bg-black/70 p-2 rounded">{error}</div>}
              </div>
            )}
          </div>
          <div className="md:col-span-2 p-8 flex flex-col bg-gray-800">
            <h2 className="text-xl lg:text-2xl font-bold text-white mb-2" title={clip.name}>{clip.name}</h2>
            <div className="flex items-center gap-4 text-sm text-gray-400 mb-4 border-b border-gray-700 pb-4">
              <span className="font-mono">#{clip.serialNumber}</span>
              <span className="w-1 h-1 bg-gray-500 rounded-full"></span>
              <span>{formatDuration(clip.duration)}</span>
            </div>
            
            <div className="text-sm text-gray-300 mb-4">
                <strong className="text-gray-200 block mb-1">تاريخ الرفع:</strong>
                <span>{formatDate(clip.uploadDate)}</span>
            </div>

            <div className="text-sm text-gray-300 mb-4">
                <strong className="text-gray-200 block mb-1">الوصف:</strong>
                <p className="whitespace-pre-wrap">{clip.description || 'لا يوجد وصف.'}</p>
            </div>
            
            <div className="text-sm text-gray-300 flex-grow mb-6">
                <strong className="text-gray-200 block mb-1">ملاحظات:</strong>
                <p className="whitespace-pre-wrap bg-gray-900/50 p-3 rounded-md">{clip.notes || 'لا توجد ملاحظات.'}</p>
            </div>
          </div>
        </div>
        <style>{`
          @keyframes modal-enter {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
          }
          .animate-modal-enter {
            animation: modal-enter 0.2s ease-out forwards;
          }
        `}</style>
      </div>
    </div>
  );
};

export default VideoDetailModal;
