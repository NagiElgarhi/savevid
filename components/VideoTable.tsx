import React from 'react';
import type { VideoClip } from '../types';
import { EyeIcon, TrashIcon, FolderIcon } from './icons/Icons';

interface VideoTableProps {
  videos: VideoClip[];
  onSelectClip: (clip: VideoClip) => void;
  onDeleteClip: (id: string) => void;
  hasProjects: boolean;
  activeProject: boolean;
}

const formatDuration = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.floor(totalSeconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-EG', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const EmptyState: React.FC<{title: string, message: string}> = ({title, message}) => (
    <div className="flex flex-col items-center justify-center h-full text-gray-500 text-center p-10">
        <FolderIcon className="w-16 h-16 mb-4 text-gray-600" />
        <h3 className="text-xl font-semibold text-gray-300">{title}</h3>
        <p className="mt-1 max-w-sm">{message}</p>
    </div>
);

const VideoTable: React.FC<VideoTableProps> = ({ videos, onSelectClip, onDeleteClip, hasProjects, activeProject }) => {
    if (!hasProjects) {
        return <EmptyState title="لا توجد مشاريع بعد" message="أنشئ مشروعك الأول من الشريط الجانبي للبدء في رفع مقاطع الفيديو." />;
    }
    
    if (!activeProject) {
         return <EmptyState title="اختر مشروعًا" message="الرجاء اختيار مشروع من القائمة الجانبية لعرض مقاطع الفيديو." />;
    }

    if (videos.length === 0) {
        return <EmptyState title="لا توجد مقاطع مطابقة" message="لا توجد نتائج لبحثك. جرب كلمة بحث أخرى أو أزل الفلتر." />;
    }

  return (
    <div className="overflow-x-auto bg-gray-950/50 rounded-lg border border-gray-800">
      <table className="w-full text-sm text-right text-gray-400">
        <thead className="text-xs text-gray-300 uppercase bg-gray-800/50">
          <tr>
            <th scope="col" className="px-4 py-3 w-16 text-center">#</th>
            <th scope="col" className="px-4 py-3 w-32">المقطع</th>
            <th scope="col" className="px-6 py-3">الاسم والوصف</th>
            <th scope="col" className="px-4 py-3 text-center">المدة</th>
            <th scope="col" className="px-4 py-3 text-center">تاريخ الرفع</th>
            <th scope="col" className="px-4 py-3 text-center">الإجراءات</th>
          </tr>
        </thead>
        <tbody>
          {videos.map(clip => (
            <tr key={clip.id} className="border-b border-gray-800 hover:bg-gray-800/40">
              <td className="px-4 py-3 font-mono text-center text-gray-200">{clip.serialNumber}</td>
              <td className="px-4 py-3">
                <img 
                    src={clip.thumbnailDataUrl} 
                    alt={clip.name}
                    className="w-24 h-14 object-cover rounded-md bg-gray-700"
                />
              </td>
              <td className="px-6 py-4">
                <div className="font-semibold text-white truncate" title={clip.name}>{clip.name}</div>
                <div className="text-xs text-gray-500 truncate" title={clip.description}>{clip.description || 'لا يوجد وصف'}</div>
              </td>
              <td className="px-4 py-3 text-center font-mono">{formatDuration(clip.duration)}</td>
              <td className="px-4 py-3 text-center">{formatDate(clip.uploadDate)}</td>
              <td className="px-4 py-3 text-center">
                <div className="flex items-center justify-center gap-1 sm:gap-2">
                    <button onClick={() => onSelectClip(clip)} className="p-2 text-gray-400 hover:text-blue-400 hover:bg-gray-700 rounded-full transition-colors" title="عرض التفاصيل">
                        <EyeIcon className="w-5 h-5" />
                    </button>
                    <button onClick={() => onDeleteClip(clip.id)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-gray-700 rounded-full transition-colors" title="حذف المقطع">
                        <TrashIcon className="w-5 h-5" />
                    </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default VideoTable;