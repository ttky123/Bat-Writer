import { Quill } from 'react-quill';

const BlockEmbed = Quill.import('blots/block/embed');

class TableBlot extends BlockEmbed {
  static blotName = 'table';
  static tagName = 'div';
  static className = 'ql-table-embed';

  static create(value) {
    const node = super.create(value);
    node.setAttribute('contenteditable', 'false'); // Container is not editable
    node.classList.add('table-wrapper');

    // Create table HTML
    const table = document.createElement('table');
    table.style.borderCollapse = 'collapse';
    table.style.width = '100%';
    table.style.margin = '10px 0';
    table.style.border = '1px solid #ddd';
    table.setAttribute('contenteditable', 'true'); // But table itself is editable
    table.classList.add('editable-table');

    // Cell selection state
    let selectedCells = [];
    let lastClickedCell = null;

    // Helper to clear all cell selections
    const clearSelection = () => {
      selectedCells.forEach(cell => {
        cell.classList.remove('cell-selected');
      });
      selectedCells = [];
    };

    // Helper to select a range of cells
    const selectRange = (startCell, endCell) => {
      const startRow = startCell.parentElement.rowIndex;
      const startCol = startCell.cellIndex;
      const endRow = endCell.parentElement.rowIndex;
      const endCol = endCell.cellIndex;

      const minRow = Math.min(startRow, endRow);
      const maxRow = Math.max(startRow, endRow);
      const minCol = Math.min(startCol, endCol);
      const maxCol = Math.max(startCol, endCol);

      clearSelection();
      for (let r = minRow; r <= maxRow; r++) {
        const row = table.rows[r];
        if (!row) continue;
        for (let c = minCol; c <= maxCol; c++) {
          const cell = row.cells[c];
          if (cell && !selectedCells.includes(cell)) {
            cell.classList.add('cell-selected');
            selectedCells.push(cell);
          }
        }
      }
    };

    // Cell click handler for selection
    table.addEventListener('mousedown', (e) => {
      let targetCell = e.target;
      while (targetCell && targetCell.tagName !== 'TD' && targetCell !== table) {
        targetCell = targetCell.parentElement;
      }

      if (targetCell && targetCell.tagName === 'TD') {
        if (e.ctrlKey || e.metaKey) {
          // Ctrl+click: toggle cell selection
          if (selectedCells.includes(targetCell)) {
            targetCell.classList.remove('cell-selected');
            selectedCells = selectedCells.filter(c => c !== targetCell);
          } else {
            targetCell.classList.add('cell-selected');
            selectedCells.push(targetCell);
          }
          lastClickedCell = targetCell;
        } else if (e.shiftKey && lastClickedCell) {
          // Shift+click: select range
          selectRange(lastClickedCell, targetCell);
        } else {
          // Regular click: select single cell
          clearSelection();
          targetCell.classList.add('cell-selected');
          selectedCells = [targetCell];
          lastClickedCell = targetCell;
        }
      }
    });

    // Add context menu handler
    table.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();

      // Find the clicked cell
      let targetCell = e.target;
      while (targetCell && targetCell.tagName !== 'TD') {
        targetCell = targetCell.parentElement;
      }

      // Dispatch custom event for App to handle
      const event = new CustomEvent('table-contextmenu', {
        bubbles: true,
        detail: {
          x: e.clientX,
          y: e.clientY,
          table: table,
          cell: targetCell,
          tableWrapper: node,
          selectedCells: selectedCells.length > 0 ? selectedCells : (targetCell ? [targetCell] : [])
        }
      });
      document.dispatchEvent(event);
    });

    // If we have full table data, render it
    if (value.tableData && value.tableData.rows) {
      const tableData = value.tableData;

      // Debug: log table structure
      console.log('🔍 Rendering table:', {
        rows: tableData.rows.length,
        firstRowCells: tableData.rows[0]?.cells.length,
        cellSpans: tableData.rows.map((row, i) =>
          row.cells.map((cell, j) => ({
            row: i,
            col: j,
            colSpan: cell.colSpan,
            rowSpan: cell.rowSpan
          }))
        )
      });

      tableData.rows.forEach(row => {
        const tr = document.createElement('tr');

        row.cells.forEach(cell => {
          const td = document.createElement('td');
          td.style.border = '1px solid #ddd';
          td.style.padding = '8px';
          td.style.minHeight = '30px';
          td.style.minWidth = '50px';

          // Set colspan and rowspan if needed
          if (cell.colSpan && cell.colSpan > 1) {
            td.setAttribute('colspan', cell.colSpan);
          }
          if (cell.rowSpan && cell.rowSpan > 1) {
            td.setAttribute('rowspan', cell.rowSpan);
          }

          // Set background color if present
          if (cell.backgroundColor) {
            td.style.backgroundColor = cell.backgroundColor;
          }

          // Extract text and images from cell paragraphs
          if (cell.paragraphs && cell.paragraphs.length > 0) {
            cell.paragraphs.forEach((para, idx) => {
              if (para.runs && para.runs.length > 0) {
                para.runs.forEach(run => {
                  // Handle images
                  if (run.image && run.imageData) {
                    const img = document.createElement('img');
                    const mimeType = run.imageType === 'jpg' || run.imageType === 'jpeg' ? 'image/jpeg' :
                                    run.imageType === 'png' ? 'image/png' :
                                    run.imageType === 'gif' ? 'image/gif' :
                                    run.imageType === 'bmp' ? 'image/bmp' : 'image/png';
                    img.src = `data:${mimeType};base64,${run.imageData}`;

                    // Convert EMUs to pixels (1 inch = 914400 EMUs = 96 pixels)
                    // So pixels = EMUs / 9525
                    if (run.imageWidth && run.imageWidth > 0) {
                      const widthPx = Math.round(run.imageWidth / 9525);
                      img.style.width = `${widthPx}px`;
                    }
                    if (run.imageHeight && run.imageHeight > 0) {
                      const heightPx = Math.round(run.imageHeight / 9525);
                      img.style.height = `${heightPx}px`;
                    }

                    // Ensure image doesn't overflow cell
                    img.style.maxWidth = '100%';
                    img.style.height = 'auto';

                    td.appendChild(img);
                  }
                  // Handle text
                  else if (run.text) {
                    const textNode = document.createTextNode(run.text);
                    td.appendChild(textNode);
                  }
                });
              }
              // Add line break between paragraphs (except last one)
              if (idx < cell.paragraphs.length - 1) {
                td.appendChild(document.createElement('br'));
              }
            });
          }

          // Add non-breaking space if cell is empty
          if (td.childNodes.length === 0) {
            td.textContent = '\u00A0';
          }

          tr.appendChild(td);
        });

        table.appendChild(tr);
      });
    } else {
      // Fallback: create empty table with just rows/cols
      const rows = value.rows || 3;
      const cols = value.cols || 3;

      for (let i = 0; i < rows; i++) {
        const tr = document.createElement('tr');
        for (let j = 0; j < cols; j++) {
          const td = document.createElement('td');
          td.style.border = '1px solid #ddd';
          td.style.padding = '8px';
          td.style.minHeight = '30px';
          td.style.minWidth = '50px';
          td.textContent = '\u00A0'; // Non-breaking space
          tr.appendChild(td);
        }
        table.appendChild(tr);
      }
    }

    node.appendChild(table);
    return node;
  }

  static value(node) {
    // For now, just return basic info
    // Full table data reconstruction would be complex
    return {
      rows: 3,
      cols: 3
    };
  }
}

export default TableBlot;
