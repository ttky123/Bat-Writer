import React, { useState } from 'react';
import { X, Table, Plus, Minus } from 'lucide-react';

const TableDialog = ({ isOpen, onClose, quillRef }) => {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);

  console.log('TableDialog render, isOpen:', isOpen);

  const handleInsertTable = () => {
    const quill = quillRef?.current?.getEditor();
    if (!quill) {
      console.error('Quill editor not found');
      return;
    }

    // Generate table HTML
    let tableHtml = '<table style="border-collapse: collapse; width: 100%; margin: 10px 0;">';
    for (let i = 0; i < rows; i++) {
      tableHtml += '<tr>';
      for (let j = 0; j < cols; j++) {
        tableHtml += `<td style="border: 1px solid #ccc; padding: 8px; min-width: 50px;">&nbsp;</td>`;
      }
      tableHtml += '</tr>';
    }
    tableHtml += '</table><p><br></p>';

    // Get current selection or end of document
    const range = quill.getSelection(true);
    const index = range ? range.index : quill.getLength();

    // Insert table using clipboard
    quill.clipboard.dangerouslyPasteHTML(index, tableHtml);

    // Close dialog and reset
    onClose();
    setRows(3);
    setCols(3);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={(e) => {
        // Close on backdrop click
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-xl shadow-2xl w-96" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2 text-gray-700 font-semibold">
            <Table size={20} />
            <span>Insert Table</span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          {/* Row/Column inputs */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Rows
              </label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setRows(Math.max(1, rows - 1))}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                  type="button"
                >
                  <Minus size={16} />
                </button>
                <input
                  type="number"
                  value={rows}
                  onChange={(e) => setRows(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))}
                  className="w-16 text-center px-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="1"
                  max="20"
                />
                <button
                  onClick={() => setRows(Math.min(20, rows + 1))}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                  type="button"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">
                Columns
              </label>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCols(Math.max(1, cols - 1))}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                  type="button"
                >
                  <Minus size={16} />
                </button>
                <input
                  type="number"
                  value={cols}
                  onChange={(e) => setCols(Math.max(1, Math.min(10, parseInt(e.target.value) || 1)))}
                  className="w-16 text-center px-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="1"
                  max="10"
                />
                <button
                  onClick={() => setCols(Math.min(10, cols + 1))}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                  type="button"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Preview */}
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              Preview
            </label>
            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50 overflow-auto max-h-48">
              <table className="border-collapse">
                <tbody>
                  {Array.from({ length: Math.min(rows, 5) }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: Math.min(cols, 5) }).map((_, j) => (
                        <td
                          key={j}
                          className="border border-gray-400 w-8 h-8 bg-white"
                        />
                      ))}
                      {cols > 5 && <td className="px-2 text-gray-400">...</td>}
                    </tr>
                  ))}
                  {rows > 5 && (
                    <tr>
                      <td colSpan={Math.min(cols, 5) + (cols > 5 ? 1 : 0)} className="text-center text-gray-400 py-1">
                        ...
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              <p className="text-sm text-gray-500 mt-2">{rows} x {cols} table</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-xl">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
            type="button"
          >
            Cancel
          </button>
          <button
            onClick={handleInsertTable}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
            type="button"
          >
            <Table size={16} />
            Insert Table
          </button>
        </div>
      </div>
    </div>
  );
};

export default TableDialog;
