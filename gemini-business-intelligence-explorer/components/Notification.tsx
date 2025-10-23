import React from 'react';
import { InformationCircleIcon, XIcon } from './icons';

interface NotificationProps {
    message: string | null;
    onDismiss: () => void;
}

const Notification: React.FC<NotificationProps> = ({ message, onDismiss }) => {
    if (!message) {
        return null;
    }

    return (
        <div className="bg-yellow-900/50 border-b border-yellow-700 text-yellow-300 px-4 py-3" role="alert">
            <div className="flex items-center justify-between">
                <div className="flex items-center">
                    <InformationCircleIcon className="h-6 w-6 mr-3 text-yellow-400" />
                    <span className="text-sm">{message}</span>
                </div>
                <button onClick={onDismiss} aria-label="Dismiss" className="text-yellow-400 hover:text-yellow-200">
                    <XIcon className="h-5 w-5" />
                </button>
            </div>
        </div>
    );
};

export default Notification;
