import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Replace, X, ChevronUp, ChevronDown, CaseSensitive, Regex } from 'lucide-react';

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

  if (!isOpen) return null;

  return (
    <div className="fixed top-20 right-6 bg-white rounded-lg shadow-2xl border border-gray-200 z-50 w-96">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50 rounded-t-lg">
        <div className="flex items-center gap-2 text-gray-700 font-medium">
          <Search size={18} />
          <span>Find & Replace</span>
        </div>
        <button
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700 transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      {/* Body */}
      <div className="p-4 space-y-4">
        {/* Find Input */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">Find</label>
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
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {totalMatches > 0 && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                  {currentMatch + 1}/{totalMatches}
                </span>
              )}
            </div>
            <button
              onClick={findPrevious}
              disabled={totalMatches === 0}
              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Previous (Shift+Enter)"
            >
              <ChevronUp size={18} />
            </button>
            <button
              onClick={findNext}
              disabled={totalMatches === 0}
              className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              title="Next (Enter)"
            >
              <ChevronDown size={18} />
            </button>
          </div>
        </div>

        {/* Replace Input */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-600">Replace with</label>
          <input
            type="text"
            value={replaceText}
            onChange={(e) => setReplaceText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Replace text..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Options */}
        <div className="flex gap-4">
          <button
            onClick={() => setMatchCase(!matchCase)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm transition-colors ${
              matchCase
                ? 'bg-blue-100 text-blue-700 border border-blue-300'
                : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200'
            }`}
            title="Match Case"
          >
            <CaseSensitive size={16} />
            <span>Aa</span>
          </button>
          <button
            onClick={() => setUseRegex(!useRegex)}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-sm transition-colors ${
              useRegex
                ? 'bg-blue-100 text-blue-700 border border-blue-300'
                : 'bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200'
            }`}
            title="Use Regular Expression"
          >
            <Regex size={16} />
            <span>.*</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <button
            onClick={handleReplace}
            disabled={totalMatches === 0}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Replace size={16} />
            Replace
          </button>
          <button
            onClick={handleReplaceAll}
            disabled={totalMatches === 0}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Replace All ({totalMatches})
          </button>
        </div>

        {/* Status */}
        {findText && totalMatches === 0 && (
          <p className="text-sm text-red-500 text-center">No matches found</p>
        )}
      </div>
    </div>
  );
};

export default FindReplaceDialog;
