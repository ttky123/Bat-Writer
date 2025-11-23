import React, { useState, useRef, useEffect } from 'react';
import { X, Image, Upload, Link, AlignLeft, AlignCenter, AlignRight, Maximize2 } from 'lucide-react';

const ImageDialog = ({ isOpen, onClose, quillRef }) => {
  const [activeTab, setActiveTab] = useState('upload'); // 'upload' | 'url'
  const [imageUrl, setImageUrl] = useState('');
  const [imagePreview, setImagePreview] = useState(null);
  const [imageWidth, setImageWidth] = useState('');
  const [imageHeight, setImageHeight] = useState('');
  const [keepRatio, setKeepRatio] = useState(true);
  const [originalRatio, setOriginalRatio] = useState(1);
  const fileInputRef = useRef(null);

  // Reset state when dialog opens
  useEffect(() => {
    if (isOpen) {
      setImageUrl('');
      setImagePreview(null);
      setImageWidth('');
      setImageHeight('');
      setKeepRatio(true);
    }
  }, [isOpen]);

  // Handle file upload
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target.result;
        setImagePreview(dataUrl);

        // Get image dimensions
        const img = new window.Image();
        img.onload = () => {
          setImageWidth(img.width.toString());
          setImageHeight(img.height.toString());
          setOriginalRatio(img.width / img.height);
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle URL input
  const handleUrlChange = (url) => {
    setImageUrl(url);
    if (url) {
      setImagePreview(url);

      // Get image dimensions
      const img = new window.Image();
      img.onload = () => {
        setImageWidth(img.width.toString());
        setImageHeight(img.height.toString());
        setOriginalRatio(img.width / img.height);
      };
      img.onerror = () => {
        setImagePreview(null);
      };
      img.src = url;
    } else {
      setImagePreview(null);
    }
  };

  // Handle width change with ratio lock
  const handleWidthChange = (value) => {
    setImageWidth(value);
    if (keepRatio && value && originalRatio) {
      const newHeight = Math.round(parseInt(value) / originalRatio);
      setImageHeight(newHeight.toString());
    }
  };

  // Handle height change with ratio lock
  const handleHeightChange = (value) => {
    setImageHeight(value);
    if (keepRatio && value && originalRatio) {
      const newWidth = Math.round(parseInt(value) * originalRatio);
      setImageWidth(newWidth.toString());
    }
  };

  // Insert image into editor
  const handleInsertImage = () => {
    const quill = quillRef?.current?.getEditor();
    if (!quill || !imagePreview) return;

    const range = quill.getSelection(true);
    const index = range ? range.index : quill.getLength();

    // Create image HTML with dimensions
    const width = imageWidth ? `width="${imageWidth}"` : '';
    const height = imageHeight ? `height="${imageHeight}"` : '';
    const style = imageWidth || imageHeight
      ? `style="max-width: 100%; ${imageWidth ? `width: ${imageWidth}px;` : ''} ${imageHeight ? `height: ${imageHeight}px;` : ''}"`
      : 'style="max-width: 100%;"';

    // Insert image using Quill's embed
    quill.insertEmbed(index, 'image', imagePreview);

    // Move cursor after image
    quill.setSelection(index + 1);

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-[500px]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2 text-gray-700 font-semibold">
            <Image size={20} />
            <span>Insert Image</span>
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
            onClick={() => setActiveTab('upload')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 transition-colors ${
              activeTab === 'upload'
                ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-500'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Upload size={18} />
            Upload File
          </button>
          <button
            onClick={() => setActiveTab('url')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 transition-colors ${
              activeTab === 'url'
                ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-500'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
          >
            <Link size={18} />
            From URL
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* Upload Tab */}
          {activeTab === 'upload' && (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 hover:bg-blue-50 transition-colors"
              >
                <Upload size={32} className="mx-auto text-gray-400 mb-2" />
                <p className="text-gray-600">Click to select an image</p>
                <p className="text-sm text-gray-400 mt-1">PNG, JPG, GIF, BMP supported</p>
              </button>
            </div>
          )}

          {/* URL Tab */}
          {activeTab === 'url' && (
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Image URL
              </label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => handleUrlChange(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          {/* Preview */}
          {imagePreview && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">
                  Preview
                </label>
                <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 flex items-center justify-center max-h-48 overflow-hidden">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-w-full max-h-40 object-contain"
                  />
                </div>
              </div>

              {/* Size Controls */}
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">
                  Size (pixels)
                </label>
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <label className="text-xs text-gray-500">Width</label>
                    <input
                      type="number"
                      value={imageWidth}
                      onChange={(e) => handleWidthChange(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Auto"
                    />
                  </div>
                  <button
                    onClick={() => setKeepRatio(!keepRatio)}
                    className={`p-2 rounded-lg transition-colors mt-4 ${
                      keepRatio
                        ? 'bg-blue-100 text-blue-600'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                    title={keepRatio ? 'Aspect ratio locked' : 'Aspect ratio unlocked'}
                  >
                    <Maximize2 size={18} />
                  </button>
                  <div className="flex-1">
                    <label className="text-xs text-gray-500">Height</label>
                    <input
                      type="number"
                      value={imageHeight}
                      onChange={(e) => handleHeightChange(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Auto"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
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
            onClick={handleInsertImage}
            disabled={!imagePreview}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            <Image size={16} />
            Insert Image
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImageDialog;
