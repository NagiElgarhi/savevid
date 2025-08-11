import React from 'react';
import { CloudUploadIcon, CloudDoneIcon, CloudErrorIcon } from './icons/Icons';
import type { SyncStatus } from '../types';

interface SyncStatusIconProps {
  status: SyncStatus;
}

const SyncStatusIcon: React.FC<SyncStatusIconProps> = ({ status }) => {
  const statusConfig = {
    local: {
      Icon: CloudUploadIcon,
      color: 'text-gray-500',
      title: 'محلي فقط. جاهز للمزامنة.',
      animation: '',
    },
    syncing: {
      Icon: CloudUploadIcon,
      color: 'text-blue-400',
      title: 'جاري المزامنة...',
      animation: 'animate-pulse',
    },
    synced: {
      Icon: CloudDoneIcon,
      color: 'text-green-400',
      title: 'تمت المزامنة بنجاح.',
      animation: '',
    },
    error: {
      Icon: CloudErrorIcon,
      color: 'text-red-400',
      title: 'فشلت المزامنة. حاول مرة أخرى.',
      animation: '',
    },
  };

  if (status === 'local') {
    return null; // Don't show an icon for local, it's the default state
  }

  const { Icon, color, title, animation } = statusConfig[status];

  return (
    <div className={`relative group p-1.5 bg-gray-900/50 rounded-full ${animation}`} title={title}>
      <Icon className={`w-5 h-5 ${color}`} />
    </div>
  );
};

export default SyncStatusIcon;
