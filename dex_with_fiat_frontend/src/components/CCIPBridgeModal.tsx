'use client';

import { X } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { CCIPSimpleBridge } from './CCIPSimpleBridge';

interface CCIPBridgeModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function CCIPBridgeModal({ isOpen, onClose }: CCIPBridgeModalProps) {
    const { isDarkMode } = useTheme();
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm overflow-y-auto">
            <div className="min-h-full flex items-start justify-center p-4">
                <div className={`w-full max-w-3xl rounded-xl border shadow-2xl max-h-[90vh] flex flex-col ${isDarkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}>
                    <div className={`flex items-center justify-between px-4 py-3 border-b sticky top-0 z-10 ${isDarkMode ? 'border-gray-800 bg-gray-900' : 'border-gray-100 bg-white'}`}>
                        <h2 className="text-lg font-semibold">Bridge Tokens (CCIP)</h2>
                        <button onClick={onClose} className={`p-2 rounded-md ${isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`} aria-label="Close">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="overflow-y-auto p-2 md:p-3">
                        <CCIPSimpleBridge isDarkMode={isDarkMode} />
                    </div>
                </div>
            </div>
        </div>
    );
}
