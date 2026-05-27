import React, { useState, useEffect } from 'react';
import { FileText, AlignLeft, AlignCenter, AlignRight, Hash, Calendar, FileType } from 'lucide-react';
import { motion } from 'framer-motion';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Card from './ui/Card';

const HeaderFooterDialog = ({ isOpen, onClose, headerFooter, onApply }) => {
  const [activeTab, setActiveTab] = useState('header');
  const [headerText, setHeaderText] = useState('');
  const [footerText, setFooterText] = useState('');
  const [headerAlign, setHeaderAlign] = useState('center');
  const [footerAlign, setFooterAlign] = useState('center');
  const [includePageNumber, setIncludePageNumber] = useState(false);
  const [pageNumberPosition, setPageNumberPosition] = useState('footer'); // 'header' | 'footer'

  // Load current settings when dialog opens
  useEffect(() => {
    if (isOpen && headerFooter) {
      setHeaderText(headerFooter.header || '');
      setFooterText(headerFooter.footer || '');
      setHeaderAlign(headerFooter.headerAlign || 'center');
      setFooterAlign(headerFooter.footerAlign || 'center');
      setIncludePageNumber(headerFooter.includePageNumber || false);
      setPageNumberPosition(headerFooter.pageNumberPosition || 'footer');
    }
  }, [isOpen, headerFooter]);

  const handleApply = () => {
    onApply({
      header: headerText,
      footer: footerText,
      headerAlign,
      footerAlign,
      includePageNumber,
      pageNumberPosition
    });
    onClose();
  };

  const insertPageNumber = () => {
    if (activeTab === 'header') {
      setHeaderText(headerText + ' {PAGE} ');
    } else {
      setFooterText(footerText + ' {PAGE} ');
    }
  };

  const insertTotalPages = () => {
    if (activeTab === 'header') {
      setHeaderText(headerText + ' {NUMPAGES} ');
    } else {
      setFooterText(footerText + ' {NUMPAGES} ');
    }
  };

  const insertDate = () => {
    const date = new Date().toLocaleDateString();
    if (activeTab === 'header') {
      setHeaderText(headerText + date);
    } else {
      setFooterText(footerText + date);
    }
  };

  const currentText = activeTab === 'header' ? headerText : footerText;
  const setCurrentText = activeTab === 'header' ? setHeaderText : setFooterText;
  const currentAlign = activeTab === 'header' ? headerAlign : footerAlign;
  const setCurrentAlign = activeTab === 'header' ? setHeaderAlign : setFooterAlign;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Header & Footer"
      description="Add headers and footers to your document"
      size="lg"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-6"
      >
        {/* Tabs */}
        <div className="flex gap-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActiveTab('header')}
            className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all font-medium ${
              activeTab === 'header'
                ? 'bg-blue-50 text-blue-600 border-blue-500 shadow-sm'
                : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            Header
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActiveTab('footer')}
            className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all font-medium ${
              activeTab === 'footer'
                ? 'bg-blue-50 text-blue-600 border-blue-500 shadow-sm'
                : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            Footer
          </motion.button>
        </div>

        {/* Body */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {/* Text Input */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3">
              {activeTab === 'header' ? 'Header' : 'Footer'} Text
            </label>
            <textarea
              value={currentText}
              onChange={(e) => setCurrentText(e.target.value)}
              placeholder={`Enter ${activeTab} text...`}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent h-24 resize-none font-medium"
            />
          </div>

          {/* Insert Buttons */}
          <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
            <label className="block text-sm font-bold text-purple-900 mb-3">
              Quick Insert
            </label>
            <div className="flex gap-2 flex-wrap">
              <Button
                variant="ghost"
                size="sm"
                onClick={insertPageNumber}
                icon={Hash}
                className="bg-white border-2 border-purple-200 hover:bg-purple-50"
              >
                Page #
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={insertTotalPages}
                icon={FileType}
                className="bg-white border-2 border-purple-200 hover:bg-purple-50"
              >
                Total Pages
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={insertDate}
                icon={Calendar}
                className="bg-white border-2 border-purple-200 hover:bg-purple-50"
              >
                Date
              </Button>
            </div>
          </Card>

          {/* Alignment */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-3">
              Text Alignment
            </label>
            <div className="flex gap-2">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setCurrentAlign('left')}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
                  currentAlign === 'left'
                    ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-600 shadow-sm'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <AlignLeft size={18} />
                <span className="font-medium">Left</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setCurrentAlign('center')}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
                  currentAlign === 'center'
                    ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-600 shadow-sm'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <AlignCenter size={18} />
                <span className="font-medium">Center</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setCurrentAlign('right')}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
                  currentAlign === 'right'
                    ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-600 shadow-sm'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <AlignRight size={18} />
                <span className="font-medium">Right</span>
              </motion.button>
            </div>
          </div>

          {/* Preview */}
          <Card className="bg-gradient-to-br from-gray-50 to-slate-50 border-gray-300">
            <label className="block text-sm font-bold text-gray-700 mb-3">
              Preview
            </label>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="border-2 border-gray-200 rounded-lg bg-white overflow-hidden shadow-inner"
            >
              {/* Header Preview */}
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className={`px-4 py-3 border-b-2 border-dashed border-blue-200 text-sm text-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 ${
                  headerAlign === 'center' ? 'text-center' :
                  headerAlign === 'right' ? 'text-right' : 'text-left'
                }`}
              >
                {headerText || <span className="text-gray-400 italic">Header will appear here</span>}
              </motion.div>

              {/* Content Area */}
              <div className="h-24 flex items-center justify-center bg-gradient-to-br from-gray-50 to-white">
                <span className="text-gray-400 text-sm italic">Document Content</span>
              </div>

              {/* Footer Preview */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className={`px-4 py-3 border-t-2 border-dashed border-blue-200 text-sm text-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 ${
                  footerAlign === 'center' ? 'text-center' :
                  footerAlign === 'right' ? 'text-right' : 'text-left'
                }`}
              >
                {footerText || <span className="text-gray-400 italic">Footer will appear here</span>}
              </motion.div>
            </motion.div>
          </Card>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex gap-3 pt-2"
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
      </motion.div>
    </Modal>
  );
};

export default HeaderFooterDialog;
