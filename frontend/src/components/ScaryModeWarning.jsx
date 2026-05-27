import React from 'react';
import { Flame, AlertTriangle } from 'lucide-react';

const ScaryModeWarning = ({ secondsRemaining, onKeepWriting }) => {
  if (secondsRemaining > 3) return null;

  const urgency = secondsRemaining <= 1 ? 'critical' : 'warning';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[60] animate-pulse">
      <div className={`
        ${urgency === 'critical'
          ? 'bg-gradient-to-br from-red-600 to-red-800 animate-shake'
          : 'bg-gradient-to-br from-orange-500 to-red-600'
        }
        text-white rounded-2xl shadow-2xl p-8 max-w-md mx-4 transform scale-110
      `}>
        <div className="text-center">
          {urgency === 'critical' ? (
            <Flame size={80} className="mx-auto mb-4 animate-bounce" />
          ) : (
            <AlertTriangle size={80} className="mx-auto mb-4 animate-pulse" />
          )}

          <h2 className="text-4xl font-black mb-2">
            {urgency === 'critical' ? '🔥 DELETING NOW!' : '⚠️ WARNING!'}
          </h2>

          <p className="text-6xl font-black mb-4 animate-pulse">
            {secondsRemaining}
          </p>

          <p className="text-xl font-bold mb-6">
            {urgency === 'critical'
              ? 'Your text is being DELETED!'
              : 'KEEP TYPING OR LOSE EVERYTHING!'
            }
          </p>

          <button
            onClick={onKeepWriting}
            className="w-full py-4 px-6 bg-white text-red-600 rounded-xl font-black text-lg hover:bg-gray-100 transition-all transform hover:scale-105 shadow-xl"
          >
            KEEP WRITING! ✍️
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScaryModeWarning;
