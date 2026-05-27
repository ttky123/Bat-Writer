import React, { useState } from 'react';
import { Flame, X, AlertTriangle, Clock, Zap } from 'lucide-react';

const ScaryModeDialog = ({ isOpen, onClose, onStart }) => {
  const [sessionDuration, setSessionDuration] = useState(5); // minutes
  const [idleTimeout, setIdleTimeout] = useState(5); // seconds

  if (!isOpen) return null;

  const handleStart = () => {
    onStart({
      sessionDuration: sessionDuration * 60, // convert to seconds
      idleTimeout: idleTimeout
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gradient-to-r from-red-600 to-orange-600 text-white">
          <div className="flex items-center gap-3">
            <Flame size={32} className="animate-pulse" />
            <div>
              <h2 className="text-2xl font-bold">🔥 Scary Writing Mode</h2>
              <p className="text-sm text-red-100">Stop typing and watch your work vanish!</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Warning */}
        <div className="p-6 bg-red-50 border-b border-red-200">
          <div className="flex gap-4">
            <AlertTriangle size={24} className="text-red-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="font-bold text-red-900 mb-2">⚠️ WARNING: This mode is DANGEROUS!</h3>
              <ul className="text-sm text-red-800 space-y-1">
                <li>• If you stop typing for too long, <strong>ALL your text will be DELETED</strong></li>
                <li>• There is <strong>NO UNDO</strong> once text is deleted</li>
                <li>• Make sure to save important work before starting</li>
                <li>• This mode is designed to push you to write continuously</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Settings */}
        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Clock size={20} />
              Session Settings
            </h3>

            {/* Session Duration */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Total Session Duration
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="1"
                  max="30"
                  value={sessionDuration}
                  onChange={(e) => setSessionDuration(parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-red-600"
                />
                <div className="text-right min-w-[80px]">
                  <span className="text-2xl font-bold text-gray-900">{sessionDuration}</span>
                  <span className="text-sm text-gray-600 ml-1">min</span>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                You'll have {sessionDuration} minute{sessionDuration > 1 ? 's' : ''} to write
              </p>
            </div>

            {/* Idle Timeout */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Idle Time Before Deletion
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min="3"
                  max="15"
                  value={idleTimeout}
                  onChange={(e) => setIdleTimeout(parseInt(e.target.value))}
                  className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-red-600"
                />
                <div className="text-right min-w-[80px]">
                  <span className="text-2xl font-bold text-gray-900">{idleTimeout}</span>
                  <span className="text-sm text-gray-600 ml-1">sec</span>
                </div>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Text will be deleted if you don't type for {idleTimeout} seconds
              </p>
            </div>
          </div>

          {/* How it works */}
          <div className="bg-gradient-to-br from-orange-50 to-red-50 p-4 rounded-lg border border-orange-200">
            <h4 className="font-semibold text-orange-900 mb-2 flex items-center gap-2">
              <Zap size={18} />
              How It Works
            </h4>
            <ol className="text-sm text-orange-800 space-y-1 list-decimal list-inside">
              <li>Click "Start Scary Mode" to begin</li>
              <li>A countdown timer will appear showing time remaining</li>
              <li>Keep typing to keep your text safe</li>
              <li>If you stop typing for {idleTimeout} seconds, text will be deleted</li>
              <li>Session ends when time runs out or you click "Stop"</li>
            </ol>
          </div>

          {/* Tips */}
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-900 mb-2">💡 Tips for Success</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Start with shorter sessions (5-10 minutes)</li>
              <li>• Use 5-7 second idle timeout for intense focus</li>
              <li>• Don't worry about perfection - just keep writing</li>
              <li>• Write continuously, even if it's stream of consciousness</li>
            </ul>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="flex-1 px-6 py-3 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-100 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleStart}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-red-600 to-orange-600 text-white rounded-lg font-bold hover:from-red-700 hover:to-orange-700 transition-all transform hover:scale-105 shadow-lg flex items-center justify-center gap-2"
          >
            <Flame size={20} className="animate-pulse" />
            Start Scary Mode
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScaryModeDialog;
