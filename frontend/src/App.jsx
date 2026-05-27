import React, { useState, useRef, useEffect, useCallback } from 'react';
import ReactQuill, { Quill } from 'react-quill';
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
  PanelTop,
  Flame
} from 'lucide-react';
import StatusBar from './components/StatusBar';
import FindReplaceDialog from './components/FindReplaceDialog';
import TableDialog from './components/TableDialog';
import TableContextMenu from './components/TableContextMenu';
import ImageDialog from './components/ImageDialog';
import PageSetupDialog from './components/PageSetupDialog';
import HeaderFooterDialog from './components/HeaderFooterDialog';
import ScaryModeDialog from './components/ScaryModeDialog';
import ScaryModeWarning from './components/ScaryModeWarning';
import docxService from './services/docxService';
import { htmlToDocumentContent, documentContentToHtml, documentContentToDelta } from './utils/docxConverter';
import { registerCustomFormats, fontSizes, addClipboardMatcher } from './utils/quillCustomFormats';
import TableBlot from './utils/tableBlot';

// Register custom Quill formats before any components render
registerCustomFormats();

// Register custom table blot
Quill.register(TableBlot);

function App() {
  const [editorContent, setEditorContent] = useState('');
  const [currentFileName, setCurrentFileName] = useState('Untitled.docx');
  const [status, setStatus] = useState({ message: 'Starting...', type: 'loading' });
  const [wordCount, setWordCount] = useState({ words: 0, chars: 0 });
  const [selection, setSelection] = useState(null);
  const [cursorPosition, setCursorPosition] = useState({ line: 1, column: 1 });
  const [backendReady, setBackendReady] = useState(false);
  const [showFindReplace, setShowFindReplace] = useState(false);
  const [showTableDialog, setShowTableDialog] = useState(false);
  const [showImageDialog, setShowImageDialog] = useState(false);
  const [showPageSetup, setShowPageSetup] = useState(false);
  const [showHeaderFooter, setShowHeaderFooter] = useState(false);
  const [showScaryMode, setShowScaryMode] = useState(false);
  const [tableContextMenu, setTableContextMenu] = useState(null);

  // Scary Mode state
  const [scaryModeActive, setScaryModeActive] = useState(false);
  const [scaryModeTimeLeft, setScaryModeTimeLeft] = useState(0); // total session time left
  const [scaryModeIdleTime, setScaryModeIdleTime] = useState(0); // time since last typing
  const [scaryModeSettings, setScaryModeSettings] = useState(null);
  const scaryModeTimerRef = useRef(null);
  const scaryModeIdleTimerRef = useRef(null);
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

  // Table editing handlers
  const handleTableAction = useCallback((action) => {
    if (!tableContextMenu) return;

    const { table, cell, selectedCells } = tableContextMenu;
    console.log('🔧 Table action:', action, { table, cell, selectedCells: selectedCells?.length });

    if (!table || !cell) {
      console.error('❌ No table or cell found');
      return;
    }

    try {
      switch (action) {
        case 'insertRowAbove': {
          const rowIndex = cell.parentElement.rowIndex;
          console.log('📝 Insert row above index:', rowIndex);
          const newRow = table.insertRow(rowIndex);

          // Count actual columns (accounting for colspan)
          const firstRow = table.rows[0];
          let colCount = 0;
          for (let i = 0; i < firstRow.cells.length; i++) {
            const colspan = parseInt(firstRow.cells[i].getAttribute('colspan') || '1');
            colCount += colspan;
          }

          console.log('📝 Creating', colCount, 'cells');
          for (let i = 0; i < colCount; i++) {
            const newCell = newRow.insertCell();
            newCell.style.border = '1px solid #ddd';
            newCell.style.padding = '8px';
            newCell.style.minHeight = '30px';
            newCell.style.minWidth = '50px';
            newCell.textContent = '\u00A0';
          }
          console.log('✅ Row inserted, total rows:', table.rows.length);
          break;
        }
        case 'insertRowBelow': {
          const rowIndex = cell.parentElement.rowIndex;
          console.log('📝 Insert row below index:', rowIndex);
          const newRow = table.insertRow(rowIndex + 1);

          // Count actual columns (accounting for colspan)
          const firstRow = table.rows[0];
          let colCount = 0;
          for (let i = 0; i < firstRow.cells.length; i++) {
            const colspan = parseInt(firstRow.cells[i].getAttribute('colspan') || '1');
            colCount += colspan;
          }

          console.log('📝 Creating', colCount, 'cells');
          for (let i = 0; i < colCount; i++) {
            const newCell = newRow.insertCell();
            newCell.style.border = '1px solid #ddd';
            newCell.style.padding = '8px';
            newCell.style.minHeight = '30px';
            newCell.style.minWidth = '50px';
            newCell.textContent = '\u00A0';
          }
          console.log('✅ Row inserted, total rows:', table.rows.length);
          break;
        }
        case 'insertColumnLeft': {
          const cellIndex = cell.cellIndex;
          console.log('📝 Insert column at index:', cellIndex);
          Array.from(table.rows).forEach(row => {
            const newCell = row.insertCell(cellIndex);
            newCell.style.border = '1px solid #ddd';
            newCell.style.padding = '8px';
            newCell.style.minHeight = '30px';
            newCell.style.minWidth = '50px';
            newCell.textContent = '\u00A0';
          });
          console.log('✅ Column inserted');
          break;
        }
        case 'insertColumnRight': {
          const cellIndex = cell.cellIndex;
          console.log('📝 Insert column at index:', cellIndex + 1);
          Array.from(table.rows).forEach(row => {
            const newCell = row.insertCell(cellIndex + 1);
            newCell.style.border = '1px solid #ddd';
            newCell.style.padding = '8px';
            newCell.style.minHeight = '30px';
            newCell.style.minWidth = '50px';
            newCell.textContent = '\u00A0';
          });
          console.log('✅ Column inserted');
          break;
        }
        case 'deleteRow': {
          if (table.rows.length > 1) {
            const rowIndex = cell.parentElement.rowIndex;
            console.log('🗑️ Deleting row at index:', rowIndex);
            table.deleteRow(rowIndex);
            console.log('✅ Row deleted, total rows:', table.rows.length);
          } else {
            alert('Cannot delete the last row');
          }
          break;
        }
        case 'deleteColumn': {
          if (table.rows[0].cells.length > 1) {
            const cellIndex = cell.cellIndex;
            console.log('🗑️ Deleting column at index:', cellIndex);
            Array.from(table.rows).forEach(row => {
              if (row.cells[cellIndex]) {
                row.deleteCell(cellIndex);
              }
            });
            console.log('✅ Column deleted');
          } else {
            alert('Cannot delete the last column');
          }
          break;
        }
        case 'mergeCells': {
          if (!selectedCells || selectedCells.length < 2) {
            alert('Please select at least 2 cells to merge (use Shift+Click or Ctrl+Click)');
            break;
          }

          console.log('🔗 Merging', selectedCells.length, 'cells');

          // Find the bounds of selected cells
          let minRow = Infinity, maxRow = -1;
          let minCol = Infinity, maxCol = -1;

          selectedCells.forEach(c => {
            const rowIdx = c.parentElement.rowIndex;
            const colIdx = c.cellIndex;
            minRow = Math.min(minRow, rowIdx);
            maxRow = Math.max(maxRow, rowIdx);
            minCol = Math.min(minCol, colIdx);
            maxCol = Math.max(maxCol, colIdx);
          });

          console.log('📊 Merge bounds:', { minRow, maxRow, minCol, maxCol });

          // Check if selection is rectangular
          const expectedCells = (maxRow - minRow + 1) * (maxCol - minCol + 1);
          if (selectedCells.length !== expectedCells) {
            alert('Please select a rectangular range of cells to merge');
            console.log('❌ Not rectangular:', selectedCells.length, 'vs expected', expectedCells);
            break;
          }

          // Get the top-left cell (anchor cell)
          const anchorCell = table.rows[minRow].cells[minCol];

          // Collect all content from selected cells
          let mergedContent = '';
          selectedCells.forEach(c => {
            if (c !== anchorCell && c.textContent.trim()) {
              mergedContent += (mergedContent ? ' ' : '') + c.textContent.trim();
            }
          });

          // Set colspan and rowspan on anchor cell
          const colspan = maxCol - minCol + 1;
          const rowspan = maxRow - minRow + 1;

          if (colspan > 1) {
            anchorCell.setAttribute('colspan', colspan);
          }
          if (rowspan > 1) {
            anchorCell.setAttribute('rowspan', rowspan);
          }

          // Add merged content to anchor cell if any
          if (mergedContent) {
            anchorCell.textContent = (anchorCell.textContent.trim() ? anchorCell.textContent.trim() + ' ' : '') + mergedContent;
          }

          // Remove other cells (but NOT the anchor cell)
          // Must remove from bottom-right to top-left to avoid index shifting issues
          for (let r = maxRow; r >= minRow; r--) {
            const row = table.rows[r];
            for (let c = maxCol; c >= minCol; c--) {
              const cellToRemove = row.cells[c];
              if (cellToRemove && cellToRemove !== anchorCell) {
                cellToRemove.remove();
              }
            }
          }

          // Clear cell selection styling
          selectedCells.forEach(c => {
            if (c.classList) {
              c.classList.remove('cell-selected');
            }
          });

          console.log('✅ Cells merged into', colspan, 'x', rowspan, 'cell');
          break;
        }
        case 'splitCell': {
          console.log('🔀 Splitting cell, current colspan:', cell.getAttribute('colspan'), 'rowspan:', cell.getAttribute('rowspan'));
          const colspan = parseInt(cell.getAttribute('colspan') || '1');
          const rowspan = parseInt(cell.getAttribute('rowspan') || '1');

          if (colspan <= 1 && rowspan <= 1) {
            console.log('ℹ️ Cell is not merged');
            alert('This cell is not merged');
            break;
          }

          const rowIndex = cell.parentElement.rowIndex;
          const colIndex = cell.cellIndex;

          console.log('🔀 Splitting', colspan, 'x', rowspan, 'cell at row', rowIndex, 'col', colIndex);

          // For horizontal split (colspan > 1)
          if (colspan > 1) {
            // Add cells to the right in the same row
            const row = table.rows[rowIndex];
            for (let i = 1; i < colspan; i++) {
              const newCell = row.insertCell(colIndex + i);
              newCell.style.border = '1px solid #ddd';
              newCell.style.padding = '8px';
              newCell.style.minHeight = '30px';
              newCell.style.minWidth = '50px';
              newCell.textContent = '\u00A0';

              // If also has rowspan, apply it to new cells
              if (rowspan > 1) {
                newCell.setAttribute('rowspan', rowspan);
              }
            }
            cell.removeAttribute('colspan');
          }

          // For vertical split (rowspan > 1)
          if (rowspan > 1) {
            // Add cells below in subsequent rows
            for (let r = 1; r < rowspan; r++) {
              const targetRow = table.rows[rowIndex + r];
              if (targetRow) {
                // Insert cell at the appropriate position
                // Account for the original colspan when inserting
                const insertIndex = colIndex;
                const cellsToAdd = colspan > 1 ? colspan : 1;

                for (let c = 0; c < cellsToAdd; c++) {
                  const newCell = targetRow.insertCell(insertIndex + c);
                  newCell.style.border = '1px solid #ddd';
                  newCell.style.padding = '8px';
                  newCell.style.minHeight = '30px';
                  newCell.style.minWidth = '50px';
                  newCell.textContent = '\u00A0';
                }
              }
            }
            cell.removeAttribute('rowspan');
          }

          console.log('✅ Cell split successfully');
          break;
        }
        case 'deleteTable': {
          if (confirm('Are you sure you want to delete this table?')) {
            const { tableWrapper } = tableContextMenu;
            console.log('🗑️ Deleting table');
            if (tableWrapper && tableWrapper.parentElement) {
              tableWrapper.remove();
              console.log('✅ Table deleted');
            }
          }
          break;
        }
        default:
          console.log('Unknown table action:', action);
      }
    } catch (error) {
      console.error('❌ Error performing table action:', error);
      alert('Failed to perform table action: ' + error.message);
    }
  }, [tableContextMenu]);

  // Scary Mode handlers
  const startScaryMode = useCallback((settings) => {
    console.log('🔥 Starting Scary Mode:', settings);
    setScaryModeActive(true);
    setScaryModeSettings(settings);
    setScaryModeTimeLeft(settings.sessionDuration);
    setScaryModeIdleTime(0);

    // Start session timer
    scaryModeTimerRef.current = setInterval(() => {
      setScaryModeTimeLeft(prev => {
        if (prev <= 1) {
          stopScaryMode(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Start idle timer
    scaryModeIdleTimerRef.current = setInterval(() => {
      setScaryModeIdleTime(prev => {
        const newTime = prev + 1;
        if (newTime >= settings.idleTimeout) {
          deleteAllContent();
          return 0;
        }
        return newTime;
      });
    }, 1000);

    setStatus({ message: '🔥 Scary Mode ACTIVE! Keep typing!', type: 'error' });
  }, []);

  const stopScaryMode = useCallback((showMessage = true) => {
    console.log('🛑 Stopping Scary Mode');
    setScaryModeActive(false);
    setScaryModeSettings(null);
    setScaryModeTimeLeft(0);
    setScaryModeIdleTime(0);

    if (scaryModeTimerRef.current) {
      clearInterval(scaryModeTimerRef.current);
      scaryModeTimerRef.current = null;
    }
    if (scaryModeIdleTimerRef.current) {
      clearInterval(scaryModeIdleTimerRef.current);
      scaryModeIdleTimerRef.current = null;
    }

    if (showMessage) {
      setStatus({ message: '✅ Scary Mode ended. Your text is safe!', type: 'success' });
    }
  }, []);

  const resetIdleTimer = useCallback(() => {
    if (scaryModeActive) {
      setScaryModeIdleTime(0);
    }
  }, [scaryModeActive]);

  const deleteAllContent = useCallback(() => {
    console.log('💀 DELETING ALL CONTENT!');
    if (quillRef.current) {
      const quill = quillRef.current.getEditor();
      quill.setText('');
      setEditorContent('');
      updateWordCount('');
    }
    stopScaryMode(false);
    setStatus({ message: '💀 Time\'s up! All content deleted.', type: 'error' });
  }, []);

  // Track text changes in Scary Mode
  useEffect(() => {
    if (scaryModeActive && quillRef.current) {
      const quill = quillRef.current.getEditor();

      const handleTextChange = () => {
        resetIdleTimer();
      };

      quill.on('text-change', handleTextChange);

      return () => {
        quill.off('text-change', handleTextChange);
      };
    }
  }, [scaryModeActive, resetIdleTimer]);

  // Cleanup Scary Mode on unmount
  useEffect(() => {
    return () => {
      if (scaryModeTimerRef.current) clearInterval(scaryModeTimerRef.current);
      if (scaryModeIdleTimerRef.current) clearInterval(scaryModeIdleTimerRef.current);
    };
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

  // Table context menu event listener
  useEffect(() => {
    const handleTableContextMenu = (e) => {
      setTableContextMenu({
        x: e.detail.x,
        y: e.detail.y,
        table: e.detail.table,
        cell: e.detail.cell,
        tableWrapper: e.detail.tableWrapper
      });
    };

    document.addEventListener('table-contextmenu', handleTableContextMenu);
    return () => {
      document.removeEventListener('table-contextmenu', handleTableContextMenu);
    };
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

  // Track selection and cursor position
  useEffect(() => {
    if (quillRef.current) {
      const quill = quillRef.current.getEditor();

      const handleSelectionChange = (range) => {
        if (range) {
          if (range.length > 0) {
            // Text is selected
            const selectedText = quill.getText(range.index, range.length);
            setSelection({ length: selectedText.length, text: selectedText });
          } else {
            // Just cursor position
            setSelection(null);
          }

          // Calculate line and column
          const lines = quill.getLines(0, range.index + 1);
          const lineNumber = lines.length;

          // Calculate column by getting text from start of current line to cursor
          const [currentLine, offset] = quill.getLine(range.index);
          const lineStart = range.index - offset;
          const lineText = quill.getText(lineStart, offset);
          const column = lineText.length + 1;

          setCursorPosition({ line: lineNumber, column: column });
        }
      };

      quill.on('selection-change', handleSelectionChange);

      return () => {
        quill.off('selection-change', handleSelectionChange);
      };
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl+F or Cmd+F - Find
      if ((e.ctrlKey || e.metaKey) && e.key === 'f' && !e.shiftKey) {
        e.preventDefault();
        setShowFindReplace(true);
      }
      // Ctrl+H or Cmd+H - Find & Replace
      else if ((e.ctrlKey || e.metaKey) && e.key === 'h' && !e.shiftKey) {
        e.preventDefault();
        setShowFindReplace(true);
      }
      // Ctrl+S or Cmd+S - Save
      else if ((e.ctrlKey || e.metaKey) && e.key === 's' && !e.shiftKey) {
        e.preventDefault();
        handleSaveFile();
      }
      // Ctrl+O or Cmd+O - Open
      else if ((e.ctrlKey || e.metaKey) && e.key === 'o' && !e.shiftKey) {
        e.preventDefault();
        handleOpenFile();
      }
      // Ctrl+N or Cmd+N - New Document
      else if ((e.ctrlKey || e.metaKey) && e.key === 'n' && !e.shiftKey) {
        e.preventDefault();
        handleNewDocument();
      }
      // Ctrl+Shift+T - Insert Table
      else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'T') {
        e.preventDefault();
        setShowTableDialog(true);
      }
      // Ctrl+Shift+I - Insert Image
      else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'I') {
        e.preventDefault();
        setShowImageDialog(true);
      }
      // Ctrl+Shift+P - Page Setup
      else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'P') {
        e.preventDefault();
        setShowPageSetup(true);
      }
      // Ctrl+Shift+H - Header/Footer
      else if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'H') {
        e.preventDefault();
        setShowHeaderFooter(true);
      }
      // Escape - Close dialogs
      else if (e.key === 'Escape') {
        if (showFindReplace) setShowFindReplace(false);
        else if (showTableDialog) setShowTableDialog(false);
        else if (showImageDialog) setShowImageDialog(false);
        else if (showPageSetup) setShowPageSetup(false);
        else if (showHeaderFooter) setShowHeaderFooter(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showFindReplace, showTableDialog, showImageDialog, showPageSetup, showHeaderFooter]);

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
    'link', 'image', 'table'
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

          <div className="flex gap-2 flex-wrap items-center">
            {/* Undo/Redo Buttons */}
            <div className="flex gap-1 border-r border-blue-400 pr-2">
              <button
                onClick={handleUndo}
                className="flex items-center justify-center bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-400 transition-all duration-200"
                title="Undo (Ctrl+Z)"
              >
                <Undo2 size={16} />
              </button>
              <button
                onClick={handleRedo}
                className="flex items-center justify-center bg-blue-500 text-white p-2 rounded-lg hover:bg-blue-400 transition-all duration-200"
                title="Redo (Ctrl+Y)"
              >
                <Redo2 size={16} />
              </button>
            </div>

            {/* Find & Replace Button */}
            <button
              onClick={() => setShowFindReplace(!showFindReplace)}
              className={`flex items-center justify-center p-2 rounded-lg transition-all duration-200 ${
                showFindReplace
                  ? 'bg-yellow-400 text-yellow-900 hover:bg-yellow-300'
                  : 'bg-white text-blue-600 hover:bg-blue-50'
              }`}
              title="Find & Replace (Ctrl+F)"
            >
              <Search size={16} />
            </button>

            {/* Insert Table Button */}
            <button
              onClick={() => setShowTableDialog(true)}
              className="flex items-center justify-center bg-white text-blue-600 p-2 rounded-lg hover:bg-blue-50 transition-all duration-200"
              title="Insert Table"
            >
              <Table size={16} />
            </button>

            {/* Insert Image Button */}
            <button
              onClick={() => setShowImageDialog(true)}
              className="flex items-center justify-center bg-white text-blue-600 p-2 rounded-lg hover:bg-blue-50 transition-all duration-200"
              title="Insert Image"
            >
              <Image size={16} />
            </button>

            {/* Page Setup Button */}
            <button
              onClick={() => setShowPageSetup(true)}
              className="flex items-center justify-center bg-white text-blue-600 p-2 rounded-lg hover:bg-blue-50 transition-all duration-200"
              title="Page Setup"
            >
              <Settings size={16} />
            </button>

            {/* Header/Footer Button */}
            <button
              onClick={() => setShowHeaderFooter(true)}
              className="flex items-center justify-center bg-white text-blue-600 p-2 rounded-lg hover:bg-blue-50 transition-all duration-200"
              title="Header & Footer"
            >
              <PanelTop size={16} />
            </button>

            {/* Scary Mode Button */}
            <button
              onClick={() => scaryModeActive ? stopScaryMode() : setShowScaryMode(true)}
              className={`flex items-center justify-center p-2 rounded-lg transition-all duration-200 ${
                scaryModeActive
                  ? 'bg-red-500 text-white hover:bg-red-600 animate-pulse'
                  : 'bg-orange-500 text-white hover:bg-orange-600'
              }`}
              title={scaryModeActive ? "Stop Scary Mode" : "Scary Mode"}
            >
              <Flame size={16} className={scaryModeActive ? 'animate-bounce' : ''} />
            </button>

            {/* Separator */}
            <div className="border-l border-blue-400 h-6 mx-1" />

            <button
              onClick={handleNewDocument}
              disabled={!backendReady}
              className="flex items-center justify-center bg-white text-blue-600 p-2 rounded-lg hover:bg-blue-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              title="New Document"
            >
              <FileText size={16} />
            </button>
            <button
              onClick={handleOpenFile}
              disabled={!backendReady}
              className="flex items-center justify-center bg-white text-blue-600 p-2 rounded-lg hover:bg-blue-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Open File"
            >
              <FolderOpen size={16} />
            </button>
            <button
              onClick={handleSaveFile}
              disabled={!backendReady}
              className="flex items-center justify-center bg-green-500 text-white p-2 rounded-lg hover:bg-green-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              title="Save File"
            >
              <Save size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Editor */}
      <div className="flex-1 overflow-hidden p-6">
        <div className="h-full bg-white rounded-xl shadow-xl overflow-hidden border border-gray-200 flex flex-col">
          {/* Header (if set) */}
          {headerFooter.header && (
            <div
              className={`px-20 py-3 border-b border-gray-200 bg-gray-50 text-sm text-gray-600 ${
                headerFooter.headerAlign === 'center' ? 'text-center' :
                headerFooter.headerAlign === 'right' ? 'text-right' : 'text-left'
              }`}
            >
              {headerFooter.header.replace('{PAGE}', '1').replace('{NUMPAGES}', '1')}
            </div>
          )}

          {/* Editor */}
          <div className="flex-1 overflow-hidden">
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

          {/* Footer (if set) */}
          {headerFooter.footer && (
            <div
              className={`px-20 py-3 border-t border-gray-200 bg-gray-50 text-sm text-gray-600 ${
                headerFooter.footerAlign === 'center' ? 'text-center' :
                headerFooter.footerAlign === 'right' ? 'text-right' : 'text-left'
              }`}
            >
              {headerFooter.footer.replace('{PAGE}', '1').replace('{NUMPAGES}', '1')}
            </div>
          )}
        </div>
      </div>

      {/* Status Bar */}
      <StatusBar
        status={status}
        wordCount={wordCount}
        selection={selection}
        cursorPosition={cursorPosition}
      />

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

      {/* Table Context Menu */}
      <TableContextMenu
        position={tableContextMenu}
        onClose={() => setTableContextMenu(null)}
        onAction={handleTableAction}
      />

      {/* Scary Mode Dialog */}
      <ScaryModeDialog
        isOpen={showScaryMode}
        onClose={() => setShowScaryMode(false)}
        onStart={startScaryMode}
      />

      {/* Scary Mode Timer Overlay */}
      {scaryModeActive && scaryModeSettings && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 bg-gradient-to-r from-red-600 to-orange-600 text-white px-6 py-4 rounded-2xl shadow-2xl border-4 border-red-400">
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="text-xs font-medium mb-1">SESSION TIME</div>
              <div className="text-3xl font-black">
                {Math.floor(scaryModeTimeLeft / 60)}:{(scaryModeTimeLeft % 60).toString().padStart(2, '0')}
              </div>
            </div>
            <div className="border-l-2 border-red-400 h-12" />
            <div className="text-center">
              <div className="text-xs font-medium mb-1">IDLE TIME</div>
              <div className={`text-3xl font-black ${
                scaryModeIdleTime >= scaryModeSettings.idleTimeout - 3
                  ? 'text-yellow-300 animate-pulse'
                  : ''
              }`}>
                {scaryModeIdleTime} / {scaryModeSettings.idleTimeout}s
              </div>
            </div>
            <div className="border-l-2 border-red-400 h-12" />
            <button
              onClick={() => stopScaryMode()}
              className="bg-white text-red-600 px-4 py-2 rounded-lg font-bold hover:bg-gray-100 transition-all"
            >
              STOP
            </button>
          </div>
        </div>
      )}

      {/* Scary Mode Warning */}
      {scaryModeActive && scaryModeSettings && (
        <ScaryModeWarning
          secondsRemaining={scaryModeSettings.idleTimeout - scaryModeIdleTime}
          onKeepWriting={resetIdleTimer}
        />
      )}
    </div>
  );
}

export default App;
