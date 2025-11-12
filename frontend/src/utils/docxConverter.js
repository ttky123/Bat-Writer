/**
 * Convert DocumentContent to Quill Delta format
 * This bypasses HTML parsing issues with inline styles
 */
export function documentContentToDelta(docContent) {
  const ops = [];

  docContent.paragraphs.forEach((paragraph, paraIndex) => {
    paragraph.runs.forEach(run => {
      const attributes = {};

      // Add formatting attributes
      if (run.bold) attributes.bold = true;
      if (run.italic) attributes.italic = true;
      if (run.underline) attributes.underline = true;
      if (run.strike) attributes.strike = true;

      // Font family
      if (run.fontFamily && run.fontFamily !== 'Calibri') {
        attributes.font = run.fontFamily;
      }

      // Font size - use pt units directly (no conversion)
      // Always set font size explicitly, including default 11pt
      if (run.fontSize) {
        attributes.size = `${run.fontSize}pt`;
      }

      // Text color
      if (run.color && run.color !== '#000000') {
        attributes.color = run.color;
      }

      // Background color
      if (run.backgroundColor && run.backgroundColor !== '' && run.backgroundColor !== 'none') {
        attributes.background = run.backgroundColor;
      }

      // Insert text with attributes
      if (run.text) {
        if (Object.keys(attributes).length > 0) {
          ops.push({ insert: run.text, attributes });
        } else {
          ops.push({ insert: run.text });
        }
      }
    });

    // Add newline with paragraph formatting at the end of each paragraph
    const paraAttributes = {};
    if (paragraph.alignment && paragraph.alignment !== 'LEFT') {
      paraAttributes.align = paragraph.alignment.toLowerCase();
    }
    if (paragraph.indentation && paragraph.indentation > 0) {
      paraAttributes.indent = Math.floor(paragraph.indentation / 30);
    }

    // Add list formatting
    if (paragraph.listType) {
      paraAttributes.list = paragraph.listType; // 'ordered' or 'bullet'
      if (paragraph.listLevel && paragraph.listLevel > 0) {
        paraAttributes.indent = paragraph.listLevel;
      }
    }

    // Add line spacing (Quill uses 'lineheight' custom attribute)
    // Note: Quill doesn't have built-in line spacing, so we'll store it as a custom attribute
    if (paragraph.lineSpacing && paragraph.lineSpacing !== 1.0) {
      paraAttributes.lineheight = paragraph.lineSpacing.toString();
    }

    if (Object.keys(paraAttributes).length > 0) {
      ops.push({ insert: '\n', attributes: paraAttributes });
    } else {
      ops.push({ insert: '\n' });
    }
  });

  return { ops };
}

/**
 * Enhanced HTML to DocumentContent converter
 * Extracts all formatting from Quill HTML including:
 * - Bold, Italic, Underline, Strike
 * - Font family, size
 * - Text color, background color
 * - Paragraph alignment, indentation
 */

export function htmlToDocumentContent(html) {
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;

  const paragraphs = [];
  const elements = tempDiv.querySelectorAll('p, h1, h2, h3, li');

  if (elements.length === 0) {
    // Empty document
    paragraphs.push(createEmptyParagraph());
  } else {
    elements.forEach(element => {
      const runs = [];

      // Get paragraph-level alignment
      const alignment = extractAlignment(element);
      const indentation = extractIndentation(element);

      // Get list information
      const { listType, listLevel } = extractListInfo(element);

      // Get line spacing
      const lineSpacing = extractLineSpacing(element);

      // Process child nodes recursively
      processNode(element, runs, {});

      if (runs.length === 0) {
        runs.push(createEmptyRun());
      }

      paragraphs.push({
        runs: runs,
        alignment: alignment,
        indentation: indentation,
        listType: listType,
        listLevel: listLevel,
        lineSpacing: lineSpacing
      });
    });
  }

  return { paragraphs };
}

