import React, { useState, useRef } from 'react';
import { XIcon, UploadIcon } from './icons/Icons';
import type { VideoClip } from '../types';
import Spinner from './Spinner';

interface UploadVideoModalProps {
  onClose: () => void;
  onAddVideo: (video: Omit<VideoClip, 'id' | 'serialNumber' | 'syncStatus' | 'driveId'>, file: File) => void;
}

const extractVideoMetadata = (file: File): Promise<{ duration: number; thumbnailDataUrl: string }> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.src = URL.createObjectURL(file);

    video.onloadedmetadata = () => {
      // Seek to a point to ensure the frame is available
      video.currentTime = Math.min(1, video.duration / 2); 
    };

    video.onseeked = () => {
      const canvas = document.createElement('canvas');
      // Create a reasonable-sized thumbnail
      const targetWidth = 400;
      const scale = targetWidth / video.videoWidth;
      canvas.width = targetWidth;
      canvas.height = video.videoHeight * scale;

      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Could not get canvas context'));
      
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const thumbnailDataUrl = canvas.toDataURL('image/jpeg', 0.8);
      
      URL.revokeObjectURL(video.src);
      resolve({ duration: video.duration, thumbnailDataUrl });
    };

    video.onerror = (err) => {
        URL.revokeObjectURL(video.src);
        const errorMessage = typeof err === 'string' ? err : (err instanceof Event ? 'Video load failed.' : 'Unknown error');
        reject(new Error(`Error loading video metadata: ${errorMessage}`));
    };
  });
};


const UploadVideoModal: React.FC<UploadVideoModalProps> = ({ onClose, onAddVideo }) => {
  const [file, setFile] = useState<File | null>(null);
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      if(selectedFile.type.startsWith('video/')) {
        setFile(selectedFile);
        setError(null);
      } else {
        setError('الرجاء اختيار ملف فيديو صالح.');
        setFile(null);
      }
    }
  };
  
  const handleSave = async () => {
    if (!file) {
      setError('الرجاء اختيار ملف أولاً.');
      return;
    }
    setIsProcessing(true);
    setError(null);
    try {
      const { duration, thumbnailDataUrl } = await extractVideoMetadata(file);
      const newVideoMetadata = {
        name: file.name,
        thumbnailDataUrl,
        duration,
        uploadDate: new Date().toISOString(),
        description,
        notes,
      };
      onAddVideo(newVideoMetadata, file);
      onClose();
    } catch (err) {
      console.error(err);
      setError('حدث خطأ أثناء معالجة الفيديو. قد يكون نوع الملف غير مدعوم. الرجاء المحاولة مرة أخرى.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-gray-800 rounded-xl w-full max-w-2xl shadow-2xl relative transform transition-all duration-300 scale-95 animate-modal-enter" onClick={(e) => e.stopPropagation()}>
        <div className="p-8">
            <h2 className="text-2xl font-bold text-white mb-6">رفع مقطع فيديو جديد</h2>
            {isProcessing ? (
                <div className="h-64 flex items-center justify-center"><Spinner text="جاري استخلاص بيانات المقطع..."/></div>
            ) : (
                <>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-300 mb-2">ملف الفيديو</label>
                        <div 
                            className="flex justify-center items-center w-full px-6 py-10 border-2 border-gray-600 border-dashed rounded-lg cursor-pointer hover:bg-gray-700/50"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <div className="text-center">
                                <UploadIcon className="mx-auto h-12 w-12 text-gray-500" />
                                <p className="mt-2 text-sm text-gray-400">
                                    <span className="font-semibold text-blue-400">اضغط للرفع</span> أو قم بسحب الملف وإفلاته
                                </p>
                                {file && <p className="mt-2 text-xs text-gray-300 truncate max-w-xs">{file.name}</p>}
                            </div>
                        </div>
                        <input type="file" accept="video/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                    </div>

                    <div className="mb-4">
                        <label htmlFor="description" className="block text-sm font-medium text-gray-300 mb-2">نبذة عن المحتوى</label>
                        <textarea
                            id="description"
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full bg-gray-900 border border-gray-700 text-gray-200 rounded-lg py-2 px-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                            placeholder="e.g., B-roll shot of a sunset over the mountains"
                        ></textarea>
                    </div>

                    <div className="mb-6">
                        <label htmlFor="notes" className="block text-sm font-medium text-gray-300 mb-2">ملاحظات</label>
                        <textarea
                            id="notes"
                            rows={3}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            className="w-full bg-gray-900 border border-gray-700 text-gray-200 rounded-lg py-2 px-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                            placeholder="e.g., Color grade needed, stabilize shot"
                        ></textarea>
                    </div>
                    {error && <p className="text-red-400 text-sm mb-4 text-center">{error}</p>}
                    <div className="flex justify-end gap-4">
                        <button onClick={onClose} className="px-6 py-2 rounded-lg text-gray-300 hover:bg-gray-700 transition-colors">إلغاء</button>
                        <button onClick={handleSave} disabled={!file} className="px-6 py-2 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed">حفظ المقطع</button>
                    </div>
                </>
            )}
        </div>
        <button onClick={onClose} className="absolute top-4 end-4 w-10 h-10 bg-gray-900/50 rounded-full flex items-center justify-center hover:bg-gray-700 transition-colors z-10">
            <XIcon className="w-6 h-6 text-gray-300" />
        </button>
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

export default UploadVideoModal;
