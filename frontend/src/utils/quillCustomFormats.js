import Quill from 'quill';

const SizeStyle = Quill.import('attributors/style/size');

// Create a custom size format that supports arbitrary point values
class CustomSizeStyle extends SizeStyle {
  static formats(domNode) {
    const fontSize = domNode.style.fontSize;
    if (!fontSize) return undefined;

    // Extract numeric value from font-size (e.g., "26pt" -> "26pt")
    return fontSize;
  }
}

// Configure whitelist to accept arbitrary point sizes
CustomSizeStyle.whitelist = null; // Allow any size

export function registerCustomFormats() {
  // Register our custom size format
  Quill.register(CustomSizeStyle, true);
}

// Common font sizes for the dropdown (in points)
export const fontSizes = [
  '8pt', '9pt', '10pt', '11pt', '12pt', '14pt', '16pt', '18pt',
  '20pt', '22pt', '24pt', '26pt', '28pt', '36pt', '48pt', '72pt'
];
