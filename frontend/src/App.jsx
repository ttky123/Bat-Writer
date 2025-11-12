import React, { useState, useRef, useEffect } from 'react';
import ReactQuill from 'react-quill';
import {
  FileText,
  Save,
  FolderOpen,
  AlertCircle
} from 'lucide-react';
import StatusBar from './components/StatusBar';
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
  const quillRef = useRef(null);
  const backendStarting = useRef(false);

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
        const sizePicker = sizeSelect.parentElement;
        if (sizePicker) {
          const pickerItems = sizePicker.querySelectorAll('.ql-picker-item');
          pickerItems.forEach(item => {
            const value = item.getAttribute('data-value');
            if (value) {
              item.textContent = value;
              item.setAttribute('data-label', value);
            } else {
              item.textContent = 'Normal (11pt)';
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

      // Debug: Check the original fontSize from backend
      console.log('=== DEBUG: Document Content ===');
      console.log('Total paragraphs:', docContent.paragraphs.length);

      // Show font sizes of ALL runs in the document
      const fontSizeSummary = {};
      docContent.paragraphs.forEach((para, paraIdx) => {
        para.runs.forEach((run, runIdx) => {
          const size = run.fontSize || 'undefined';
          if (!fontSizeSummary[size]) fontSizeSummary[size] = 0;
          fontSizeSummary[size]++;
        });
      });
      console.log('Font size distribution:', fontSizeSummary);

      if (docContent.paragraphs && docContent.paragraphs[0] && docContent.paragraphs[0].runs && docContent.paragraphs[0].runs[0]) {
        console.log('First run from backend:', docContent.paragraphs[0].runs[0]);
      }

      // Convert DocumentContent directly to Quill Delta format
      // This bypasses HTML parsing issues with inline font-size styles
      const delta = documentContentToDelta(docContent);

      // Debug: Check the Delta format
      console.log('=== DEBUG: Generated Delta ===');
      console.log('Delta ops (first 3):', JSON.stringify(delta.ops.slice(0, 3), null, 2));
      console.log('Total delta ops:', delta.ops.length);

      // Set contents using Delta format
      if (quillRef.current) {
        const quill = quillRef.current.getEditor();
        quill.setContents(delta);

        // Debug: Check what Quill actually has after setContents
        console.log('=== DEBUG: After setContents ===');
        const contents = quill.getContents();
        console.log('Quill contents (first 3 ops):', JSON.stringify(contents.ops.slice(0, 3), null, 2));

        // Debug: Check the format at position 0
        const format = quill.getFormat(0, 10);
        console.log('Format at position 0-10:', format);

        // Debug: Check actual HTML rendered
        console.log('=== DEBUG: Actual HTML ===');
        const editorElement = quill.root;
        const firstParagraph = editorElement.querySelector('p');
        if (firstParagraph) {
          const firstSpan = firstParagraph.querySelector('span') || firstParagraph;
          console.log('First element HTML:', firstSpan.outerHTML.substring(0, 200));
          console.log('Computed font-size:', window.getComputedStyle(firstSpan).fontSize);
          console.log('Computed font-family:', window.getComputedStyle(firstSpan).fontFamily);
        }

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
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 shadow-lg">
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
    </div>
  );
}

export default App;
