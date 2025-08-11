
import React from 'react';
import type { VideoClip } from '../types';
import VideoCard from './VideoCard';
import { FolderIcon } from './icons/Icons';

interface VideoGridProps {
  videos: VideoClip[];
  onSelectClip: (clip: VideoClip) => void;
  hasProjects: boolean;
  activeProject: boolean;
}

const EmptyState: React.FC<{title: string, message: string}> = ({title, message}) => (
    <div className="flex flex-col items-center justify-center h-full text-gray-500 text-center">
        <FolderIcon className="w-16 h-16 mb-4 text-gray-600" />
        <h3 className="text-xl font-semibold">{title}</h3>
        <p className="mt-1 max-w-sm">{message}</p>
    </div>
);

const VideoGrid: React.FC<VideoGridProps> = ({ videos, onSelectClip, hasProjects, activeProject }) => {
    if (!hasProjects) {
        return <EmptyState title="لا توجد مشاريع بعد" message="أنشئ مشروعك الأول من الشريط الجانبي للبدء في رفع مقاطع الفيديو." />;
    }
    
    if (!activeProject) {
         return <EmptyState title="اختر مشروعًا" message="الرجاء اختيار مشروع من القائمة الجانبية لعرض مقاطع الفيديو." />;
    }

    if (videos.length === 0) {
        return <EmptyState title="هذا المشروع فارغ" message="ارفع أول مقطع فيديو لك باستخدام زر 'رفع مقطع' في الأعلى. إذا كنت تبحث عن شيء ولم تجده، جرب تغيير كلمات البحث." />;
    }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
      {videos.map(clip => (
        <VideoCard key={clip.id} clip={clip} onSelect={onSelectClip} />
      ))}
    </div>
  );
};

export default VideoGrid;
