import { generatePrintHtml, markdownToHtml } from "./markdownToHtml";

/**
 * Print content using a hidden iframe (no new tab opened)
 * @param content - The markdown content to print
 * @param title - The document title
 * @param language - The language code for date formatting
 */
export function printWithIframe(content: string, title: string, language: string = 'no'): void {
  if (!content) return;
  
  // Create a hidden iframe for printing without opening a new tab
  const printFrame = document.createElement('iframe');
  printFrame.style.position = 'absolute';
  printFrame.style.top = '-9999px';
  printFrame.style.left = '-9999px';
  printFrame.style.width = '0';
  printFrame.style.height = '0';
  document.body.appendChild(printFrame);
  
  const printContent = generatePrintHtml(content, title, language);
  
  const frameDoc = printFrame.contentWindow?.document;
  if (frameDoc) {
    frameDoc.open();
    frameDoc.write(printContent);
    frameDoc.close();
    
    // Wait for content to load, then print
    printFrame.onload = () => {
      setTimeout(() => {
        printFrame.contentWindow?.print();
        // Remove iframe after printing
        setTimeout(() => {
          document.body.removeChild(printFrame);
        }, 1000);
      }, 100);
    };
  }
}

/**
 * Print multiple sections with custom styling using a hidden iframe
 * @param sections - Array of sections with type and text
 * @param title - The document title
 * @param language - The language code
 * @param generatedText - Optional footer text
 */
export function printSectionsWithIframe(
  sections: Array<{ type: string; text: string }>,
  title: string,
  language: string = 'no',
  generatedText?: string
): void {
  const printFrame = document.createElement('iframe');
  printFrame.style.position = 'absolute';
  printFrame.style.top = '-9999px';
  printFrame.style.left = '-9999px';
  printFrame.style.width = '0';
  printFrame.style.height = '0';
  document.body.appendChild(printFrame);
  
  const sectionsHtml = sections.map((section) => `
    <div class="section">
      <div class="section-title">${section.type}</div>
      <div class="section-content">${markdownToHtml(section.text)}</div>
    </div>
  `).join("");

  const printContent = `
    <!DOCTYPE html>
    <html lang="${language}">
      <head>
        <meta charset="UTF-8">
        <title>${title}</title>
        <style>
          @page { margin: 2cm; }
          * { box-sizing: border-box; }
          body { 
            font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif; 
            padding: 0;
            max-width: 100%;
            margin: 0 auto;
            line-height: 1.7;
            color: #1a1a1a;
            font-size: 12pt;
          }
          .logo { 
            font-size: 24pt; 
            font-weight: bold; 
            color: #1a1a1a; 
            margin-bottom: 24px;
            padding-bottom: 16px;
            border-bottom: 2px solid #1a1a1a;
          }
          .section { 
            margin-bottom: 32px; 
            page-break-inside: avoid;
          }
          .section-title { 
            font-size: 10pt; 
            color: #1a1a1a; 
            margin-bottom: 12px; 
            text-transform: uppercase;
            font-weight: 600;
            letter-spacing: 0.5px;
          }
          .section-content { line-height: 1.7; }
          .section-content h1 {
            font-size: 16pt;
            font-weight: 700;
            color: #1a1a1a;
            margin: 20px 0 12px 0;
            border-bottom: 1px solid #e5e7eb;
            padding-bottom: 8px;
          }
          .section-content h2 {
            font-size: 14pt;
            font-weight: 600;
            color: #1a1a1a;
            margin: 16px 0 10px 0;
          }
          .section-content h3 {
            font-size: 12pt;
            font-weight: 600;
            color: #1a1a1a;
            margin: 14px 0 8px 0;
          }
          .section-content p { margin: 8px 0; text-align: left; }
          .section-content ul, .section-content ol { margin: 12px 0; padding-left: 24px; }
          .section-content li { margin: 6px 0; line-height: 1.5; }
          .section-content strong { font-weight: 600; }
          .section-content br { display: block; margin: 4px 0; content: ""; }
          .footer { 
            margin-top: 40px; 
            padding-top: 16px; 
            border-top: 1px solid #e5e7eb;
            font-size: 9pt; 
            color: #6b7280; 
            text-align: center;
          }
          @media print {
            body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
          }
        </style>
      </head>
      <body>
        <div class="logo">Nordiscript</div>
        ${sectionsHtml}
        ${generatedText ? `<div class="footer">${generatedText}</div>` : ""}
      </body>
    </html>
  `;
  
  const frameDoc = printFrame.contentWindow?.document;
  if (frameDoc) {
    frameDoc.open();
    frameDoc.write(printContent);
    frameDoc.close();
    
    printFrame.onload = () => {
      setTimeout(() => {
        printFrame.contentWindow?.print();
        setTimeout(() => {
          document.body.removeChild(printFrame);
        }, 1000);
      }, 100);
    };
  }
}

/**
 * Print meeting/business content with custom styling using a hidden iframe
 * @param contentHtml - The HTML content to print (from printRef.current.innerHTML)
 * @param title - The document title
 * @param date - The formatted date string
 * @param meta - Optional additional meta information
 */
