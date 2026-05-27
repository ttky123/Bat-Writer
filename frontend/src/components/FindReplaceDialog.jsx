import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Replace, X, ChevronUp, ChevronDown, CaseSensitive, Regex } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './ui/Button';
import Card from './ui/Card';
import Badge from './ui/Badge';

const FindReplaceDialog = ({ isOpen, onClose, quillRef }) => {
  const [findText, setFindText] = useState('');
  const [replaceText, setReplaceText] = useState('');
  const [matchCase, setMatchCase] = useState(false);
  const [useRegex, setUseRegex] = useState(false);
  const [currentMatch, setCurrentMatch] = useState(0);
  const [totalMatches, setTotalMatches] = useState(0);
  const [matches, setMatches] = useState([]);
  const findInputRef = useRef(null);

  // Focus find input when dialog opens
  useEffect(() => {
    if (isOpen && findInputRef.current) {
      findInputRef.current.focus();
    }
  }, [isOpen]);

  // Clear highlights when dialog closes
  useEffect(() => {
    if (!isOpen) {
      clearHighlights();
    }
  }, [isOpen]);

  // Get Quill instance
  const getQuill = useCallback(() => {
    if (quillRef && quillRef.current) {
      return quillRef.current.getEditor();
    }
    return null;
  }, [quillRef]);

  // Clear all highlights
  const clearHighlights = useCallback(() => {
    const quill = getQuill();
    if (!quill) return;

    const length = quill.getLength();
    quill.formatText(0, length, 'background', false);
    setMatches([]);
    setTotalMatches(0);
    setCurrentMatch(0);
  }, [getQuill]);

  // Find all matches in the document
  const findAllMatches = useCallback(() => {
    const quill = getQuill();
    if (!quill || !findText) {
      clearHighlights();
      return [];
    }

    const text = quill.getText();
    const foundMatches = [];

    try {
      let searchPattern;
      if (useRegex) {
        const flags = matchCase ? 'g' : 'gi';
        searchPattern = new RegExp(findText, flags);
      } else {
        // Escape special regex characters for literal search
        const escapedText = findText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const flags = matchCase ? 'g' : 'gi';
        searchPattern = new RegExp(escapedText, flags);
      }

      let match;
      while ((match = searchPattern.exec(text)) !== null) {
        foundMatches.push({
          index: match.index,
          length: match[0].length,
          text: match[0]
        });
        // Prevent infinite loop for zero-length matches
        if (match[0].length === 0) {
          searchPattern.lastIndex++;
        }
      }
    } catch (e) {
      // Invalid regex
      console.error('Invalid regex:', e);
      return [];
    }

    return foundMatches;
  }, [findText, matchCase, useRegex, getQuill, clearHighlights]);

  // Update highlights when search changes
  useEffect(() => {
    if (!isOpen || !findText) {
      clearHighlights();
      return;
    }

    const quill = getQuill();
    if (!quill) return;

    // Clear previous highlights
    const length = quill.getLength();
    quill.formatText(0, length, 'background', false);

    // Find all matches
    const foundMatches = findAllMatches();
    setMatches(foundMatches);
    setTotalMatches(foundMatches.length);

    // Highlight all matches
    foundMatches.forEach((match, idx) => {
      const highlightColor = idx === currentMatch ? '#ffeb3b' : '#fff59d';
      quill.formatText(match.index, match.length, 'background', highlightColor);
    });

    // Scroll to current match
    if (foundMatches.length > 0 && currentMatch < foundMatches.length) {
      const match = foundMatches[currentMatch];
      quill.setSelection(match.index, match.length);
    }
  }, [findText, matchCase, useRegex, isOpen, currentMatch, findAllMatches, getQuill, clearHighlights]);

  // Navigate to next match
  const findNext = () => {
    if (totalMatches === 0) return;
    setCurrentMatch((prev) => (prev + 1) % totalMatches);
  };

  // Navigate to previous match
  const findPrevious = () => {
    if (totalMatches === 0) return;
    setCurrentMatch((prev) => (prev - 1 + totalMatches) % totalMatches);
  };

  // Replace current match
  const handleReplace = () => {
    const quill = getQuill();
    if (!quill || matches.length === 0 || currentMatch >= matches.length) return;

    const match = matches[currentMatch];

    // Delete the matched text and insert replacement
    quill.deleteText(match.index, match.length);
    quill.insertText(match.index, replaceText);

    // Re-find matches after replacement
    setTimeout(() => {
      const newMatches = findAllMatches();
      setMatches(newMatches);
      setTotalMatches(newMatches.length);

      // Adjust current match index
      if (currentMatch >= newMatches.length) {
        setCurrentMatch(Math.max(0, newMatches.length - 1));
      }
    }, 0);
  };

  // Replace all matches
  const handleReplaceAll = () => {
    const quill = getQuill();
    if (!quill || matches.length === 0) return;

    // Replace from end to beginning to preserve indices
    const sortedMatches = [...matches].sort((a, b) => b.index - a.index);

    sortedMatches.forEach((match) => {
      quill.deleteText(match.index, match.length);
      quill.insertText(match.index, replaceText);
    });

    // Clear matches after replace all
    setMatches([]);
    setTotalMatches(0);
    setCurrentMatch(0);
    clearHighlights();
  };

  // Handle keyboard shortcuts
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      if (e.shiftKey) {
        findPrevious();
      } else {
        findNext();
      }
      e.preventDefault();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, x: 100, y: -20 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: 100, y: -20 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="fixed top-20 right-6 bg-white rounded-xl shadow-2xl border-2 border-gray-200 z-50 w-96 overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b-2 border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="flex items-center gap-2 text-blue-900 font-bold">
              <Search size={20} />
              <span>Find & Replace</span>
            </div>
            <motion.button
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 transition-colors p-1 rounded-lg hover:bg-white/50"
            >
              <X size={20} />
            </motion.button>
          </div>

          {/* Body */}
          <div className="p-5 space-y-4 bg-gradient-to-br from-white to-gray-50">
            {/* Find Input */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Find</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input
                    ref={findInputRef}
                    type="text"
                    value={findText}
                    onChange={(e) => {
                      setFindText(e.target.value);
                      setCurrentMatch(0);
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="Search text..."
                    className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium pr-16"
                  />
                  {totalMatches > 0 && (
                    <Badge
                      variant="primary"
                      size="sm"
                      className="absolute right-2 top-1/2 -translate-y-1/2"
                    >
                      {currentMatch + 1}/{totalMatches}
                    </Badge>
                  )}
                </div>
                <Button
                  variant="icon"
                  onClick={findPrevious}
                  disabled={totalMatches === 0}
                  title="Previous (Shift+Enter)"
                >
                  <ChevronUp size={18} />
                </Button>
                <Button
                  variant="icon"
                  onClick={findNext}
                  disabled={totalMatches === 0}
                  title="Next (Enter)"
                >
                  <ChevronDown size={18} />
                </Button>
              </div>
            </div>

            {/* Replace Input */}
            <div className="space-y-2">
              <label className="text-sm font-bold text-gray-700">Replace with</label>
              <input
                type="text"
                value={replaceText}
                onChange={(e) => setReplaceText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Replace text..."
                className="w-full px-4 py-2.5 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium"
              />
            </div>

            {/* Options */}
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setMatchCase(!matchCase)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all border-2 ${
                  matchCase
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white border-blue-600 shadow-md'
                    : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'
                }`}
                title="Match Case"
              >
                <CaseSensitive size={16} />
                <span>Match Case</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setUseRegex(!useRegex)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all border-2 ${
                  useRegex
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white border-purple-600 shadow-md'
                    : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'
                }`}
                title="Use Regular Expression"
              >
                <Regex size={16} />
                <span>Regex</span>
              </motion.button>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2 pt-2">
              <Button
                variant="primary"
                size="md"
                onClick={handleReplace}
                disabled={totalMatches === 0}
                icon={Replace}
                className="w-full"
              >
                Replace
              </Button>
              <Button
                variant="success"
                size="md"
                onClick={handleReplaceAll}
                disabled={totalMatches === 0}
                className="w-full font-bold"
              >
                Replace All {totalMatches > 0 && `(${totalMatches})`}
              </Button>
            </div>

            {/* Status */}
            {findText && totalMatches === 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="bg-gradient-to-br from-red-50 to-orange-50 border-red-200 text-center">
                  <p className="text-sm text-red-700 font-medium">❌ No matches found</p>
                </Card>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FindReplaceDialog;
