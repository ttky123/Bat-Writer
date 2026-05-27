import React, { useState, useRef, useEffect } from 'react';
import { Image, Upload, Link, Maximize2, ImagePlus } from 'lucide-react';
import { motion } from 'framer-motion';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Card from './ui/Card';
import Badge from './ui/Badge';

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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Insert Image"
      description="Upload a file or provide an image URL"
      size="md"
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
            onClick={() => setActiveTab('upload')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
              activeTab === 'upload'
                ? 'bg-blue-50 text-blue-600 border-blue-500 shadow-sm'
                : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Upload size={18} />
            <span className="font-medium">Upload File</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setActiveTab('url')}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all ${
              activeTab === 'url'
                ? 'bg-blue-50 text-blue-600 border-blue-500 shadow-sm'
                : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Link size={18} />
            <span className="font-medium">From URL</span>
          </motion.button>
        </div>

        {/* Upload Tab */}
        {activeTab === 'upload' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
            <motion.button
              whileHover={{ scale: 1.01, borderColor: '#3b82f6' }}
              whileTap={{ scale: 0.99 }}
              onClick={() => fileInputRef.current?.click()}
              className="w-full border-2 border-dashed border-gray-300 rounded-xl p-10 text-center hover:bg-gradient-to-br hover:from-blue-50 hover:to-indigo-50 transition-all"
            >
              <Upload size={48} className="mx-auto text-blue-500 mb-3" />
              <p className="text-gray-700 font-medium mb-1">Click to select an image</p>
              <div className="flex items-center justify-center gap-2 mt-2">
                <Badge variant="info" size="sm">PNG</Badge>
                <Badge variant="info" size="sm">JPG</Badge>
                <Badge variant="info" size="sm">GIF</Badge>
                <Badge variant="info" size="sm">BMP</Badge>
              </div>
            </motion.button>
          </motion.div>
        )}

        {/* URL Tab */}
        {activeTab === 'url' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <label className="block text-sm font-bold text-gray-700 mb-3">
              Image URL
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => handleUrlChange(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </motion.div>
        )}

        {/* Preview */}
        {imagePreview && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-4"
          >
            <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
              <label className="block text-sm font-bold text-green-900 mb-3">
                Preview
              </label>
              <div className="border-2 border-green-200 rounded-lg p-4 bg-white flex items-center justify-center max-h-56 overflow-hidden">
                <motion.img
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  src={imagePreview}
                  alt="Preview"
                  className="max-w-full max-h-48 object-contain rounded"
                />
              </div>
            </Card>

            {/* Size Controls */}
            <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
              <label className="block text-sm font-bold text-purple-900 mb-3">
                Size (pixels)
              </label>
              <div className="flex items-center gap-3">
                <div className="flex-1">
                  <label className="text-xs text-purple-600 font-medium mb-1 block">Width</label>
                  <input
                    type="number"
                    value={imageWidth}
                    onChange={(e) => handleWidthChange(e.target.value)}
                    className="w-full px-3 py-2 border-2 border-purple-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Auto"
                  />
                </div>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setKeepRatio(!keepRatio)}
                  className={`p-3 rounded-lg transition-all mt-6 ${
                    keepRatio
                      ? 'bg-purple-500 text-white shadow-md'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                  title={keepRatio ? 'Aspect ratio locked' : 'Aspect ratio unlocked'}
                >
                  <Maximize2 size={18} />
                </motion.button>
                <div className="flex-1">
                  <label className="text-xs text-purple-600 font-medium mb-1 block">Height</label>
                  <input
                    type="number"
                    value={imageHeight}
                    onChange={(e) => handleHeightChange(e.target.value)}
                    className="w-full px-3 py-2 border-2 border-purple-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Auto"
                  />
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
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
            onClick={handleInsertImage}
            disabled={!imagePreview}
            icon={ImagePlus}
            className="flex-1"
          >
            Insert Image
          </Button>
        </motion.div>
      </motion.div>
    </Modal>
  );
};

export default ImageDialog;