export function printMeetingWithIframe(
  contentHtml: string,
  title: string,
  date: string,
  meta?: string
): void {
  const printFrame = document.createElement('iframe');
  printFrame.style.position = 'absolute';
  printFrame.style.top = '-9999px';
  printFrame.style.left = '-9999px';
  printFrame.style.width = '0';
  printFrame.style.height = '0';
  document.body.appendChild(printFrame);
  
  const printContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${title}</title>
      <style>
        @page { margin: 2cm; }
        * { box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, sans-serif;
          max-width: 800px;
          margin: 40px auto;
          padding: 20px;
          line-height: 1.6;
          color: #1a1a1a;
        }
        h1 { font-size: 24px; margin-bottom: 8px; font-weight: 700; color: #1a1a1a; }
        .meta { color: #666; margin-bottom: 24px; font-size: 14px; }
        h2 { font-size: 20px; margin-top: 24px; margin-bottom: 12px; font-weight: 600; color: #1a1a1a; }
        h3 { font-size: 16px; margin-top: 20px; margin-bottom: 8px; font-weight: 600; color: #1a1a1a; }
        ul, ol { padding-left: 24px; margin: 12px 0; }
        li { margin: 6px 0; }
        p { margin: 12px 0; }
        strong { font-weight: 600; }
        br { display: block; margin: 4px 0; content: ""; }
        @media print {
          body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
        }
      </style>
    </head>
    <body>
      <h1>${title}</h1>
      <div class="meta">${date}${meta ? ` • ${meta}` : ""}</div>
      <div>${contentHtml}</div>
    </body>
    </html>
  `;
  
  const frameDoc = printFrame.contentWindow?.document;
  if (frameDoc) {
    frameDoc.open();
    frameDoc.write(printContent);
    frameDoc.close();
    
    printFrame.onload = () => {
      setTimeout(() => {
        printFrame.contentWindow?.print();
        setTimeout(() => {
          document.body.removeChild(printFrame);
        }, 1000);
      }, 100);
    };
  }
}

/**
 * Print a team note with custom styling using a hidden iframe
 * @param contentHtml - The HTML content from the TipTap editor
 * @param title - The note title
 * @param t - Translation function
 */
export function printTeamNoteWithIframe(
  contentHtml: string,
  title: string,
  t: (key: string) => string
): void {
  const printFrame = document.createElement('iframe');
  printFrame.style.position = 'absolute';
  printFrame.style.top = '-9999px';
  printFrame.style.left = '-9999px';
  printFrame.style.width = '0';
  printFrame.style.height = '0';
  document.body.appendChild(printFrame);
  
  const now = new Date();
  const dateStr = now.toLocaleDateString('nb-NO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
  
  const printContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${title}</title>
      <style>
        @page { margin: 2cm; }
        * { box-sizing: border-box; }
        body {
          font-family: Arial, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          max-width: 800px;
          margin: 40px auto;
          padding: 20px;
          line-height: 1.6;
          color: #1a1a1a;
        }
        h1.doc-title { 
          font-size: 24px; 
          margin-bottom: 8px; 
          font-weight: 700; 
          color: #1a1a1a;
          border-bottom: 2px solid #1a1a1a;
          padding-bottom: 12px;
        }
        .meta { 
          color: #666; 
          margin-bottom: 24px; 
          font-size: 12px; 
        }
        .content h1 { font-size: 20px; margin-top: 24px; margin-bottom: 12px; font-weight: 600; }
        .content h2 { font-size: 18px; margin-top: 20px; margin-bottom: 10px; font-weight: 600; }
        .content h3 { font-size: 16px; margin-top: 16px; margin-bottom: 8px; font-weight: 600; }
        .content ul, .content ol { padding-left: 24px; margin: 12px 0; }
        .content li { margin: 6px 0; }
        .content p { margin: 12px 0; }
        .content strong { font-weight: 600; }
        .content em { font-style: italic; }
        .content u { text-decoration: underline; }
        .content blockquote { 
          border-left: 4px solid #ddd; 
          padding-left: 16px; 
          margin: 16px 0;
          font-style: italic;
          color: #555;
        }
        .content code {
          background: #f5f5f5;
          padding: 2px 6px;
          border-radius: 4px;
          font-family: monospace;
        }
        .content mark {
          background-color: #fff3cd;
          padding: 0 2px;
        }
        @media print {
          body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
        }
      </style>
    </head>
    <body>
      <h1 class="doc-title">${title}</h1>
      <div class="meta">${t("studyHub.teams.notes.printedAt")}: ${dateStr}</div>
      <div class="content">${contentHtml}</div>
    </body>
    </html>
  `;
  
  const frameDoc = printFrame.contentWindow?.document;
  if (frameDoc) {
    frameDoc.open();
    frameDoc.write(printContent);
    frameDoc.close();
    
    printFrame.onload = () => {
      setTimeout(() => {
        printFrame.contentWindow?.print();
        setTimeout(() => {
          document.body.removeChild(printFrame);
        }, 1000);
      }, 100);
    };
  }
}
