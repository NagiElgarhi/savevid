import React, { useState } from 'react';
import type { Project } from '../types';
import { FilmIcon, FolderIcon, SettingsIcon, PlusIcon, TrashIcon } from './icons/Icons';

interface SidebarProps {
  projects: Project[];
  activeProjectId: string | null;
  onSelectProject: (id: string) => void;
  onAddProject: (name: string) => void;
  onDeleteProject: (id: string) => void;
  onOpenSettingsModal: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ projects, activeProjectId, onSelectProject, onAddProject, onDeleteProject, onOpenSettingsModal }) => {
  const [newProjectName, setNewProjectName] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleAddProject = () => {
    if (newProjectName.trim()) {
      onAddProject(newProjectName.trim());
      setNewProjectName('');
      setIsAdding(false);
    }
  };

  return (
    <aside className="w-72 bg-gray-950/50 border-s border-gray-800 p-6 flex-shrink-0 hidden md:flex flex-col">
       <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
            <FilmIcon className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold text-white">حافظة المونتاج</h1>
        </div>
      <nav className="flex flex-col gap-1 flex-grow">
        <div className="flex justify-between items-center mb-2 px-2">
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">المشاريع</h2>
            <button onClick={() => setIsAdding(!isAdding)} className="text-gray-400 hover:text-white transition-colors"><PlusIcon className="w-5 h-5"/></button>
        </div>
        {isAdding && (
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddProject()}
              placeholder="اسم المشروع الجديد..."
              className="flex-grow bg-gray-800 border border-gray-700 text-gray-200 rounded-md py-1.5 px-3 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              autoFocus
            />
            <button onClick={handleAddProject} className="bg-blue-600 hover:bg-blue-700 text-white font-bold p-2 rounded-md transition-colors">
                <PlusIcon className="w-4 h-4" />
            </button>
          </div>
        )}
        <div className="flex-grow overflow-y-auto -mr-2 pr-2">
            {projects.map((project) => (
              <div key={project.id} className="group flex items-center">
                <a
                  href="#"
                  onClick={(e) => { e.preventDefault(); onSelectProject(project.id); }}
                  className={`flex-grow flex items-center gap-4 ps-3 pe-2 py-2.5 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-white transition-colors duration-200 text-sm mb-1 ${
                    project.id === activeProjectId ? 'bg-gray-800 text-white' : ''
                  }`}
                >
                  <FolderIcon className="w-5 h-5"/>
                  <span className="font-semibold truncate">{project.name}</span>
                </a>
                <button 
                    onClick={() => onDeleteProject(project.id)}
                    className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 p-2 rounded-full transition-all duration-200"
                    title={`حذف مشروع ${project.name}`}
                >
                    <TrashIcon className="w-4 h-4" />
                </button>
              </div>
            ))}
        </div>
      </nav>
      <div className="mt-auto flex flex-col gap-2">
         <a
            href="#"
            onClick={(e) => { e.preventDefault(); onOpenSettingsModal(); }}
            className="flex items-center gap-4 px-4 py-2.5 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-white transition-colors duration-200"
          >
            <SettingsIcon />
            <span className="font-semibold">الإعدادات</span>
          </a>
      </div>
    </aside>
  );
};

export default Sidebar;