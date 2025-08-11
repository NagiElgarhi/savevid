import React from 'react';
import { XIcon, SettingsIcon, TableIcon, GridIcon } from './icons/Icons';
import type { ViewMode } from '../types';
import { clearAllData } from '../db';

interface SettingsModalProps {
  onClose: () => void;
  currentViewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ onClose, currentViewMode, onViewModeChange }) => {

    const handleClearData = () => {
        if(window.confirm('هل أنت متأكد تمامًا؟ سيتم حذف جميع المشاريع والمقاطع بشكل نهائي من هذا الجهاز. لا يمكن التراجع عن هذا الإجراء.')) {
            clearAllData();
        }
    }

  return (
    <div 
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-gray-800 rounded-xl w-full max-w-lg shadow-2xl relative transform transition-all duration-300 scale-95 animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-8">
            <div className="flex items-center gap-3 mb-6">
                <SettingsIcon className="w-8 h-8 text-blue-400"/>
                <h2 className="text-2xl font-bold text-white">الإعدادات</h2>
            </div>
            
            <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-200 mb-3">وضع العرض الافتراضي</h3>
                <div className="bg-gray-900 p-2 rounded-xl flex gap-2">
                    <button 
                        onClick={() => onViewModeChange('table')}
                        className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-colors text-sm font-semibold ${currentViewMode === 'table' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'}`}
                    >
                        <TableIcon className="w-5 h-5" />
                        <span>عرض كجدول</span>
                    </button>
                    <button 
                        onClick={() => onViewModeChange('grid')}
                        className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-colors text-sm font-semibold ${currentViewMode === 'grid' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'}`}
                    >
                        <GridIcon className="w-5 h-5" />
                        <span>عرض ككروت</span>
                    </button>
                </div>
            </div>

            <div className="border-t border-gray-700 pt-6">
                 <h3 className="text-lg font-semibold text-red-500 mb-3">منطقة الخطر</h3>
                 <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-4 flex items-center justify-between">
                    <div>
                        <p className="font-semibold text-gray-200">حذف جميع البيانات</p>
                        <p className="text-sm text-gray-400">سيؤدي هذا إلى حذف جميع المشاريع ومقاطع الفيديو نهائيًا من هذا الجهاز.</p>
                    </div>
                    <button onClick={handleClearData} className="bg-red-600 text-white font-bold px-4 py-2 rounded-lg hover:bg-red-700 transition-colors">
                        حذف الكل
                    </button>
                 </div>
            </div>

        </div>
        <button 
          onClick={onClose}
          className="absolute top-4 end-4 w-10 h-10 bg-gray-900/50 rounded-full flex items-center justify-center hover:bg-gray-700 transition-colors z-10"
        >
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

export default SettingsModal;