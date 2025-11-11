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

function App() {
  const [editorContent, setEditorContent] = useState('');
  const [currentFileName, setCurrentFileName] = useState('Untitled.docx');
  const [status, setStatus] = useState({ message: 'Starting...', type: 'loading' });
  const [wordCount, setWordCount] = useState({ words: 0, chars: 0 });
  const [backendReady, setBackendReady] = useState(false);
  const quillRef = useRef(null);

  // Start Java backend on mount
  useEffect(() => {
    if (window.require) {
      startBackend();
    } else {
      setStatus({ message: 'Please run in Electron environment', type: 'error' });
    }

    // Cleanup on unmount
    return () => {
      if (window.require) {
        docxService.stopBackend();
      }
    };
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

  // Convert HTML to DocumentContent format
  const htmlToDocumentContent = (html) => {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;

    const paragraphs = [];
    const elements = tempDiv.querySelectorAll('p, h1, h2, h3');

    if (elements.length === 0) {
      paragraphs.push({
        runs: [{
          text: '',
          bold: false,
          italic: false,
          underline: false,
          fontFamily: 'Calibri',
          fontSize: 11,
          color: '#000000',
          backgroundColor: ''
        }],
        alignment: 'LEFT',
        indentation: 0
      });
    } else {
      elements.forEach(element => {
        const runs = [];
        const processNode = (node) => {
          if (node.nodeType === Node.TEXT_NODE) {
            if (node.textContent.trim()) {
              runs.push({
                text: node.textContent,
                bold: false,
                italic: false,
                underline: false,
                fontFamily: 'Calibri',
                fontSize: 11,
                color: '#000000',
                backgroundColor: ''
              });
            }
          } else if (node.nodeType === Node.ELEMENT_NODE) {
            const isBold = node.tagName === 'STRONG' || node.tagName === 'B';
            const isItalic = node.tagName === 'EM' || node.tagName === 'I';
            const isUnderline = node.tagName === 'U';

            if (isBold || isItalic || isUnderline) {
              const text = node.textContent;
              if (text.trim()) {
                runs.push({
                  text: text,
                  bold: isBold,
                  italic: isItalic,
                  underline: isUnderline,
                  fontFamily: 'Calibri',
                  fontSize: 11,
                  color: '#000000',
                  backgroundColor: ''
                });
              }
            } else {
              node.childNodes.forEach(processNode);
            }
          }
        };

        element.childNodes.forEach(processNode);

        if (runs.length === 0) {
          runs.push({
            text: '',
            bold: false,
            italic: false,
            underline: false,
            fontFamily: 'Calibri',
            fontSize: 11,
            color: '#000000',
            backgroundColor: ''
          });
        }

        paragraphs.push({
          runs: runs,
          alignment: 'LEFT',
          indentation: 0
        });
      });
    }

    return { paragraphs };
  };

  // Convert DocumentContent to HTML
  const documentContentToHtml = (docContent) => {
    let html = '';

    docContent.paragraphs.forEach(paragraph => {
      let paragraphHtml = '<p>';

      paragraph.runs.forEach(run => {
        let text = run.text || '';
        if (run.bold) text = `<strong>${text}</strong>`;
        if (run.italic) text = `<em>${text}</em>`;
        if (run.underline) text = `<u>${text}</u>`;
        paragraphHtml += text;
      });

      paragraphHtml += '</p>';
      html += paragraphHtml;
    });

    return html || '<p></p>';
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

      // Convert to HTML
      const html = documentContentToHtml(docContent);
      setEditorContent(html);
      updateWordCount(html);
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
      [{ 'size': ['small', false, 'large', 'huge'] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'align': [] }],
      ['link', 'image'],
      ['clean']
    ]
  };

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
