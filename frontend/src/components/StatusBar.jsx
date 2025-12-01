import React from 'react';
import { CheckCircle, AlertCircle, Info, Loader } from 'lucide-react';

const StatusBar = ({ status, wordCount, selection, cursorPosition }) => {
  const getStatusIcon = () => {
    switch (status.type) {
      case 'success':
        return <CheckCircle size={16} className="text-green-600" />;
      case 'error':
        return <AlertCircle size={16} className="text-red-600" />;
      case 'loading':
        return <Loader size={16} className="text-blue-600 animate-spin" />;
      default:
        return <Info size={16} className="text-gray-600" />;
    }
  };

  const getStatusColor = () => {
    switch (status.type) {
      case 'success':
        return 'text-green-700';
      case 'error':
        return 'text-red-700';
      case 'loading':
        return 'text-blue-700';
      default:
        return 'text-gray-700';
    }
  };

  return (
    <footer className="bg-gray-100 border-t border-gray-300 px-6 py-3">
      <div className="flex items-center justify-between text-sm">
        <div className={`flex items-center gap-2 font-medium ${getStatusColor()}`}>
          {getStatusIcon()}
          <span>{status.message}</span>
        </div>
        <div className="flex items-center gap-4 text-gray-600">
          {selection && selection.length > 0 && (
            <span className="text-blue-600 font-medium">
              Selected: <strong>{selection.length}</strong> chars
            </span>
          )}
          {cursorPosition && (
            <span>
              Ln: <strong className="text-gray-900">{cursorPosition.line}</strong>,
              Col: <strong className="text-gray-900">{cursorPosition.column}</strong>
            </span>
          )}
          <span className="border-l border-gray-300 pl-4">
            Words: <strong className="text-gray-900">{wordCount.words}</strong>
          </span>
          <span>
            Characters: <strong className="text-gray-900">{wordCount.chars}</strong>
          </span>
        </div>
      </div>
    </footer>
  );
};

export default StatusBar;
