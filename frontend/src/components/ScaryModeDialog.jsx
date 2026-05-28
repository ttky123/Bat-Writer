import React, { useState } from 'react';
import { Flame, AlertTriangle, Clock, Zap, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Card from './ui/Card';
import Badge from './ui/Badge';

const ScaryModeDialog = ({ isOpen, onClose, onStart }) => {
  const [sessionDuration, setSessionDuration] = useState(5); // minutes
  const [idleTimeout, setIdleTimeout] = useState(5); // seconds

  const handleStart = () => {
    onStart({
      sessionDuration: sessionDuration * 60, // convert to seconds
      idleTimeout: idleTimeout
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="lg"
      showCloseButton={false}
    >
      {/* Animated Header */}
      <motion.div
        className="relative overflow-hidden rounded-t-2xl -m-6 mb-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-red-600 via-orange-600 to-red-600 animate-gradient-x" />
        <div className="relative p-8 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  rotate: [0, 10, -10, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  repeatType: "reverse",
                }}
              >
                <Flame size={48} className="drop-shadow-lg" />
              </motion.div>
              <div>
                <h2 className="text-3xl font-black tracking-tight">Scary Writing Mode</h2>
                <p className="text-red-100 mt-1 font-medium">
                  Write fast or lose everything
                </p>
              </div>
            </div>
            <Badge variant="danger" size="lg" className="bg-white/20 border-white/30 text-white">
              EXTREME
            </Badge>
          </div>
        </div>
      </motion.div>

      {/* Warning Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="bg-gradient-to-br from-red-50 to-orange-50 border-red-200 mb-6">
          <div className="flex gap-4">
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
              }}
            >
              <AlertTriangle size={28} className="text-red-600 flex-shrink-0" />
            </motion.div>
            <div>
              <h3 className="font-black text-red-900 mb-3 text-lg flex items-center gap-2">
                ⚠️ DANGER ZONE
              </h3>
              <ul className="text-sm text-red-800 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-red-600 font-bold">•</span>
                  <span>Stop typing for <strong>{idleTimeout} seconds</strong> = <strong>ALL text DELETED</strong></span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600 font-bold">•</span>
                  <span><strong>NO UNDO</strong> - Once deleted, it's gone forever</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600 font-bold">•</span>
                  <span>Save important work <strong>before</strong> starting</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-600 font-bold">•</span>
                  <span>Designed to force continuous writing without overthinking</span>
                </li>
              </ul>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-6 mb-6"
      >
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Clock className="text-gray-600" size={20} />
            <h3 className="text-lg font-bold text-gray-900">Session Settings</h3>
          </div>

          {/* Session Duration */}
          <Card className="mb-4" padding="md">
            <label className="block text-sm font-bold text-gray-700 mb-3">
              Total Session Duration
            </label>
            <div className="flex items-center gap-6">
              <input
                type="range"
                min="1"
                max="30"
                value={sessionDuration}
                onChange={(e) => setSessionDuration(parseInt(e.target.value))}
                className="flex-1 h-3 bg-gradient-to-r from-red-200 to-orange-200 rounded-lg appearance-none cursor-pointer accent-red-600"
                style={{
                  background: `linear-gradient(to right, #ef4444 0%, #ef4444 ${(sessionDuration / 30) * 100}%, #fecaca ${(sessionDuration / 30) * 100}%, #fecaca 100%)`
                }}
              />
              <div className="text-right min-w-[100px] bg-gradient-to-br from-red-50 to-orange-50 px-4 py-2 rounded-lg border-2 border-red-200">
                <span className="text-3xl font-black text-red-600">{sessionDuration}</span>
                <span className="text-sm text-red-600 ml-1 font-bold">min</span>
              </div>
            </div>
            <p className="text-xs text-gray-600 mt-3 font-medium">
              💪 You'll have <strong className="text-red-600">{sessionDuration} minute{sessionDuration > 1 ? 's' : ''}</strong> to unleash your creativity
            </p>
          </Card>

          {/* Idle Timeout */}
          <Card padding="md">
            <label className="block text-sm font-bold text-gray-700 mb-3">
              Idle Time Before Deletion
            </label>
            <div className="flex items-center gap-6">
              <input
                type="range"
                min="3"
                max="15"
                value={idleTimeout}
                onChange={(e) => setIdleTimeout(parseInt(e.target.value))}
                className="flex-1 h-3 bg-gradient-to-r from-orange-200 to-red-200 rounded-lg appearance-none cursor-pointer accent-orange-600"
                style={{
                  background: `linear-gradient(to right, #f97316 0%, #f97316 ${((idleTimeout - 3) / 12) * 100}%, #fed7aa ${((idleTimeout - 3) / 12) * 100}%, #fed7aa 100%)`
                }}
              />
              <div className="text-right min-w-[100px] bg-gradient-to-br from-orange-50 to-red-50 px-4 py-2 rounded-lg border-2 border-orange-200">
                <span className="text-3xl font-black text-orange-600">{idleTimeout}</span>
                <span className="text-sm text-orange-600 ml-1 font-bold">sec</span>
              </div>
            </div>
            <p className="text-xs text-gray-600 mt-3 font-medium">
              ⚡ Text deleted if you pause for <strong className="text-orange-600">{idleTimeout} seconds</strong>
            </p>
          </Card>
        </div>

        {/* How it works */}
        <Card className="bg-gradient-to-br from-orange-50 via-red-50 to-orange-50 border-orange-300">
          <h4 className="font-black text-orange-900 mb-3 flex items-center gap-2 text-base">
            <Zap size={20} className="text-orange-600" />
            How It Works
          </h4>
          <ol className="text-sm text-orange-900 space-y-2 font-medium">
            <li className="flex gap-3">
              <span className="font-black text-orange-600">1.</span>
              <span>Click <strong>"Start Scary Mode"</strong> to begin the challenge</span>
            </li>
            <li className="flex gap-3">
              <span className="font-black text-orange-600">2.</span>
              <span>A countdown timer appears at the top of the screen</span>
            </li>
            <li className="flex gap-3">
              <span className="font-black text-orange-600">3.</span>
              <span>Keep typing to keep your text safe</span>
            </li>
            <li className="flex gap-3">
              <span className="font-black text-orange-600">4.</span>
              <span>Stop for <strong>{idleTimeout} seconds</strong> → Everything vanishes! 💀</span>
            </li>
            <li className="flex gap-3">
              <span className="font-black text-orange-600">5.</span>
              <span>Session ends when time runs out or you click <strong>"STOP"</strong></span>
            </li>
          </ol>
        </Card>

        {/* Tips */}
        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-300">
          <h4 className="font-black text-blue-900 mb-3 flex items-center gap-2 text-base">
            <Sparkles size={20} className="text-blue-600" />
            Pro Tips for Success
          </h4>
          <ul className="text-sm text-blue-900 space-y-2 font-medium">
            <li className="flex items-start gap-2">
              <span className="text-blue-600">💡</span>
              <span>Start with <strong>5-10 minutes</strong> if you're new to this</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">💡</span>
              <span>Use <strong>5-7 second</strong> idle timeout for maximum intensity</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">💡</span>
              <span><strong>Don't</strong> aim for perfection - just keep writing!</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-blue-600">💡</span>
              <span>Stream of consciousness is your friend here</span>
            </li>
          </ul>
        </Card>
      </motion.div>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="flex gap-4"
      >
        <Button
          variant="secondary"
          size="lg"
          onClick={onClose}
          className="flex-1"
        >
          Maybe Later
        </Button>
        <Button
          variant="danger"
          size="lg"
          onClick={handleStart}
          icon={Flame}
          className="flex-1 font-black text-lg shadow-xl"
        >
          START SCARY MODE
        </Button>
      </motion.div>
    </Modal>
  );
};

export default ScaryModeDialog;
