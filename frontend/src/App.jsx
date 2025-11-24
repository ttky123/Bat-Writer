import React, { useState, useRef, useEffect, useCallback } from 'react';
import ReactQuill from 'react-quill';
import {
  FileText,
  Save,
  FolderOpen,
  AlertCircle,
  Search,
  Undo2,
  Redo2,
  Table,
  Image,
  Settings,
  PanelTop
} from 'lucide-react';
import StatusBar from './components/StatusBar';
import FindReplaceDialog from './components/FindReplaceDialog';
import TableDialog from './components/TableDialog';
import ImageDialog from './components/ImageDialog';
import PageSetupDialog from './components/PageSetupDialog';
import HeaderFooterDialog from './components/HeaderFooterDialog';
import docxService from './services/docxService';
import { htmlToDocumentContent, documentContentToHtml, documentContentToDelta } from './utils/docxConverter';
import { registerCustomFormats, fontSizes, addClipboardMatcher } from './utils/quillCustomFormats';

// Register custom Quill formats before any components render
registerCustomFormats();

function App() {
  const [editorContent, setEditorContent] = useState('');
  const [currentFileName, setCurrentFileName] = useState('Untitled.docx');
  const [status, setStatus] = useState({ message: 'Starting...', type: 'loading' });
  const [wordCount, setWordCount] = useState({ words: 0, chars: 0 });
  const [backendReady, setBackendReady] = useState(false);
  const [showFindReplace, setShowFindReplace] = useState(false);
  const [showTableDialog, setShowTableDialog] = useState(false);
  const [showImageDialog, setShowImageDialog] = useState(false);
  const [showPageSetup, setShowPageSetup] = useState(false);
  const [showHeaderFooter, setShowHeaderFooter] = useState(false);
  const [pageSettings, setPageSettings] = useState({
    width: 12240,  // A4 width in twips (8.5 inches * 1440)
    height: 15840, // A4 height in twips (11 inches * 1440)
    orientation: 'portrait',
    margins: { top: 1440, bottom: 1440, left: 1440, right: 1440 } // 1 inch margins
  });
  const [headerFooter, setHeaderFooter] = useState({
    header: '',
    footer: '',
    headerAlign: 'center',
    footerAlign: 'center'
  });
  const quillRef = useRef(null);
  const backendStarting = useRef(false);

  // Undo/Redo handlers
  const handleUndo = useCallback(() => {
    if (quillRef.current) {
      const quill = quillRef.current.getEditor();
      quill.history.undo();
    }
  }, []);

  const handleRedo = useCallback(() => {
    if (quillRef.current) {
      const quill = quillRef.current.getEditor();
      quill.history.redo();
    }
  }, []);

  // Start Java backend on mount
  useEffect(() => {
    // Prevent duplicate starts in React StrictMode
    if (backendStarting.current) {
      return;
    }
    backendStarting.current = true;

    if (window.require) {
      startBackend();
    } else {
      setStatus({ message: 'Please run in Electron environment', type: 'error' });
    }

    // Note: No cleanup here - React StrictMode causes duplicate cleanup/mount cycles
    // Backend lifecycle is managed by Electron main process on app close
  }, []);

  // Listen for app closing event from Electron
  useEffect(() => {
    if (window.require) {
      const { ipcRenderer } = window.require('electron');

      const handleAppClosing = () => {
        console.log('App closing - cleaning up backend');
        docxService.stopBackend();
      };

      ipcRenderer.on('app-closing', handleAppClosing);

      return () => {
        ipcRenderer.removeListener('app-closing', handleAppClosing);
      };
    }
  }, []);

  // Fix toolbar size dropdown labels on mount
  useEffect(() => {
    // Wait for ReactQuill to fully render
    const timer = setTimeout(() => {
      const sizeSelect = document.querySelector('.ql-toolbar select.ql-size');
      if (sizeSelect) {
        // Fix the select options
        Array.from(sizeSelect.options).forEach(option => {
          if (option.value) {
            option.textContent = option.value;
          } else {
            option.textContent = 'Normal (11pt)';
          }
        });

        // Fix the picker items (Quill's custom dropdown UI)
        // Only set data-label attribute, NOT textContent (Quill renders from data-label)
        const sizePicker = sizeSelect.parentElement;
        if (sizePicker) {
          const pickerItems = sizePicker.querySelectorAll('.ql-picker-item');
          pickerItems.forEach(item => {
            const value = item.getAttribute('data-value');
            if (value) {
              // Only set data-label, Quill will render it
              item.setAttribute('data-label', value);
            } else {
              item.setAttribute('data-label', 'Normal (11pt)');
            }
          });
          console.log('✅ Toolbar size dropdown labels fixed (options + picker items)');
        } else {
          console.log('✅ Toolbar size dropdown labels fixed (options only)');
        }
      } else {
        console.log('⚠️ Toolbar select not found');
      }
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  // Register clipboard matcher when Quill is ready
  useEffect(() => {
    if (quillRef.current) {
      const quill = quillRef.current.getEditor();
      addClipboardMatcher(quill);
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl+F or Cmd+F - Find
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        setShowFindReplace(true);
      }
      // Ctrl+H or Cmd+H - Find & Replace
      if ((e.ctrlKey || e.metaKey) && e.key === 'h') {
        e.preventDefault();
        setShowFindReplace(true);
      }
      // Escape - Close Find & Replace
      if (e.key === 'Escape' && showFindReplace) {
        setShowFindReplace(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showFindReplace]);

  const startBackend = async () => {
    try {
      setStatus({ message: 'Starting Java backend...', type: 'loading' });
      await docxService.startBackend();
      setBackendReady(true);
      setStatus({ message: 'Ready', type: 'success' });
    } catch (error) {
      console.error('Failed to start backend:', error);
      setStatus({ message: `Failed to start backend: ${error.message}`, type: 'error' });
    }
  };

  // Update word count
  const updateWordCount = (content) => {
    const text = content.replace(/<[^>]*>/g, '').trim();
    const words = text ? text.split(/\s+/).length : 0;
    const chars = text.length;
    setWordCount({ words, chars });
  };

  // Handle editor change
  const handleEditorChange = (content) => {
    setEditorContent(content);
    updateWordCount(content);
  };


  // Open DOCX file
  const handleOpenFile = async () => {
    if (!backendReady) {
      setStatus({ message: 'Backend not ready', type: 'error' });
      return;
    }

    try {
      const { ipcRenderer } = window.require('electron');
      const result = await ipcRenderer.invoke('open-file-dialog');

      if (result.canceled) return;

      setStatus({ message: 'Opening file...', type: 'loading' });
      setCurrentFileName(result.fileName);

      // Read file via Java backend
      const docContent = await docxService.readDocx(result.filePath);

      // Convert DocumentContent directly to Quill Delta format
      const delta = documentContentToDelta(docContent);

      // Set contents using Delta format
      if (quillRef.current) {
        const quill = quillRef.current.getEditor();
        quill.setContents(delta);

        // Update word count
        const text = quill.getText();
        updateWordCount(text);
      } else {
        // Fallback to HTML for initial render
        const html = documentContentToHtml(docContent);
        setEditorContent(html);
      }

      setStatus({ message: `Opened: ${result.fileName}`, type: 'success' });

    } catch (error) {
      console.error('Error opening file:', error);
      setStatus({ message: `Error opening file: ${error.message}`, type: 'error' });
    }
  };

  // Save DOCX file
  const handleSaveFile = async () => {
    if (!backendReady) {
      setStatus({ message: 'Backend not ready', type: 'error' });
      return;
    }

    try {
      setStatus({ message: 'Saving file...', type: 'loading' });

      const { ipcRenderer } = window.require('electron');
      const result = await ipcRenderer.invoke('save-file-dialog', currentFileName);

      if (result.canceled) {
        setStatus({ message: 'Save cancelled', type: 'info' });
        return;
      }

      // Convert HTML to DocumentContent
      const docContent = htmlToDocumentContent(editorContent);

      // Write file via Java backend
      await docxService.writeDocx(docContent, result.filePath);

      setStatus({ message: `Saved: ${result.filePath}`, type: 'success' });

    } catch (error) {
      console.error('Error saving file:', error);
      setStatus({ message: `Error saving file: ${error.message}`, type: 'error' });
    }
  };

  // New document
  const handleNewDocument = async () => {
    if (editorContent.trim()) {
      if (!window.confirm('Create new document? Any unsaved changes will be lost.')) {
        return;
      }
    }

    try {
      setStatus({ message: 'Creating new document...', type: 'loading' });

      if (backendReady) {
        const docContent = await docxService.createNewDocument();
        const html = documentContentToHtml(docContent);
        setEditorContent(html);
      } else {
        setEditorContent('');
      }

      setCurrentFileName('Untitled.docx');
      setWordCount({ words: 0, chars: 0 });
      setStatus({ message: 'New document created', type: 'success' });

    } catch (error) {
      console.error('Error creating document:', error);
      setStatus({ message: `Error: ${error.message}`, type: 'error' });
    }
  };

  // Quill modules configuration
  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      [{ 'font': [] }],
      [{ 'size': fontSizes }],  // Use custom point sizes
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'align': [] }],
      ['link', 'image'],
      ['clean']
    ],
    clipboard: {
      matchVisual: false  // Preserve inline styles when pasting
    },
    history: {
      delay: 1000,        // Changes within 1 second are merged into single undo
      maxStack: 100,      // Maximum 100 undo/redo states (memory limit)
      userOnly: true      // Only track user changes, not programmatic ones
    }
  };

  // Quill formats - allow inline styles
  const formats = [
    'header', 'font', 'size',
    'bold', 'italic', 'underline', 'strike',
    'color', 'background',
    'list', 'bullet', 'indent',
    'align',
    'link', 'image'
  ];

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 shadow-lg relative z-40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <FileText size={28} />
            <h1 className="text-2xl font-bold">Word Clone</h1>
            <span className="text-blue-200 text-sm">| {currentFileName}</span>
            {!backendReady && (
              <span className="text-yellow-300 text-xs flex items-center gap-1">
                <AlertCircle size={14} /> Backend starting...
              </span>
            )}
          </div>

          <div className="flex gap-3">
            {/* Undo/Redo Buttons */}
            <div className="flex gap-1 mr-2 border-r border-blue-400 pr-3">
              <button
                onClick={handleUndo}
                className="flex items-center justify-center bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-400 transition-all duration-200 shadow-md hover:shadow-lg"
                title="Undo (Ctrl+Z)"
              >
                <Undo2 size={18} />
              </button>
              <button
                onClick={handleRedo}
                className="flex items-center justify-center bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-400 transition-all duration-200 shadow-md hover:shadow-lg"
                title="Redo (Ctrl+Y)"
              >
                <Redo2 size={18} />
              </button>
            </div>

            {/* Find & Replace Button */}
            <button
              onClick={() => setShowFindReplace(!showFindReplace)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 font-medium shadow-md hover:shadow-lg ${
                showFindReplace
                  ? 'bg-yellow-400 text-yellow-900 hover:bg-yellow-300'
                  : 'bg-white text-blue-600 hover:bg-blue-50'
              }`}
              title="Find & Replace (Ctrl+F)"
            >
              <Search size={18} />
              Find
            </button>

            {/* Insert Table Button */}
            <button
              onClick={() => {
                console.log('Table button clicked, setting showTableDialog to true');
                setShowTableDialog(true);
              }}
              className="flex items-center gap-2 bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
              title="Insert Table"
            >
              <Table size={18} />
              Table
            </button>

            {/* Insert Image Button */}
            <button
              onClick={() => setShowImageDialog(true)}
              className="flex items-center gap-2 bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
              title="Insert Image"
            >
              <Image size={18} />
              Image
            </button>

            {/* Page Setup Button */}
            <button
              onClick={() => setShowPageSetup(true)}
              className="flex items-center gap-2 bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
              title="Page Setup"
            >
              <Settings size={18} />
              Page
            </button>

            {/* Header/Footer Button */}
            <button
              onClick={() => setShowHeaderFooter(true)}
              className="flex items-center gap-2 bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
              title="Header & Footer"
            >
              <PanelTop size={18} />
              Header
            </button>

            <button
              onClick={handleNewDocument}
              disabled={!backendReady}
              className="flex items-center gap-2 bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-200 font-medium shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FileText size={18} />
              New
            </button>
            <button
              onClick={handleOpenFile}
              disabled={!backendReady}
              className="flex items-center gap-2 bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-200 font-medium shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FolderOpen size={18} />
              Open
            </button>
            <button
              onClick={handleSaveFile}
              disabled={!backendReady}
              className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-all duration-200 font-medium shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save size={18} />
              Save
            </button>
          </div>
        </div>
      </header>

      {/* Editor */}
      <div className="flex-1 overflow-hidden p-6">
        <div className="h-full bg-white rounded-xl shadow-xl overflow-hidden border border-gray-200">
          <ReactQuill
            ref={quillRef}
            theme="snow"
            value={editorContent}
            onChange={handleEditorChange}
            modules={modules}
            formats={formats}
            className="h-full"
          />
        </div>
      </div>

      {/* Status Bar */}
      <StatusBar status={status} wordCount={wordCount} />

      {/* Find & Replace Dialog */}
      <FindReplaceDialog
        isOpen={showFindReplace}
        onClose={() => setShowFindReplace(false)}
        quillRef={quillRef}
      />

      {/* Table Dialog */}
      <TableDialog
        isOpen={showTableDialog}
        onClose={() => setShowTableDialog(false)}
        quillRef={quillRef}
      />

      {/* Image Dialog */}
      <ImageDialog
        isOpen={showImageDialog}
        onClose={() => setShowImageDialog(false)}
        quillRef={quillRef}
      />

      {/* Page Setup Dialog */}
      <PageSetupDialog
        isOpen={showPageSetup}
        onClose={() => setShowPageSetup(false)}
        pageSettings={pageSettings}
        onApply={(settings) => {
          setPageSettings(settings);
          setStatus({ message: 'Page settings updated', type: 'success' });
        }}
      />

      {/* Header/Footer Dialog */}
      <HeaderFooterDialog
        isOpen={showHeaderFooter}
        onClose={() => setShowHeaderFooter(false)}
        headerFooter={headerFooter}
        onApply={(settings) => {
          setHeaderFooter(settings);
          setStatus({ message: 'Header/Footer updated', type: 'success' });
        }}
      />
    </div>
  );
}

export default App;
