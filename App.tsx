import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { Project, VideoClip, ViewMode } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import VideoGrid from './components/VideoGrid';
import VideoTable from './components/VideoTable';
import VideoDetailModal from './components/VideoDetailModal';
import UploadVideoModal from './components/UploadVideoModal';
import SettingsModal from './components/SettingsModal';
import { addVideo, deleteVideo, deleteProjectVideos, getVideo, getProjects, saveProjects, getSetting, setSetting } from './db';
import Spinner from './components/Spinner';

const formatDurationForSearch = (totalSeconds: number) => {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = Math.floor(totalSeconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

const formatDateForSearch = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' });
};


const App: React.FC = () => {
  const [isDbLoading, setDbLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [selectedClip, setSelectedClip] = useState<VideoClip | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  
  const [isUploadModalOpen, setUploadModalOpen] = useState(false);
  const [isSettingsModalOpen, setSettingsModalOpen] = useState(false);
  
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  
  // Load from IndexedDB
  useEffect(() => {
    const loadDataFromDb = async () => {
        try {
            const [savedProjects, savedViewMode] = await Promise.all([
                getProjects(),
                getSetting('view-mode')
            ]);

            if (savedProjects) {
                setProjects(savedProjects);
            }
            if (savedViewMode) {
                setViewMode(savedViewMode);
            }

            // Auto-select first project after loading
            if (savedProjects && savedProjects.length > 0) {
                 setActiveProjectId(savedProjects[0].id);
            }
        } catch (error) {
            console.error("Failed to load data from IndexedDB", error);
        } finally {
            setDbLoading(false);
        }
    };
    loadDataFromDb();
  }, []);

  // Save projects to IndexedDB
  useEffect(() => {
    if (!isDbLoading) {
      saveProjects(projects);
    }
  }, [projects, isDbLoading]);
  
  // Save view mode to IndexedDB
  useEffect(() => {
    if (!isDbLoading) {
        setSetting('view-mode', viewMode);
    }
  }, [viewMode, isDbLoading]);


  const activeProject = useMemo(() => {
    const project = projects.find(p => p.id === activeProjectId);
    if (project) return project;
    // If active project is gone, select first available
    if (!project && projects.length > 0 && activeProjectId) {
      setActiveProjectId(projects[0].id);
      return projects[0];
    }
    return null;
  }, [projects, activeProjectId]);


  const handleAddProject = (name: string) => {
    const newProject: Project = {
      id: crypto.randomUUID(),
      name,
      videos: [],
    };
    setProjects(prev => [...prev, newProject]);
    setActiveProjectId(newProject.id);
  };

  const handleDeleteProject = async (projectId: string) => {
    const projectToDelete = projects.find(p => p.id === projectId);
    if (!projectToDelete) return;

    if (!window.confirm(`هل أنت متأكد من حذف مشروع "${projectToDelete.name}" وكل مقاطعه؟`)) return;

    const videoIdsToDelete = projectToDelete.videos.map(v => v.id);
    await deleteProjectVideos(videoIdsToDelete);
    
    const newProjects = projects.filter(p => p.id !== projectId);
    setProjects(newProjects);

    if(activeProjectId === projectId) {
        setActiveProjectId(newProjects.length > 0 ? newProjects[0].id : null);
    }
  };
  
  const handleAddVideo = async (videoMetadata: Omit<VideoClip, 'id' | 'serialNumber' | 'syncStatus' | 'driveId'>, videoFile: File) => {
    const newId = crypto.randomUUID();
    await addVideo(newId, videoFile);

    setProjects(prevProjects => {
      return prevProjects.map(p => {
        if (p.id === activeProjectId) {
          const serialMatch = videoFile.name.match(/\d+/);
          const newSerialNumber = serialMatch ? serialMatch[0].padStart(5, '0') : (p.videos.length + 1).toString().padStart(5, '0');
          
          const newVideo: VideoClip = {
            ...videoMetadata,
            id: newId,
            serialNumber: newSerialNumber,
            syncStatus: 'local',
          };
          const updatedVideos = [...p.videos, newVideo].sort((a,b) => a.serialNumber.localeCompare(b.serialNumber));
          return { ...p, videos: updatedVideos };
        }
        return p;
      });
    });
  };

  const handleDeleteVideo = async (videoId: string) => {
      if (!window.confirm("هل أنت متأكد من حذف هذا المقطع؟")) return;
      
      await deleteVideo(videoId);

      setProjects(prev => prev.map(p => {
        if (p.id === activeProjectId) {
            return {
                ...p,
                videos: p.videos.filter(v => v.id !== videoId)
            };
        }
        return p;
      }));
  }

  const handleDownloadProject = async () => {
    if (!activeProject || activeProject.videos.length === 0) {
        alert("لا توجد مقاطع فيديو في هذا المشروع لتنزيلها.");
        return;
    }

    // A small toast-like notification would be better here in a real app
    alert(`جاري تجهيز ${activeProject.videos.length} ملفًا للتنزيل. قد يتطلب المتصفح موافقتك لكل ملف.`);

    for (const clip of activeProject.videos) {
        try {
            const videoFile = await getVideo(clip.id);
            if (videoFile) {
                const link = document.createElement('a');
                // The name of the downloaded file will be the original name
                link.download = videoFile.name; 
                const url = URL.createObjectURL(videoFile);
                link.href = url;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
                 // A small delay to help browsers manage multiple downloads
                await new Promise(resolve => setTimeout(resolve, 500));
            } else {
                 console.warn(`Could not find video file for clip: ${clip.name}`);
            }
        } catch (error) {
            console.error(`Failed to download file ${clip.name}:`, error);
        }
    }
};

  const filteredClips = useMemo(() => {
    if (!activeProject) return [];
    const sortedVideos = [...activeProject.videos].sort((a, b) => a.serialNumber.localeCompare(b.serialNumber));
    if (!searchTerm) return sortedVideos;
    
    const lowerCaseSearchTerm = searchTerm.toLowerCase();

    return sortedVideos.filter(clip =>
        clip.name.toLowerCase().includes(lowerCaseSearchTerm) ||
        clip.description.toLowerCase().includes(lowerCaseSearchTerm) ||
        clip.notes.toLowerCase().includes(lowerCaseSearchTerm) ||
        clip.serialNumber.includes(searchTerm) ||
        formatDurationForSearch(clip.duration).includes(searchTerm) ||
        formatDateForSearch(clip.uploadDate).toLowerCase().includes(lowerCaseSearchTerm)
    );
  }, [activeProject, searchTerm]);

  if (isDbLoading) {
      return (
          <div className="w-screen h-screen flex items-center justify-center">
              <Spinner text="جاري تحميل بياناتك..." />
          </div>
      );
  }

  return (
    <div className="flex h-screen bg-gray-900 text-gray-200">
      <Sidebar 
        projects={projects}
        activeProjectId={activeProjectId}
        onSelectProject={setActiveProjectId}
        onAddProject={handleAddProject}
        onDeleteProject={handleDeleteProject}
        onOpenSettingsModal={() => setSettingsModalOpen(true)}
      />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          activeProjectName={activeProject?.name}
          searchTerm={searchTerm} 
          onSearchChange={setSearchTerm}
          onOpenUploadModal={() => setUploadModalOpen(true)}
          isUploadDisabled={!activeProject}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          onDownloadProject={handleDownloadProject}
        />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
            {viewMode === 'grid' ? (
                <VideoGrid 
                    videos={filteredClips} 
                    onSelectClip={setSelectedClip} 
                    hasProjects={projects.length > 0}
                    activeProject={!!activeProject}
                />
            ) : (
                <VideoTable
                    videos={filteredClips}
                    onSelectClip={setSelectedClip}
                    onDeleteClip={handleDeleteVideo}
                    hasProjects={projects.length > 0}
                    activeProject={!!activeProject}
                />
            )}
        </main>
      </div>
      {selectedClip && (
        <VideoDetailModal clip={selectedClip} onClose={() => setSelectedClip(null)} />
      )}
      {isUploadModalOpen && activeProject && (
        <UploadVideoModal 
            onClose={() => setUploadModalOpen(false)}
            onAddVideo={handleAddVideo}
        />
      )}
       {isSettingsModalOpen && (
        <SettingsModal 
            onClose={() => setSettingsModalOpen(false)}
            currentViewMode={viewMode}
            onViewModeChange={setViewMode}
        />
      )}
    </div>
  );
};

export default App;