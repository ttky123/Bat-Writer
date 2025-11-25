import { Quill } from 'react-quill';

const BlockEmbed = Quill.import('blots/block/embed');

class TableBlot extends BlockEmbed {
  static blotName = 'table';
  static tagName = 'div';
  static className = 'ql-table-embed';

  static create(value) {
    const node = super.create(value);
    node.setAttribute('contenteditable', 'false');

    // Create table HTML
    const table = document.createElement('table');
    table.style.borderCollapse = 'collapse';
    table.style.width = '100%';
    table.style.margin = '10px 0';
    table.style.border = '1px solid #ddd';

    // If we have full table data, render it
    if (value.tableData && value.tableData.rows) {
      const tableData = value.tableData;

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

          // Extract text from cell paragraphs
          let cellText = '';
          if (cell.paragraphs && cell.paragraphs.length > 0) {
            cell.paragraphs.forEach((para, idx) => {
              if (para.runs && para.runs.length > 0) {
                para.runs.forEach(run => {
                  if (run.text) {
                    cellText += run.text;
                  }
                });
              }
              // Add line break between paragraphs (except last one)
              if (idx < cell.paragraphs.length - 1) {
                cellText += '\n';
              }
            });
          }

          td.textContent = cellText || '\u00A0'; // Non-breaking space if empty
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
