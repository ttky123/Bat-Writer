import React, { useEffect, useRef } from 'react';
import { Plus, Minus, Merge, Split } from 'lucide-react';

const TableContextMenu = ({ position, onClose, onAction }) => {
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  if (!position) return null;

  const menuItems = [
    { icon: Plus, label: 'Insert Row Above', action: 'insertRowAbove' },
    { icon: Plus, label: 'Insert Row Below', action: 'insertRowBelow' },
    { icon: Plus, label: 'Insert Column Left', action: 'insertColumnLeft' },
    { icon: Plus, label: 'Insert Column Right', action: 'insertColumnRight' },
    { separator: true },
    { icon: Minus, label: 'Delete Row', action: 'deleteRow' },
    { icon: Minus, label: 'Delete Column', action: 'deleteColumn' },
    { separator: true },
    { icon: Merge, label: 'Merge Cells', action: 'mergeCells' },
    { icon: Split, label: 'Split Cell', action: 'splitCell' },
    { separator: true },
    { icon: Minus, label: 'Delete Table', action: 'deleteTable', danger: true },
  ];

  return (
    <div
      ref={menuRef}
      className="fixed bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-[9999]"
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        minWidth: '200px',
      }}
    >
      {menuItems.map((item, idx) => {
        if (item.separator) {
          return <div key={idx} className="border-t border-gray-200 my-1" />;
        }

        const Icon = item.icon;
        return (
          <button
            key={idx}
            onClick={() => {
              onAction(item.action);
              onClose();
            }}
            className={`w-full px-4 py-2 text-left flex items-center gap-3 hover:bg-gray-100 transition-colors ${
              item.danger ? 'text-red-600 hover:bg-red-50' : 'text-gray-700'
            }`}
          >
            <Icon size={16} />
            <span className="text-sm">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default TableContextMenu;
