/**
 * Convert markdown text to HTML for rich text copying and printing
 */
export function markdownToHtml(markdown: string): string {
  if (!markdown) return "";
  
  let html = markdown;
  
  // Normalize line endings
  html = html.replace(/\r\n/g, '\n');
  
  // Convert headers - handle both with and without leading whitespace
  // Must process ### before ## before # to avoid partial matches
  html = html.replace(/^[\t ]*###[\t ]*(.+)$/gm, '<h3>$1</h3>');
  html = html.replace(/^[\t ]*##[\t ]*(.+)$/gm, '<h2>$1</h2>');
  html = html.replace(/^[\t ]*#[\t ]*(.+)$/gm, '<h1>$1</h1>');
  
  // Convert bold text
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/__(.+?)__/g, '<strong>$1</strong>');
  
  // Convert italic text (but not inside URLs or already processed)
  html = html.replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '<em>$1</em>');
  html = html.replace(/(?<!_)_([^_\n]+)_(?!_)/g, '<em>$1</em>');
  
  // Convert numbered lists
  html = html.replace(/^[\t ]*(\d+)\.\s+(.+)$/gm, '<li class="numbered">$2</li>');
  
  // Convert unordered lists
  const lines = html.split('\n');
  const processedLines: string[] = [];
  let inUnorderedList = false;
  let inOrderedList = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const unorderedMatch = line.match(/^[\t ]*[-*•]\s+(.+)$/);
    const orderedMatch = line.match(/^<li class="numbered">(.+)<\/li>$/);
    
    if (unorderedMatch) {
      if (inOrderedList) {
        processedLines.push('</ol>');
        inOrderedList = false;
      }
      if (!inUnorderedList) {
        processedLines.push('<ul>');
        inUnorderedList = true;
      }
      processedLines.push(`<li>${unorderedMatch[1]}</li>`);
    } else if (orderedMatch) {
      if (inUnorderedList) {
        processedLines.push('</ul>');
        inUnorderedList = false;
      }
      if (!inOrderedList) {
        processedLines.push('<ol>');
        inOrderedList = true;
      }
      processedLines.push(`<li>${orderedMatch[1]}</li>`);
    } else {
      if (inUnorderedList) {
        processedLines.push('</ul>');
        inUnorderedList = false;
      }
      if (inOrderedList) {
        processedLines.push('</ol>');
        inOrderedList = false;
      }
      
      // Convert paragraphs (non-empty lines that aren't headers)
      const trimmedLine = line.trim();
      if (trimmedLine && !trimmedLine.startsWith('<h') && !trimmedLine.startsWith('<ul') && !trimmedLine.startsWith('<ol') && !trimmedLine.startsWith('<li')) {
        processedLines.push(`<p>${line}</p>`);
      } else if (trimmedLine.startsWith('<h')) {
        processedLines.push(line);
      } else if (trimmedLine === '') {
        // Keep empty lines for spacing but don't wrap
        processedLines.push('<br/>');
      } else {
        processedLines.push(line);
      }
    }
  }
  
  if (inUnorderedList) {
    processedLines.push('</ul>');
  }
  if (inOrderedList) {
    processedLines.push('</ol>');
  }
  
  html = processedLines.join('\n');
  
  // Clean up empty paragraphs and excessive breaks
  html = html.replace(/<p>\s*<\/p>/g, '');
  html = html.replace(/(<br\/>){3,}/g, '<br/><br/>');
  
  return html;
}

/**
 * Standard print styles shared across all personas
 */
const standardPrintStyles = `
  @page { margin: 2cm; }
  * { box-sizing: border-box; }
  
  body { 
    font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; 
    padding: 0;
    max-width: 100%;
    margin: 0 auto;
    line-height: 1.7;
    color: #1a1a1a;
    font-size: 12pt;
  }
  
  .print-header {
    border-bottom: 2px solid #1a1a1a;
    padding-bottom: 16px;
    margin-bottom: 24px;
  }
  
  .print-header h1 {
    font-size: 20pt;
    font-weight: 700;
    color: #1a1a1a;
    margin: 0 0 8px 0;
  }
  
  .print-header .date {
    font-size: 10pt;
    color: #666;
  }
  
  .content h1 {
    font-size: 18pt;
    font-weight: 700;
    color: #1a1a1a;
    margin: 24px 0 12px 0;
    border-bottom: 1px solid #e5e7eb;
    padding-bottom: 8px;
  }
  
  .content h2 {
    font-size: 14pt;
    font-weight: 600;
    color: #1a1a1a;
    margin: 20px 0 10px 0;
  }
  
  .content h3 {
    font-size: 12pt;
    font-weight: 600;
    color: #1a1a1a;
    margin: 16px 0 8px 0;
  }
  
  .content p {
    margin: 8px 0;
    text-align: left;
  }
  
  .content ul, .content ol {
    margin: 12px 0;
    padding-left: 24px;
  }
  
  .content li {
    margin: 6px 0;
    line-height: 1.5;
  }
  
  .content strong {
    font-weight: 600;
  }
  
  .content br {
    display: block;
    margin: 4px 0;
    content: "";
  }
  
  @media print {
    body {
      print-color-adjust: exact;
      -webkit-print-color-adjust: exact;
    }
  }
`;

/**
 * Generate a complete HTML document for printing with professional styling
 */
export function generatePrintHtml(content: string, title: string, language: string = 'no'): string {
  const htmlContent = markdownToHtml(content);
  const locale = language === 'en' ? 'en-GB' : language === 'sv' ? 'sv-SE' : 'nb-NO';
  return `
    <!DOCTYPE html>
    <html lang="${language}">
      <head>
        <meta charset="UTF-8">
        <title>${title}</title>
        <style>${standardPrintStyles}</style>
      </head>
      <body>
        <div class="print-header">
          <h1>${title}</h1>
          <div class="date">${new Date().toLocaleDateString(locale, { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })}</div>
        </div>
        <div class="content">
          ${htmlContent}
        </div>
      </body>
    </html>
  `;
}
