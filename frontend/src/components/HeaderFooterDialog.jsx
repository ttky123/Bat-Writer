import React, { useState, useEffect } from 'react';
import { X, FileText, AlignLeft, AlignCenter, AlignRight, Hash } from 'lucide-react';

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

  if (!isOpen) return null;

  const currentText = activeTab === 'header' ? headerText : footerText;
  const setCurrentText = activeTab === 'header' ? setHeaderText : setFooterText;
  const currentAlign = activeTab === 'header' ? headerAlign : footerAlign;
  const setCurrentAlign = activeTab === 'header' ? setHeaderAlign : setFooterAlign;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-[550px]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2 text-gray-700 font-semibold">
            <FileText size={20} />
            <span>Header & Footer</span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('header')}
            className={`flex-1 px-4 py-3 transition-colors ${
              activeTab === 'header'
                ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-500'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            Header
          </button>
          <button
            onClick={() => setActiveTab('footer')}
            className={`flex-1 px-4 py-3 transition-colors ${
              activeTab === 'footer'
                ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-500'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            Footer
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* Text Input */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              {activeTab === 'header' ? 'Header' : 'Footer'} Text
            </label>
            <textarea
              value={currentText}
              onChange={(e) => setCurrentText(e.target.value)}
              placeholder={`Enter ${activeTab} text...`}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 h-24 resize-none"
            />
          </div>

          {/* Insert Buttons */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Insert
            </label>
            <div className="flex gap-2">
              <button
                onClick={insertPageNumber}
                className="flex items-center gap-1 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm transition-colors"
                title="Insert page number"
              >
                <Hash size={14} />
                Page #
              </button>
              <button
                onClick={insertTotalPages}
                className="flex items-center gap-1 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm transition-colors"
                title="Insert total pages"
              >
                <Hash size={14} />
                Total Pages
              </button>
              <button
                onClick={insertDate}
                className="flex items-center gap-1 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm transition-colors"
                title="Insert current date"
              >
                Date
              </button>
            </div>
          </div>

          {/* Alignment */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Alignment
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentAlign('left')}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg border-2 transition-colors ${
                  currentAlign === 'left'
                    ? 'border-blue-500 bg-blue-50 text-blue-600'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <AlignLeft size={18} />
                Left
              </button>
              <button
                onClick={() => setCurrentAlign('center')}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg border-2 transition-colors ${
                  currentAlign === 'center'
                    ? 'border-blue-500 bg-blue-50 text-blue-600'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <AlignCenter size={18} />
                Center
              </button>
              <button
                onClick={() => setCurrentAlign('right')}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg border-2 transition-colors ${
                  currentAlign === 'right'
                    ? 'border-blue-500 bg-blue-50 text-blue-600'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <AlignRight size={18} />
                Right
              </button>
            </div>
          </div>

          {/* Preview */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Preview
            </label>
            <div className="border border-gray-200 rounded-lg bg-gray-50 overflow-hidden">
              {/* Header Preview */}
              <div
                className={`px-4 py-2 border-b border-dashed border-gray-300 text-sm text-gray-600 bg-white ${
                  headerAlign === 'center' ? 'text-center' :
                  headerAlign === 'right' ? 'text-right' : 'text-left'
                }`}
              >
                {headerText || <span className="text-gray-400 italic">Header</span>}
              </div>

              {/* Content Area */}
              <div className="h-20 flex items-center justify-center">
                <span className="text-gray-400 text-sm">Document Content</span>
              </div>

              {/* Footer Preview */}
              <div
                className={`px-4 py-2 border-t border-dashed border-gray-300 text-sm text-gray-600 bg-white ${
                  footerAlign === 'center' ? 'text-center' :
                  footerAlign === 'right' ? 'text-right' : 'text-left'
                }`}
              >
                {footerText || <span className="text-gray-400 italic">Footer</span>}
              </div>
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

export default HeaderFooterDialog;
