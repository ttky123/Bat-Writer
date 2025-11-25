import { Quill } from 'react-quill';

const BlockEmbed = Quill.import('blots/block/embed');

class TableBlot extends BlockEmbed {
  static blotName = 'table';
  static tagName = 'div';
  static className = 'ql-table-embed';

  static create(value) {
    const node = super.create(value);
    node.setAttribute('contenteditable', 'false');
    node.setAttribute('data-rows', value.rows);
    node.setAttribute('data-cols', value.cols);

    // Create table HTML
    const table = document.createElement('table');
    table.style.borderCollapse = 'collapse';
    table.style.width = '100%';
    table.style.margin = '10px 0';
    table.style.border = '1px solid #ddd';

    for (let i = 0; i < value.rows; i++) {
      const tr = document.createElement('tr');
      for (let j = 0; j < value.cols; j++) {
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

    node.appendChild(table);
    return node;
  }

  static value(node) {
    return {
      rows: parseInt(node.getAttribute('data-rows')) || 3,
      cols: parseInt(node.getAttribute('data-cols')) || 3
    };
  }
}

export default TableBlot;
