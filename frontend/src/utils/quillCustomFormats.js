import Quill from 'quill';

const Parchment = Quill.import('parchment');

// Create a custom size attributor using inline styles
const CustomSizeStyle = new Parchment.Attributor.Style('size', 'font-size', {
  scope: Parchment.Scope.INLINE,
  whitelist: null  // Allow any size value
});

export function registerCustomFormats() {
  // Register our custom size format (overwrites default)
  Quill.register(CustomSizeStyle, true);
}

// Common font sizes for the dropdown (in points)
export const fontSizes = [
  '8pt', '9pt', '10pt', '11pt', '12pt', '14pt', '16pt', '18pt',
  '20pt', '22pt', '24pt', '26pt', '28pt', '36pt', '48pt', '72pt'
];
