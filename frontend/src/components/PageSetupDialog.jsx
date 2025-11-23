import React, { useState, useEffect } from 'react';
import { X, FileText, RotateCw } from 'lucide-react';

// Page size presets (in inches)
const PAGE_SIZES = {
  'letter': { name: 'Letter', width: 8.5, height: 11 },
  'legal': { name: 'Legal', width: 8.5, height: 14 },
  'a4': { name: 'A4', width: 8.27, height: 11.69 },
  'a5': { name: 'A5', width: 5.83, height: 8.27 },
  'b5': { name: 'B5', width: 6.93, height: 9.84 },
  'executive': { name: 'Executive', width: 7.25, height: 10.5 },
  'custom': { name: 'Custom', width: null, height: null }
};

const PageSetupDialog = ({ isOpen, onClose, pageSettings, onApply }) => {
  const [pageSize, setPageSize] = useState('a4');
  const [orientation, setOrientation] = useState('portrait');
  const [customWidth, setCustomWidth] = useState(8.27);
  const [customHeight, setCustomHeight] = useState(11.69);
  const [margins, setMargins] = useState({
    top: 1,
    bottom: 1,
    left: 1,
    right: 1
  });

  // Load current settings when dialog opens
  useEffect(() => {
    if (isOpen && pageSettings) {
      // Convert from twips to inches if needed
      const twipsToInches = (twips) => twips / 1440;

      if (pageSettings.width && pageSettings.height) {
        const width = twipsToInches(pageSettings.width);
        const height = twipsToInches(pageSettings.height);

        // Determine orientation
        if (width > height) {
          setOrientation('landscape');
        } else {
          setOrientation('portrait');
        }

        // Find matching page size
        const effectiveWidth = Math.min(width, height);
        const effectiveHeight = Math.max(width, height);

        let foundSize = 'custom';
        for (const [key, size] of Object.entries(PAGE_SIZES)) {
          if (key === 'custom') continue;
          if (Math.abs(size.width - effectiveWidth) < 0.1 && Math.abs(size.height - effectiveHeight) < 0.1) {
            foundSize = key;
            break;
          }
        }
        setPageSize(foundSize);
        setCustomWidth(effectiveWidth);
        setCustomHeight(effectiveHeight);
      }

      if (pageSettings.margins) {
        setMargins({
          top: twipsToInches(pageSettings.margins.top || 1440),
          bottom: twipsToInches(pageSettings.margins.bottom || 1440),
          left: twipsToInches(pageSettings.margins.left || 1440),
          right: twipsToInches(pageSettings.margins.right || 1440)
        });
      }
    }
  }, [isOpen, pageSettings]);

  // Update custom dimensions when preset is selected
  useEffect(() => {
    if (pageSize !== 'custom') {
      const size = PAGE_SIZES[pageSize];
      setCustomWidth(size.width);
      setCustomHeight(size.height);
    }
  }, [pageSize]);

  const handleApply = () => {
    // Convert inches to twips (1 inch = 1440 twips)
    const inchesToTwips = (inches) => Math.round(inches * 1440);

    let width = customWidth;
    let height = customHeight;

    // Swap dimensions for landscape
    if (orientation === 'landscape') {
      [width, height] = [height, width];
    }

    const settings = {
      width: inchesToTwips(width),
      height: inchesToTwips(height),
      orientation,
      margins: {
        top: inchesToTwips(margins.top),
        bottom: inchesToTwips(margins.bottom),
        left: inchesToTwips(margins.left),
        right: inchesToTwips(margins.right)
      }
    };

    onApply(settings);
    onClose();
  };

  if (!isOpen) return null;

  // Calculate preview dimensions
  const previewScale = 0.5;
  const previewWidth = (orientation === 'landscape' ? customHeight : customWidth) * 20 * previewScale;
  const previewHeight = (orientation === 'landscape' ? customWidth : customHeight) * 20 * previewScale;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-[550px]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2 text-gray-700 font-semibold">
            <FileText size={20} />
            <span>Page Setup</span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <div className="grid grid-cols-2 gap-6">
            {/* Left Column - Settings */}
            <div className="space-y-4">
              {/* Page Size */}
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">
                  Page Size
                </label>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {Object.entries(PAGE_SIZES).map(([key, size]) => (
                    <option key={key} value={key}>
                      {size.name} {size.width && `(${size.width}" x ${size.height}")`}
                    </option>
                  ))}
                </select>
              </div>

              {/* Custom Dimensions */}
              {pageSize === 'custom' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Width (inches)</label>
                    <input
                      type="number"
                      value={customWidth}
                      onChange={(e) => setCustomWidth(parseFloat(e.target.value) || 0)}
                      step="0.1"
                      min="1"
                      max="50"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Height (inches)</label>
                    <input
                      type="number"
                      value={customHeight}
                      onChange={(e) => setCustomHeight(parseFloat(e.target.value) || 0)}
                      step="0.1"
                      min="1"
                      max="50"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              )}

              {/* Orientation */}
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">
                  Orientation
                </label>
                <div className="flex gap-3">
                  <button
                    onClick={() => setOrientation('portrait')}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-colors ${
                      orientation === 'portrait'
                        ? 'border-blue-500 bg-blue-50 text-blue-600'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="w-4 h-6 border-2 border-current rounded-sm" />
                    Portrait
                  </button>
                  <button
                    onClick={() => setOrientation('landscape')}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-colors ${
                      orientation === 'landscape'
                        ? 'border-blue-500 bg-blue-50 text-blue-600'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="w-6 h-4 border-2 border-current rounded-sm" />
                    Landscape
                  </button>
                </div>
              </div>

              {/* Margins */}
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">
                  Margins (inches)
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Top</label>
                    <input
                      type="number"
                      value={margins.top}
                      onChange={(e) => setMargins({ ...margins, top: parseFloat(e.target.value) || 0 })}
                      step="0.1"
                      min="0"
                      max="5"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Bottom</label>
                    <input
                      type="number"
                      value={margins.bottom}
                      onChange={(e) => setMargins({ ...margins, bottom: parseFloat(e.target.value) || 0 })}
                      step="0.1"
                      min="0"
                      max="5"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Left</label>
                    <input
                      type="number"
                      value={margins.left}
                      onChange={(e) => setMargins({ ...margins, left: parseFloat(e.target.value) || 0 })}
                      step="0.1"
                      min="0"
                      max="5"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Right</label>
                    <input
                      type="number"
                      value={margins.right}
                      onChange={(e) => setMargins({ ...margins, right: parseFloat(e.target.value) || 0 })}
                      step="0.1"
                      min="0"
                      max="5"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Preview */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Preview
              </label>
              <div className="border border-gray-200 rounded-lg bg-gray-100 p-4 flex items-center justify-center h-64">
                <div
                  className="bg-white shadow-lg relative"
                  style={{
                    width: `${previewWidth}px`,
                    height: `${previewHeight}px`,
                    maxWidth: '100%',
                    maxHeight: '200px'
                  }}
                >
                  {/* Margin indicators */}
                  <div
                    className="absolute border border-dashed border-blue-300"
                    style={{
                      top: `${margins.top * 10 * previewScale}px`,
                      bottom: `${margins.bottom * 10 * previewScale}px`,
                      left: `${margins.left * 10 * previewScale}px`,
                      right: `${margins.right * 10 * previewScale}px`
                    }}
                  />
                  {/* Content lines */}
                  <div
                    className="absolute flex flex-col gap-1"
                    style={{
                      top: `${(margins.top * 10 + 5) * previewScale}px`,
                      left: `${(margins.left * 10 + 5) * previewScale}px`,
                      right: `${(margins.right * 10 + 5) * previewScale}px`
                    }}
                  >
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="h-1 bg-gray-300 rounded" style={{ width: `${80 - i * 10}%` }} />
                    ))}
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-500 text-center mt-2">
                {(orientation === 'landscape' ? customHeight : customWidth).toFixed(2)}" x {(orientation === 'landscape' ? customWidth : customHeight).toFixed(2)}"
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-xl">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleApply}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
          >
            <FileText size={16} />
            Apply
          </button>
        </div>
      </div>
    </div>
  );
};

export default PageSetupDialog;
