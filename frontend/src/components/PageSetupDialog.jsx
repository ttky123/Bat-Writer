import React, { useState, useEffect } from 'react';
import { FileText, RotateCw, Maximize, Minimize } from 'lucide-react';
import { motion } from 'framer-motion';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Card from './ui/Card';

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

  // Calculate preview dimensions
  const previewScale = 0.5;
  const previewWidth = (orientation === 'landscape' ? customHeight : customWidth) * 20 * previewScale;
  const previewHeight = (orientation === 'landscape' ? customWidth : customHeight) * 20 * previewScale;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Page Setup"
      description="Configure your document's page size and margins"
      size="lg"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="grid grid-cols-2 gap-6"
      >
        {/* Left Column - Settings */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-4"
        >
          {/* Page Size */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3">
              Page Size
            </label>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-medium bg-white"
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
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="grid grid-cols-2 gap-3"
            >
              <div>
                <label className="block text-xs text-gray-600 font-medium mb-1">Width (inches)</label>
                <input
                  type="number"
                  value={customWidth}
                  onChange={(e) => setCustomWidth(parseFloat(e.target.value) || 0)}
                  step="0.1"
                  min="1"
                  max="50"
                  className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 font-medium mb-1">Height (inches)</label>
                <input
                  type="number"
                  value={customHeight}
                  onChange={(e) => setCustomHeight(parseFloat(e.target.value) || 0)}
                  step="0.1"
                  min="1"
                  max="50"
                  className="w-full px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </motion.div>
          )}

          {/* Orientation */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3">
              Orientation
            </label>
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setOrientation('portrait')}
                className={`flex-1 flex flex-col items-center justify-center gap-2 px-4 py-4 rounded-lg border-2 transition-all ${
                  orientation === 'portrait'
                    ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-600 shadow-sm'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Minimize size={24} className="rotate-90" />
                <span className="font-medium">Portrait</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setOrientation('landscape')}
                className={`flex-1 flex flex-col items-center justify-center gap-2 px-4 py-4 rounded-lg border-2 transition-all ${
                  orientation === 'landscape'
                    ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-600 shadow-sm'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <Maximize size={24} />
                <span className="font-medium">Landscape</span>
              </motion.button>
            </div>
          </div>

          {/* Margins */}
          <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200">
            <label className="block text-sm font-bold text-orange-900 mb-3">
              Margins (inches)
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-orange-600 font-medium mb-1">Top</label>
                <input
                  type="number"
                  value={margins.top}
                  onChange={(e) => setMargins({ ...margins, top: parseFloat(e.target.value) || 0 })}
                  step="0.1"
                  min="0"
                  max="5"
                  className="w-full px-3 py-2 border-2 border-orange-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-xs text-orange-600 font-medium mb-1">Bottom</label>
                <input
                  type="number"
                  value={margins.bottom}
                  onChange={(e) => setMargins({ ...margins, bottom: parseFloat(e.target.value) || 0 })}
                  step="0.1"
                  min="0"
                  max="5"
                  className="w-full px-3 py-2 border-2 border-orange-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-xs text-orange-600 font-medium mb-1">Left</label>
                <input
                  type="number"
                  value={margins.left}
                  onChange={(e) => setMargins({ ...margins, left: parseFloat(e.target.value) || 0 })}
                  step="0.1"
                  min="0"
                  max="5"
                  className="w-full px-3 py-2 border-2 border-orange-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-xs text-orange-600 font-medium mb-1">Right</label>
                <input
                  type="number"
                  value={margins.right}
                  onChange={(e) => setMargins({ ...margins, right: parseFloat(e.target.value) || 0 })}
                  step="0.1"
                  min="0"
                  max="5"
                  className="w-full px-3 py-2 border-2 border-orange-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Right Column - Preview */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Card className="bg-gradient-to-br from-gray-50 to-slate-50 border-gray-300 h-full flex flex-col">
            <label className="block text-sm font-bold text-gray-700 mb-3">
              Preview
            </label>
            <div className="flex-1 flex items-center justify-center">
              <motion.div
                key={`${orientation}-${customWidth}-${customHeight}`}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white shadow-2xl relative border-2 border-gray-200"
                style={{
                  width: `${previewWidth}px`,
                  height: `${previewHeight}px`,
                  maxWidth: '100%',
                  maxHeight: '280px'
                }}
              >
                {/* Margin indicators */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="absolute border-2 border-dashed border-blue-400"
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
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + i * 0.05 }}
                      className="h-1 bg-gradient-to-r from-gray-400 to-gray-200 rounded"
                      style={{ width: `${80 - i * 10}%` }}
                    />
                  ))}
                </div>
              </motion.div>
            </div>
            <p className="text-sm text-gray-600 text-center mt-3 font-medium">
              {(orientation === 'landscape' ? customHeight : customWidth).toFixed(2)}" × {(orientation === 'landscape' ? customWidth : customHeight).toFixed(2)}"
            </p>
          </Card>
        </motion.div>
      </motion.div>

      {/* Actions */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="flex gap-3 mt-6"
      >
        <Button
          variant="secondary"
          size="lg"
          onClick={onClose}
          className="flex-1"
        >
          Cancel
        </Button>
        <Button
          variant="primary"
          size="lg"
          onClick={handleApply}
          icon={FileText}
          className="flex-1"
        >
          Apply Settings
        </Button>
      </motion.div>
    </Modal>
  );
};

export default PageSetupDialog;
