

import React, { useState, useEffect } from 'react';
import { XIcon, DriveIcon, GoogleIcon, LogoutIcon } from './icons/Icons';
import type { GoogleUserProfile } from '../types';
import Spinner from './Spinner';

interface GoogleDriveModalProps {
  onClose: () => void;
  hasClientId: boolean;
  isApiReady: boolean;
  isInitializing: boolean;
  user: GoogleUserProfile | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

const GoogleDriveModal: React.FC<GoogleDriveModalProps> = ({ onClose, hasClientId, isApiReady, isInitializing, user, onSignIn, onSignOut }) => {
  const [clientIdInput, setClientIdInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveAndReload = () => {
    if (!clientIdInput.trim()) return;
    setIsSaving(true);
    localStorage.setItem('google-drive-client-id', clientIdInput.trim());
    // Reload to initialize the gapi scripts with the new client ID
    setTimeout(() => window.location.reload(), 500);
  };
  
  const handleSignOutAndClose = () => {
      onSignOut();
      onClose();
  }

  const renderContent = () => {
    if (user) {
      return (
        <div className="text-center">
            <img src={user.picture} alt={user.name} className="w-20 h-20 rounded-full mx-auto mb-4"/>
            <p className="font-semibold text-white text-lg">أهلاً بك، {user.name}</p>
            <p className="text-gray-400 mb-6">{user.email}</p>
            <p className="text-green-400 text-sm mb-6">أنت متصل وجاهز للمزامنة.</p>
            <button 
                onClick={handleSignOutAndClose} 
                className="w-full flex items-center justify-center gap-3 px-6 py-2.5 rounded-lg text-gray-200 bg-red-600/80 hover:bg-red-600 transition-colors font-semibold"
            >
                <LogoutIcon className="w-5 h-5" />
                <span>تسجيل الخروج</span>
            </button>
        </div>
      );
    }

    if (!hasClientId) {
        return (
            <>
                <p className="text-gray-400 mb-4">
                    لبدء المزامنة، يرجى إدخال معرّف عميل Google OAuth 2.0 الخاص بك. يمكنك الحصول عليه من Google Cloud Console.
                </p>

                <div className="mb-4">
                    <label htmlFor="clientId" className="block text-sm font-medium text-gray-300 mb-2">معرّف العميل (Client ID)</label>
                    <input
                        type="text"
                        id="clientId"
                        value={clientIdInput}
                        onChange={(e) => setClientIdInput(e.target.value)}
                        placeholder="يبدأ عادة بـ '...apps.googleusercontent.com'"
                        className="w-full bg-gray-900 border border-gray-700 text-gray-200 rounded-lg py-2 px-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                    />
                </div>
                {isSaving ? (
                    <div className="h-12 flex items-center justify-center">
                        <Spinner text="جاري الحفظ وإعادة التحميل..."/>
                    </div>
                ) : (
                    <button 
                        onClick={handleSaveAndReload}
                        disabled={!clientIdInput.trim()}
                        className="w-full mb-2 px-6 py-2 rounded-lg bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors disabled:bg-gray-600 disabled:cursor-not-allowed"
                    >
                        حفظ ومتابعة
                    </button>
                )}
            </>
        );
    }

    // Has Client ID, but not logged in
    return (
        <div className="text-center">
            <p className="text-gray-400 mb-6">
                تم حفظ معرّف العميل. أنت الآن جاهز لتسجيل الدخول.
            </p>
            {isInitializing ? (
                <div className="h-12 flex items-center justify-center">
                   <Spinner text="جاري تهيئة واجهة Google..."/>
                </div>
            ) : (
                <button
                    onClick={onSignIn}
                    disabled={!isApiReady}
                    className="w-full flex items-center justify-center gap-3 px-6 py-2.5 rounded-lg text-gray-800 bg-white hover:bg-gray-200 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <GoogleIcon className="w-5 h-5"/>
                    <span>تسجيل الدخول باستخدام Google</span>
                </button>
            )}
            {!isApiReady && !isInitializing && <p className="text-xs text-red-400 mt-2">فشلت تهيئة الواجهة. تحقق من معرّف العميل واتصالك بالإنترنت.</p>}
        </div>
    );
  };

  return (
    <div 
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-gray-800 rounded-xl w-full max-w-md shadow-2xl relative transform transition-all duration-300 scale-95 animate-modal-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-8">
            <div className="flex items-center gap-3 mb-6">
                <DriveIcon className="w-8 h-8 text-blue-400"/>
                <h2 className="text-2xl font-bold text-white">مزامنة Google Drive</h2>
            </div>
            {renderContent()}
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

export default GoogleDriveModal;