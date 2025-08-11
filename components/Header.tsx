import React from 'react';
import { SearchIcon, UploadIcon, TableIcon, GridIcon, DownloadIcon } from './icons/Icons';
import type { ViewMode } from '../types';

interface HeaderProps {
  activeProjectName?: string;
  searchTerm: string;
  onSearchChange: (term: string) => void;
  onOpenUploadModal: () => void;
  isUploadDisabled: boolean;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onDownloadProject: () => void;
}

const Header: React.FC<HeaderProps> = ({ activeProjectName, searchTerm, onSearchChange, onOpenUploadModal, isUploadDisabled, viewMode, onViewModeChange, onDownloadProject }) => {
  return (
    <header className="flex-shrink-0 bg-gray-900/80 backdrop-blur-sm border-b border-gray-800 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between h-16">
        <div className="flex items-center gap-4">
            {activeProjectName && <h2 className="text-lg font-semibold text-white hidden sm:block truncate max-w-xs">{activeProjectName}</h2>}
        </div>
        <div className="flex-1 flex justify-center items-center px-4 gap-4">
          <div className="relative w-full max-w-md">
            <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
              <SearchIcon className="w-5 h-5 text-gray-500" />
            </div>
            <input
              type="text"
              placeholder="ابحث في كل بيانات المقطع..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 text-gray-200 rounded-lg py-2 ps-10 pe-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors duration-200"
              disabled={isUploadDisabled}
            />
          </div>
          <div className="bg-gray-800 p-1 rounded-lg flex">
            <button onClick={() => onViewModeChange('table')} className={`p-1.5 rounded-md transition-colors ${viewMode === 'table' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`} title="عرض كجدول">
              <TableIcon className="w-5 h-5" />
            </button>
            <button onClick={() => onViewModeChange('grid')} className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:bg-gray-700'}`} title="عرض ككروت">
              <GridIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-4">
           <button
              onClick={onDownloadProject}
              disabled={isUploadDisabled}
              className="flex items-center gap-2 bg-green-600/20 text-green-300 border border-green-500/50 font-semibold px-3 py-2 rounded-lg hover:bg-green-600/40 hover:text-green-200 transition-colors focus:outline-none focus:ring-4 focus:ring-green-500/50 disabled:bg-gray-700 disabled:text-gray-500 disabled:border-gray-600 disabled:cursor-not-allowed"
              title="تنزيل كل مقاطع المشروع النشط"
            >
              <DownloadIcon className="w-5 h-5" />
              <span className="hidden lg:inline">تنزيل المشروع</span>
            </button>
          <button
            onClick={onOpenUploadModal}
            disabled={isUploadDisabled}
            className="flex items-center gap-2 bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-4 focus:ring-blue-500/50 disabled:bg-gray-600 disabled:cursor-not-allowed"
          >
            <UploadIcon className="w-5 h-5" />
            <span className="hidden md:inline">رفع مقطع</span>
           </button>
        </div>
      </div>
    </header>
  );
};

export default Header;