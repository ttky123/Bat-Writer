import React, { useState } from 'react';
import { Table, Plus, Minus, Grid } from 'lucide-react';
import { motion } from 'framer-motion';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Card from './ui/Card';

const TableDialog = ({ isOpen, onClose, quillRef }) => {
  const [rows, setRows] = useState(3);
  const [cols, setCols] = useState(3);

  const handleInsertTable = () => {
    const quill = quillRef?.current?.getEditor();
    if (!quill) {
      console.error('Quill editor not found');
      return;
    }

    // Get current selection or cursor position
    const range = quill.getSelection(true);
    const index = range ? range.index : quill.getLength();

    // Insert table using custom blot
    quill.insertEmbed(index, 'table', { rows, cols }, 'user');

    // Move cursor after the table
    quill.setSelection(index + 1, 'silent');

    // Close dialog and reset
    onClose();
    setRows(3);
    setCols(3);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Insert Table"
      description="Configure the size of your table"
      size="md"
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        {/* Row/Column inputs */}
        <div className="grid grid-cols-2 gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <label className="block text-sm font-bold text-gray-700 mb-3">
              Rows
            </label>
            <div className="flex items-center gap-2">
              <Button
                variant="icon"
                onClick={() => setRows(Math.max(1, rows - 1))}
                disabled={rows <= 1}
              >
                <Minus size={16} />
              </Button>
              <input
                type="number"
                value={rows}
                onChange={(e) => setRows(Math.max(1, Math.min(20, parseInt(e.target.value) || 1)))}
                className="w-20 text-center px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-bold text-lg"
                min="1"
                max="20"
              />
              <Button
                variant="icon"
                onClick={() => setRows(Math.min(20, rows + 1))}
                disabled={rows >= 20}
              >
                <Plus size={16} />
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <label className="block text-sm font-bold text-gray-700 mb-3">
              Columns
            </label>
            <div className="flex items-center gap-2">
              <Button
                variant="icon"
                onClick={() => setCols(Math.max(1, cols - 1))}
                disabled={cols <= 1}
              >
                <Minus size={16} />
              </Button>
              <input
                type="number"
                value={cols}
                onChange={(e) => setCols(Math.max(1, Math.min(10, parseInt(e.target.value) || 1)))}
                className="w-20 text-center px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-bold text-lg"
                min="1"
                max="10"
              />
              <Button
                variant="icon"
                onClick={() => setCols(Math.min(10, cols + 1))}
                disabled={cols >= 10}
              >
                <Plus size={16} />
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Preview */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
            <div className="flex items-center gap-2 mb-3">
              <Grid size={18} className="text-blue-600" />
              <label className="text-sm font-bold text-blue-900">
                Preview
              </label>
            </div>
            <div className="border border-blue-200 rounded-lg p-4 bg-white overflow-auto max-h-48">
              <table className="border-collapse mx-auto">
                <tbody>
                  {Array.from({ length: Math.min(rows, 5) }).map((_, i) => (
                    <motion.tr
                      key={i}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      {Array.from({ length: Math.min(cols, 5) }).map((_, j) => (
                        <motion.td
                          key={j}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: (i * cols + j) * 0.02 }}
                          className="border-2 border-blue-400 w-10 h-10 bg-white hover:bg-blue-50 transition-colors"
                        />
                      ))}
                      {cols > 5 && <td className="px-2 text-blue-400">...</td>}
                    </motion.tr>
                  ))}
                  {rows > 5 && (
                    <tr>
                      <td colSpan={Math.min(cols, 5) + (cols > 5 ? 1 : 0)} className="text-center text-blue-400 py-1">
                        ...
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              <p className="text-sm text-blue-600 mt-3 text-center font-medium">
                {rows} row{rows > 1 ? 's' : ''} × {cols} column{cols > 1 ? 's' : ''}
              </p>
            </div>
          </Card>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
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
            onClick={handleInsertTable}
            icon={Table}
            className="flex-1"
          >
            Insert Table
          </Button>
        </motion.div>
      </motion.div>
    </Modal>
  );
};

export default TableDialog;
