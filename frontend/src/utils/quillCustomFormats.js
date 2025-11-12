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

// Common font sizes for the dropdown (in pt)
export const fontSizes = [
  '8pt', '9pt', '10pt', '11pt', '12pt', '14pt', '16pt', '18pt',
  '20pt', '22pt', '24pt', '26pt', '28pt', '36pt', '48pt', '72pt'
];

// Add clipboard matcher to preserve pt units from DOCX
export function addClipboardMatcher(quill) {
  quill.clipboard.addMatcher(Node.ELEMENT_NODE, (node, delta) => {
    // No conversion needed - pt units are preserved as-is
    return delta;
  });
}
