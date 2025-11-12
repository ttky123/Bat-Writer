import Quill from 'quill';

const Parchment = Quill.import('parchment');

// Create a custom size attributor using inline styles with px units
const CustomSizeStyle = new Parchment.Attributor.Style('size', 'font-size', {
  scope: Parchment.Scope.INLINE,
  whitelist: null  // Allow any size value
});

// Create a custom font attributor using inline styles
const CustomFontStyle = new Parchment.Attributor.Style('font', 'font-family', {
  scope: Parchment.Scope.INLINE,
  whitelist: null  // Allow any font family
});

export function registerCustomFormats() {
  // Register our custom formats (overwrites defaults)
  Quill.register(CustomSizeStyle, true);
  Quill.register(CustomFontStyle, true);
}

// Convert pt to px (1pt = 4/3 px at 96 DPI)
function ptToPx(pt) {
  return Math.round(pt * 4 / 3);
}

// Convert px to pt
function pxToPt(px) {
  return Math.round(px * 3 / 4);
}

// Common font sizes for the dropdown (in px)
export const fontSizes = [
  '11px',   // 8pt
  '12px',   // 9pt
  '13px',   // 10pt
  '15px',   // 11pt (default)
  '16px',   // 12pt
  '19px',   // 14pt
  '21px',   // 16pt
  '24px',   // 18pt
  '27px',   // 20pt
  '29px',   // 22pt
  '32px',   // 24pt
  '35px',   // 26pt
  '37px',   // 28pt
  '48px',   // 36pt
  '64px',   // 48pt
  '96px'    // 72pt
];

// Add clipboard matcher to handle pt units from DOCX
export function addClipboardMatcher(quill) {
  quill.clipboard.addMatcher(Node.ELEMENT_NODE, (node, delta) => {
    const ops = [];
    delta.ops.forEach(op => {
      // Check if this op has fontSize attribute in pt
      if (op.attributes && op.attributes.size) {
        const size = op.attributes.size;
        // Convert pt to px
        if (typeof size === 'string' && size.endsWith('pt')) {
          const pt = parseInt(size);
          op.attributes.size = ptToPx(pt) + 'px';
        }
      }
      ops.push(op);
    });
    delta.ops = ops;
    return delta;
  });
}
