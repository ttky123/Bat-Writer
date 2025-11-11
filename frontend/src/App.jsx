import React, { useState, useRef } from 'react';
import ReactQuill from 'react-quill';
import axios from 'axios';
import {
  FileText,
  Save,
  FolderOpen,
  Download,
  AlertCircle
} from 'lucide-react';
import Toolbar from './components/Toolbar';
import StatusBar from './components/StatusBar';

const API_BASE_URL = 'http://localhost:8765/api/document';

function App() {
  const [editorContent, setEditorContent] = useState('');
  const [currentFileName, setCurrentFileName] = useState('Untitled.docx');
  const [status, setStatus] = useState({ message: 'Ready', type: 'info' });
  const [wordCount, setWordCount] = useState({ words: 0, chars: 0 });
  const quillRef = useRef(null);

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

    return { paragraphs };
  };

  // Convert DocumentContent to HTML
  const documentContentToHtml = (docContent) => {
    let html = '';

    docContent.paragraphs.forEach(paragraph => {
      let paragraphHtml = '<p>';

      paragraph.runs.forEach(run => {
        let text = run.text;
        if (run.bold) text = `<strong>${text}</strong>`;
        if (run.italic) text = `<em>${text}</em>`;
        if (run.underline) text = `<u>${text}</u>`;
        paragraphHtml += text;
      });

      paragraphHtml += '</p>';
      html += paragraphHtml;
    });

    return html;
  };

  // Open DOCX file
  const handleOpenFile = async () => {
    try {
      // Use Electron file dialog if available
      if (window.require) {
        const { ipcRenderer } = window.require('electron');
        const result = await ipcRenderer.invoke('open-file-dialog');

        if (result.canceled) return;

        setStatus({ message: 'Opening file...', type: 'loading' });
        setCurrentFileName(result.fileName);

        // Read file and send to backend
        const fs = window.require('fs');
        const fileBuffer = fs.readFileSync(result.filePath);
        const blob = new Blob([fileBuffer], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });

        const formData = new FormData();
        formData.append('file', blob, result.fileName);

        const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });

        const html = documentContentToHtml(response.data);
        setEditorContent(html);
        updateWordCount(html);
        setStatus({ message: `Opened: ${result.fileName}`, type: 'success' });
      } else {
        // Fallback to web file input
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.docx';
        input.onchange = async (e) => {
          const file = e.target.files[0];
          if (!file) return;

          setStatus({ message: 'Opening file...', type: 'loading' });
          setCurrentFileName(file.name);

          const formData = new FormData();
          formData.append('file', file);

          const response = await axios.post(`${API_BASE_URL}/upload`, formData);
          const html = documentContentToHtml(response.data);
          setEditorContent(html);
          updateWordCount(html);
          setStatus({ message: `Opened: ${file.name}`, type: 'success' });
        };
        input.click();
      }
    } catch (error) {
      console.error('Error opening file:', error);
      setStatus({ message: 'Error opening file', type: 'error' });
    }
  };

  // Save DOCX file
  const handleSaveFile = async () => {
    try {
      setStatus({ message: 'Saving file...', type: 'loading' });

      const docContent = htmlToDocumentContent(editorContent);

      const response = await axios.post(
        `${API_BASE_URL}/download`,
        docContent,
        {
          params: { filename: currentFileName },
          responseType: 'blob'
        }
      );

      // Use Electron save dialog if available
      if (window.require) {
        const { ipcRenderer } = window.require('electron');
        const result = await ipcRenderer.invoke('save-file-dialog', currentFileName);

        if (result.canceled) {
          setStatus({ message: 'Save cancelled', type: 'info' });
          return;
        }

        const fs = window.require('fs');
        const buffer = await response.data.arrayBuffer();
        fs.writeFileSync(result.filePath, Buffer.from(buffer));
        setStatus({ message: `Saved: ${result.filePath}`, type: 'success' });
      } else {
        // Fallback to browser download
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', currentFileName);
        document.body.appendChild(link);
        link.click();
        link.remove();
        setStatus({ message: `Downloaded: ${currentFileName}`, type: 'success' });
      }
    } catch (error) {
      console.error('Error saving file:', error);
      setStatus({ message: 'Error saving file', type: 'error' });
    }
  };

  // New document
  const handleNewDocument = () => {
    if (editorContent.trim()) {
      if (!window.confirm('Create new document? Any unsaved changes will be lost.')) {
        return;
      }
    }

    setEditorContent('');
    setCurrentFileName('Untitled.docx');
    setWordCount({ words: 0, chars: 0 });
    setStatus({ message: 'New document created', type: 'success' });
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
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleNewDocument}
              className="flex items-center gap-2 bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
            >
              <FileText size={18} />
              New
            </button>
            <button
              onClick={handleOpenFile}
              className="flex items-center gap-2 bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
            >
              <FolderOpen size={18} />
              Open
            </button>
            <button
              onClick={handleSaveFile}
              className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-all duration-200 font-medium shadow-md hover:shadow-lg"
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