function processNode(node, runs, inheritedStyles) {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent;
    if (text) {
      runs.push(createRun(text, inheritedStyles));
    }
  } else if (node.nodeType === Node.ELEMENT_NODE) {
    // Merge inherited styles with current element styles
    const currentStyles = { ...inheritedStyles };

    // Extract formatting from element
    const tagName = node.tagName.toUpperCase();

    // Bold
    if (tagName === 'STRONG' || tagName === 'B') {
      currentStyles.bold = true;
    }

    // Italic
    if (tagName === 'EM' || tagName === 'I') {
      currentStyles.italic = true;
    }

    // Underline
    if (tagName === 'U') {
      currentStyles.underline = true;
    }

    // Strike
    if (tagName === 'S' || tagName === 'STRIKE' || tagName === 'DEL') {
      currentStyles.strike = true;
    }

    // Extract style attributes
    if (node.style) {
      // Font family
      if (node.style.fontFamily) {
        currentStyles.fontFamily = node.style.fontFamily.replace(/['"]/g, '');
      }

      // Font size (convert px to pt)
      if (node.style.fontSize) {
        const fontSize = parseFontSize(node.style.fontSize);
        if (fontSize) currentStyles.fontSize = fontSize;
      }

      // Text color
      if (node.style.color) {
        currentStyles.color = rgbToHex(node.style.color);
      }

      // Background color
      if (node.style.backgroundColor) {
        currentStyles.backgroundColor = rgbToHex(node.style.backgroundColor);
      }
    }

    // Extract class-based Quill formatting
    if (node.className) {
      const classes = node.className.split(' ');
      classes.forEach(cls => {
        // Quill size classes
        if (cls.includes('ql-size-small')) currentStyles.fontSize = 10;
        if (cls.includes('ql-size-large')) currentStyles.fontSize = 18;
        if (cls.includes('ql-size-huge')) currentStyles.fontSize = 32;

        // Quill font classes
        if (cls.includes('ql-font-')) {
          const font = cls.replace('ql-font-', '');
          currentStyles.fontFamily = mapQuillFont(font);
        }
      });
    }

    // Process children recursively
    node.childNodes.forEach(child => processNode(child, runs, currentStyles));
  }
}

function createRun(text, styles) {
  return {
    text: text,
    bold: styles.bold || false,
    italic: styles.italic || false,
    underline: styles.underline || false,
    strike: styles.strike || false,
    fontFamily: styles.fontFamily || 'Calibri',
    fontSize: styles.fontSize || 11,
    color: styles.color || '#000000',
    backgroundColor: styles.backgroundColor || ''
  };
}

function createEmptyRun() {
  return {
    text: '',
    bold: false,
    italic: false,
    underline: false,
    strike: false,
    fontFamily: 'Calibri',
    fontSize: 11,
    color: '#000000',
    backgroundColor: ''
  };
}

function createEmptyParagraph() {
  return {
    runs: [createEmptyRun()],
    alignment: 'LEFT',
    indentation: 0,
    listType: null,
    listLevel: 0,
    lineSpacing: 1.0
  };
}

function extractAlignment(element) {
  if (element.style.textAlign) {
    const align = element.style.textAlign.toUpperCase();
    if (['LEFT', 'CENTER', 'RIGHT', 'JUSTIFY'].includes(align)) {
      return align;
    }
  }

  // Check Quill alignment classes
  if (element.className) {
    if (element.className.includes('ql-align-center')) return 'CENTER';
    if (element.className.includes('ql-align-right')) return 'RIGHT';
    if (element.className.includes('ql-align-justify')) return 'JUSTIFY';
  }

  return 'LEFT';
}

function extractIndentation(element) {
  // Quill uses classes for indentation
  if (element.className) {
    const match = element.className.match(/ql-indent-(\d+)/);
    if (match) {
      return parseInt(match[1]) * 30; // 30pt per indent level
    }
  }

  if (element.style.marginLeft) {
    return parseInt(element.style.marginLeft) || 0;
  }

  return 0;
}

function extractListInfo(element) {
  // Check if element is a list item
  if (element.tagName.toUpperCase() !== 'LI') {
    return { listType: null, listLevel: 0 };
  }

  // Determine list type from parent element
  const parentList = element.parentElement;
  let listType = null;

  if (parentList) {
    const parentTag = parentList.tagName.toUpperCase();
    if (parentTag === 'OL') {
      listType = 'ordered';
    } else if (parentTag === 'UL') {
      listType = 'bullet';
    }
  }

  // Extract list level from ql-indent-N class
  let listLevel = 0;
  if (element.className) {
    const match = element.className.match(/ql-indent-(\d+)/);
    if (match) {
      listLevel = parseInt(match[1]);
    }
  }

  return { listType, listLevel };
}

function extractLineSpacing(element) {
  // Try to extract line spacing from inline styles or custom data attributes
  // Default to 1.0 (single spacing)
  let lineSpacing = 1.0;

  if (element.style.lineHeight) {
    const lineHeight = element.style.lineHeight;
    // If it's a number or a number with no unit, treat it as a multiplier
    if (!isNaN(lineHeight)) {
      lineSpacing = parseFloat(lineHeight);
    } else if (lineHeight.endsWith('em')) {
      lineSpacing = parseFloat(lineHeight);
    }
    // For other units (px, pt), we'd need more complex conversion - skip for now
  }

  // Check for custom lineheight attribute (from Quill custom format)
  if (element.getAttribute && element.getAttribute('data-lineheight')) {
    lineSpacing = parseFloat(element.getAttribute('data-lineheight'));
  }

  return lineSpacing;
}

function parseFontSize(fontSize) {
  // Convert various font size formats to points
  if (fontSize.endsWith('px')) {
    const px = parseFloat(fontSize);
    return Math.round(px * 0.75); // px to pt conversion
  }
  if (fontSize.endsWith('pt')) {
    return parseInt(fontSize);
  }
  if (fontSize.endsWith('em')) {
    const em = parseFloat(fontSize);
    return Math.round(em * 12); // Assume base 12pt
  }
  return null;
}

function rgbToHex(rgb) {
  if (!rgb) return '#000000';

  // Already hex
  if (rgb.startsWith('#')) {
    return rgb;
  }

  // Parse rgb(r, g, b) or rgba(r, g, b, a)
  const match = rgb.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (match) {
    const r = parseInt(match[1]);
    const g = parseInt(match[2]);
    const b = parseInt(match[3]);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  return '#000000';
}

function mapQuillFont(quillFont) {
  const fontMap = {
    'serif': 'Times New Roman',
    'monospace': 'Courier New',
    'arial': 'Arial',
    'times-new-roman': 'Times New Roman',
    'calibri': 'Calibri',
    'courier': 'Courier New',
    'georgia': 'Georgia',
    'helvetica': 'Helvetica',
    'verdana': 'Verdana'
  };
  return fontMap[quillFont] || 'Calibri';
}

/**
 * Convert DocumentContent to HTML for Quill
 */
export function documentContentToHtml(docContent) {
  let html = '';

  docContent.paragraphs.forEach(paragraph => {
    const alignmentStyle = paragraph.alignment !== 'LEFT'
      ? ` style="text-align: ${paragraph.alignment.toLowerCase()};"`
      : '';

    let paragraphHtml = `<p${alignmentStyle}>`;

    paragraph.runs.forEach(run => {
      let text = run.text || '';

      // Build inline styles
      const styles = [];
      if (run.color && run.color !== '#000000') {
        styles.push(`color: ${run.color}`);
      }
      if (run.backgroundColor && run.backgroundColor !== '' && run.backgroundColor !== 'none') {
        styles.push(`background-color: ${run.backgroundColor}`);
      }
      if (run.fontFamily && run.fontFamily !== 'Calibri') {
        styles.push(`font-family: '${run.fontFamily}'`);
      }
      if (run.fontSize && run.fontSize !== 11) {
        // Use pt units directly
        styles.push(`font-size: ${run.fontSize}pt`);
      }

      const styleAttr = styles.length > 0 ? ` style="${styles.join('; ')}"` : '';

      // Always wrap in span with styles if there are any styles
      if (styleAttr) {
        text = `<span${styleAttr}>${text}</span>`;
      }

      // Apply formatting tags independently (can be combined)
      if (run.strike) {
        text = `<s>${text}</s>`;
      }
      if (run.underline) {
        text = `<u>${text}</u>`;
      }
      if (run.italic) {
        text = `<em>${text}</em>`;
      }
      if (run.bold) {
        text = `<strong>${text}</strong>`;
      }

      paragraphHtml += text;
    });

    paragraphHtml += '</p>';
    html += paragraphHtml;
  });

  return html || '<p></p>';
}
