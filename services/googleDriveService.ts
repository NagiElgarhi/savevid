declare global {
  interface Window {
    gapi: any;
    google: any;
  }
}

import type { VideoClip, GoogleUserProfile } from '../types';

const DISCOVERY_DOC = 'https://www.googleapis.com/discovery/v1/apis/drive/v3/rest';
const SCOPES = 'https://www.googleapis.com/auth/drive.file';
const APP_FOLDER_NAME = 'VideoPortfolioApp';

let tokenClient: any | null = null;
let appFolderId: string | null = null;

export const initGoogleClients = (
    clientId: string,
    onGapiLoad: () => void,
    onGisLoad: () => void,
    onAuthSuccess: (tokenResponse: any) => void
): Promise<void> => {
    return new Promise((resolve, reject) => {
        let gapiReady = false;
        let gisReady = false;

        const checkAndResolve = () => {
            if (gapiReady && gisReady) {
                resolve();
            }
        };

        const initializeGapiClient = () => {
            window.gapi.load('client', () => {
                window.gapi.client.init({
                    discoveryDocs: [DISCOVERY_DOC],
                }).then(() => {
                    gapiReady = true;
                    onGapiLoad();
                    checkAndResolve();
                }).catch((err: any) => {
                    console.error('GAPI client init error:', err);
                    reject(err);
                });
            });
        };

        const initializeGisClient = () => {
            try {
                tokenClient = window.google.accounts.oauth2.initTokenClient({
                    client_id: clientId,
                    scope: SCOPES,
                    callback: (tokenResponse: any) => {
                        if (tokenResponse.error) {
                            const err = tokenResponse.error_description || tokenResponse.error;
                            console.error('Auth Error:', err);
                            alert(`خطأ في المصادقة: ${err}`);
                            return;
                        }
                        onAuthSuccess(tokenResponse);
                    },
                });
                gisReady = true;
                onGisLoad();
                checkAndResolve();
            } catch (err) {
                 console.error('GIS token client init error:', err);
                 reject(err);
            }
        };

        function waitForGlobal(name: 'gapi' | 'google', callback: () => void) {
            const maxRetries = 50; // 5 seconds
            let retries = 0;
            const interval = setInterval(() => {
                let isReady = false;
                if (name === 'gapi' && window.gapi && window.gapi.load) {
                    isReady = true;
                } else if (name === 'google' && window.google && window.google.accounts && window.google.accounts.oauth2) {
                    isReady = true;
                }

                if (isReady) {
                    clearInterval(interval);
                    callback();
                } else if (retries >= maxRetries) {
                    clearInterval(interval);
                    console.error(`Failed to load Google script '${name}' after 5 seconds.`);
                    reject(new Error(`Timed out waiting for Google script: ${name}`));
                }
                retries++;
            }, 100);
        }

        waitForGlobal('gapi', initializeGapiClient);
        waitForGlobal('google', initializeGisClient);
    });
};

export const signIn = () => {
    if (!tokenClient) {
        console.error("Token client not initialized. Cannot sign in.");
        alert("فشلت تهيئة Google. يرجى التحقق من معرّف العميل الخاص بك وتحديث الصفحة.");
        return;
    }
    // Use prompt: '' for a better UX. It will only prompt if absolutely necessary.
    tokenClient.requestAccessToken({ prompt: '' });
};

export const signOut = () => {
    const token = window.gapi?.client?.getToken();
    if (token) {
        window.google?.accounts?.oauth2?.revoke(token.access_token, () => {
            console.log('Access token revoked.');
        });
        window.gapi.client.setToken(null);
    }
};

const findOrCreateAppFolder = async (): Promise<string> => {
    if (appFolderId) return appFolderId;

    const response = await window.gapi.client.drive.files.list({
        q: `mimeType='application/vnd.google-apps.folder' and name='${APP_FOLDER_NAME}' and trashed=false`,
        fields: 'files(id, name)',
    });

    const files = response.result.files;
    if (files && files.length > 0) {
        appFolderId = files[0].id!;
        return appFolderId;
    } else {
        const folderMetadata = {
            name: APP_FOLDER_NAME,
            mimeType: 'application/vnd.google-apps.folder',
        };
        const folderResponse = await window.gapi.client.drive.files.create({
            resource: folderMetadata,
            fields: 'id',
        });
        appFolderId = folderResponse.result.id!;
        return appFolderId;
    }
};

export const uploadVideoToDrive = async (videoFile: File, clipMetadata: Omit<VideoClip, 'thumbnailDataUrl'>): Promise<string> => {
    const folderId = await findOrCreateAppFolder();

    const fileMetadata = {
        name: videoFile.name, // Use actual file name for upload to Drive
        parents: [folderId],
        description: `Clip Serial: ${clipMetadata.serialNumber} | Title: ${clipMetadata.name}`,
        appProperties: {
            // Store app-specific metadata here for retrieval later if needed
            id: clipMetadata.id,
            serialNumber: clipMetadata.serialNumber,
            duration: clipMetadata.duration.toString(),
            uploadDate: clipMetadata.uploadDate,
            clipName: clipMetadata.name, // The name within the app
            description: clipMetadata.description,
            notes: clipMetadata.notes,
        },
    };
    
    const form = new FormData();
    form.append('metadata', new Blob([JSON.stringify(fileMetadata)], { type: 'application/json' }));
    form.append('file', videoFile);

    const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${window.gapi.client.getToken().access_token}`,
        },
        body: form,
    });
    
    if (!response.ok) {
        const error = await response.json();
        console.error('Google Drive Upload Error:', error);
        throw new Error(`Upload failed: ${error.error.message}`);
    }

    const result = await response.json();
    return result.id;
};

export const fetchUserProfile = async (): Promise<GoogleUserProfile> => {
  const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: {
      'Authorization': `Bearer ${window.gapi.client.getToken().access_token}`
    }
  });
  if (!response.ok) {
    throw new Error('Failed to fetch user profile');
  }
  const profile = await response.json();
  return {
      name: profile.name,
      email: profile.email,
      picture: profile.picture
  };
};