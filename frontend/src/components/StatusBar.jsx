import React from 'react';
import { CheckCircle, AlertCircle, Info, Loader } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Badge from './ui/Badge';

const StatusBar = ({ status, wordCount, selection, cursorPosition }) => {
  const getStatusIcon = () => {
    switch (status.type) {
      case 'success':
        return <CheckCircle size={14} className="text-green-600" />;
      case 'error':
        return <AlertCircle size={14} className="text-red-600" />;
      case 'loading':
        return <Loader size={14} className="text-blue-600 animate-spin" />;
      default:
        return <Info size={14} className="text-gray-500" />;
    }
  };

  const getStatusVariant = () => {
    switch (status.type) {
      case 'success':
        return 'success';
      case 'error':
        return 'danger';
      case 'loading':
        return 'info';
      default:
        return 'default';
    }
  };

  return (
    <footer className="bg-white border-t border-gray-200 px-6 py-2.5 shadow-sm">
      <div className="flex items-center justify-between text-xs">
        {/* Status Message */}
        <AnimatePresence mode="wait">
          <motion.div
            key={status.message}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="flex items-center gap-2"
          >
            {getStatusIcon()}
            <span className="text-gray-600 font-medium">{status.message}</span>
          </motion.div>
        </AnimatePresence>

        {/* Statistics */}
        <div className="flex items-center gap-3 text-gray-500">
          {selection && selection.length > 0 && (
            <Badge variant="primary" size="sm" animate={false}>
              {selection.length} chars selected
            </Badge>
          )}
          {cursorPosition && (
            <span className="font-mono">
              Ln <strong className="text-gray-700">{cursorPosition.line}</strong>,
              Col <strong className="text-gray-700">{cursorPosition.column}</strong>
            </span>
          )}
          <div className="w-px h-4 bg-gray-300" />
          <span>
            <strong className="text-gray-700">{wordCount.words}</strong> words
          </span>
          <span>
            <strong className="text-gray-700">{wordCount.chars}</strong> characters
          </span>
        </div>
      </div>
    </footer>
  );
};

export default StatusBar;
