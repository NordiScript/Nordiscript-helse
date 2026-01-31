import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.89.0";
import JSZip from "https://esm.sh/jszip@3.10.1";
// @deno-types="https://esm.sh/unpdf@0.12.1/dist/index.d.ts"
import { extractText, getDocumentProxy } from "https://esm.sh/unpdf@0.12.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

type SupportedLanguage = "no" | "en" | "sv";

function getLanguage(req: Request): SupportedLanguage {
  const acceptLang = req.headers.get("Accept-Language") || "no";
  if (acceptLang.startsWith("en")) return "en";
  if (acceptLang.startsWith("sv")) return "sv";
  return "no";
}

function getMessages(lang: SupportedLanguage) {
  const messages = {
    no: {
      invalidRequest: "Ugyldig forespørsel",
      missingDocumentId: "Dokument-ID mangler",
      documentNotFound: "Dokument ikke funnet",
      unsupportedFormat: "Filformatet støttes ikke. Støttede formater: PDF, DOCX",
      extractionSuccess: "Tekst hentet ut",
      extractionFailed: "Kunne ikke hente ut tekst fra dokumentet",
      downloadFailed: "Kunne ikke laste ned dokumentet",
    },
    en: {
      invalidRequest: "Invalid request",
      missingDocumentId: "Document ID is missing",
      documentNotFound: "Document not found",
      unsupportedFormat: "File format not supported. Supported formats: PDF, DOCX",
      extractionSuccess: "Text extracted successfully",
      extractionFailed: "Could not extract text from document",
      downloadFailed: "Could not download document",
    },
    sv: {
      invalidRequest: "Ogiltig förfrågan",
      missingDocumentId: "Dokument-ID saknas",
      documentNotFound: "Dokumentet hittades inte",
      unsupportedFormat: "Filformatet stöds inte. Format som stöds: PDF, DOCX",
      extractionSuccess: "Text extraherad",
      extractionFailed: "Kunde inte extrahera text från dokumentet",
      downloadFailed: "Kunde inte ladda ner dokumentet",
    },
  };
  return messages[lang];
}

// Extract text from PDF using unpdf library - with per-page markers for slide references
async function extractTextFromPdf(arrayBuffer: ArrayBuffer): Promise<{ text: string; totalPages: number; hasPageMarkers: boolean }> {
  try {
    console.log("Starting PDF extraction with unpdf (per-page mode)...");
    const data = new Uint8Array(arrayBuffer);
    
    // Get document proxy to access individual pages
    const doc = await getDocumentProxy(data);
    const totalPages = doc.numPages;
    
    console.log(`PDF has ${totalPages} pages, extracting text per page...`);
    
    const pageTexts: string[] = [];
    
    // Extract text from each page separately with markers
    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      try {
        const page = await doc.getPage(pageNum);
        const textContent = await page.getTextContent();
        
        // Combine all text items from this page
        const pageText = textContent.items
          .filter((item: any) => 'str' in item)
          .map((item: any) => item.str)
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();
        
        if (pageText.length > 0) {
          // Add slide marker before each page's content
          pageTexts.push(`[LYSBILDE ${pageNum}]\n${pageText}`);
        } else {
          // Even if no text, mark the slide exists (might be image-only)
          pageTexts.push(`[LYSBILDE ${pageNum}]\n(Ingen tekst på dette lysbildet)`);
        }
      } catch (pageError) {
        console.error(`Error extracting page ${pageNum}:`, pageError);
        pageTexts.push(`[LYSBILDE ${pageNum}]\n(Kunne ikke hente tekst fra dette lysbildet)`);
      }
    }
    
    const combinedText = pageTexts.join("\n\n");
    console.log(`PDF extraction complete: ${totalPages} pages, ${combinedText.length} characters with slide markers`);
    
    if (combinedText.trim().length === 0 || !pageTexts.some(t => !t.includes("Ingen tekst") && !t.includes("Kunne ikke"))) {
      // All pages empty or failed, try fallback
      console.log("No text found on any page, falling back to regex extraction...");
      const fallbackText = extractTextFromPdfFallback(arrayBuffer);
      return { text: fallbackText, totalPages, hasPageMarkers: false };
    }
    
    return { text: combinedText, totalPages, hasPageMarkers: true };
  } catch (error) {
    console.error("PDF extraction error:", error);
    
    // Fallback to simple regex extraction if unpdf fails
    console.log("Falling back to regex-based extraction...");
    const fallbackText = extractTextFromPdfFallback(arrayBuffer);
    return { text: fallbackText, totalPages: 0, hasPageMarkers: false };
  }
}

// Fallback regex-based extraction for PDFs that pdfjs can't handle
function extractTextFromPdfFallback(arrayBuffer: ArrayBuffer): string {
  try {
    const bytes = new Uint8Array(arrayBuffer);
    const text = new TextDecoder("latin1").decode(bytes);
    
    const textParts: string[] = [];
    
    // Match text between BT (begin text) and ET (end text) markers
    const btEtRegex = /BT\s*([\s\S]*?)\s*ET/g;
    let match;
    
    while ((match = btEtRegex.exec(text)) !== null) {
      const block = match[1];
      const tjRegex = /\(([^)]*)\)\s*Tj/g;
      let tjMatch;
      while ((tjMatch = tjRegex.exec(block)) !== null) {
        const decoded = tjMatch[1]
          .replace(/\\n/g, "\n")
          .replace(/\\r/g, "")
          .replace(/\\t/g, " ")
          .replace(/\\\(/g, "(")
          .replace(/\\\)/g, ")")
          .replace(/\\\\/g, "\\");
        if (decoded.trim()) {
          textParts.push(decoded);
        }
      }
      
      const tjArrayRegex = /\[(.*?)\]\s*TJ/g;
      let tjArrayMatch;
      while ((tjArrayMatch = tjArrayRegex.exec(block)) !== null) {
        const arrayContent = tjArrayMatch[1];
        const stringRegex = /\(([^)]*)\)/g;
        let stringMatch;
        while ((stringMatch = stringRegex.exec(arrayContent)) !== null) {
          const decoded = stringMatch[1]
            .replace(/\\n/g, "\n")
            .replace(/\\r/g, "")
            .replace(/\\t/g, " ")
            .replace(/\\\(/g, "(")
            .replace(/\\\)/g, ")")
            .replace(/\\\\/g, "\\");
          if (decoded.trim()) {
            textParts.push(decoded);
          }
        }
      }
    }
    
    if (textParts.length === 0) {
      const readableRegex = /[A-Za-zÆØÅæøå0-9\s.,!?;:'"()-]{20,}/g;
      let readableMatch;
      while ((readableMatch = readableRegex.exec(text)) !== null) {
        textParts.push(readableMatch[0].trim());
      }
    }
    
    const result = textParts.join(" ").replace(/\s+/g, " ").trim();
    console.log(`Fallback extraction found ${result.length} characters`);
    return result || "Kunne ikke trekke ut tekst fra PDF. Dokumentet kan være skannet eller inneholde kun bilder.";
  } catch (error) {
    console.error("Fallback PDF extraction error:", error);
    return "Kunne ikke trekke ut tekst fra PDF.";
  }
}

// Extract text from DOCX (Office Open XML)
async function extractTextFromDocx(arrayBuffer: ArrayBuffer): Promise<string> {
  try {
    const zip = new JSZip();
    const docx = await zip.loadAsync(arrayBuffer);
    
    // DOCX stores main content in word/document.xml
    const documentXml = await docx.file("word/document.xml")?.async("text");
    if (!documentXml) {
      throw new Error("No document.xml found in DOCX");
    }
    
    // Parse XML and extract text content
    const textContent = documentXml
      .replace(/<w:p[^>]*>/g, "\n") // Paragraph breaks
      .replace(/<w:br[^>]*>/g, "\n") // Line breaks
      .replace(/<w:tab[^>]*>/g, "\t") // Tabs
      .replace(/<[^>]+>/g, "") // Remove all XML tags
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&")
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/\n{3,}/g, "\n\n") // Normalize multiple newlines
      .trim();
    
    return textContent;
  } catch (error) {
    console.error("DOCX extraction error:", error);
    throw new Error("Failed to extract text from DOCX");
  }
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const lang = getLanguage(req);
  const msg = getMessages(lang);

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);
    
    // Get authenticated user
    const authHeader = req.headers.get("Authorization");
    let authenticatedUserId: string | null = null;
    
    if (authHeader) {
      const userClient = createClient(supabaseUrl, supabaseAnonKey, {
        global: { headers: { Authorization: authHeader } },
      });
      const { data: { user }, error: userError } = await userClient.auth.getUser();
      if (!userError && user) {
        authenticatedUserId = user.id;
      }
    }
    
    const body = await req.json();
    const { documentId, action } = body;
    
    console.log(`parse-document called: action=${action}, documentId=${documentId}, user=${authenticatedUserId}`);
    
    if (!documentId) {
      return new Response(JSON.stringify({ error: msg.missingDocumentId }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    
    // Fetch document record
    const { data: docRecord, error: docError } = await supabaseAdmin
      .from("student_session_documents")
      .select("*")
      .eq("id", documentId)
      .single();
    
    if (docError || !docRecord) {
      console.error("Document lookup error:", docError);
      return new Response(JSON.stringify({ error: msg.documentNotFound }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    
    console.log(`Found document: ${docRecord.file_name}, type: ${docRecord.file_type}, path: ${docRecord.file_path}`);
    
    // Check file type
    const fileType = docRecord.file_type?.toLowerCase() || "";
    const isPdf = fileType.includes("pdf") || docRecord.file_name.toLowerCase().endsWith(".pdf");
    const isDocx = fileType.includes("docx") || 
                   fileType.includes("openxmlformats") || 
                   docRecord.file_name.toLowerCase().endsWith(".docx");
    
    if (!isPdf && !isDocx) {
      return new Response(JSON.stringify({ error: msg.unsupportedFormat }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    
    // Download file from storage
    const { data: fileData, error: downloadError } = await supabaseAdmin.storage
      .from("student-documents")
      .download(docRecord.file_path);
    
    if (downloadError || !fileData) {
      console.error("Download error:", downloadError);
      return new Response(JSON.stringify({ error: msg.downloadFailed }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    
    console.log(`Downloaded file, size: ${fileData.size} bytes`);
    
    // Extract text based on file type
    let extractedText = "";
    let totalPages = 0;
    let hasPageMarkers = false;
    const arrayBuffer = await fileData.arrayBuffer();
    
    try {
      if (isPdf) {
        console.log("Extracting text from PDF...");
        const pdfResult = await extractTextFromPdf(arrayBuffer);
        extractedText = pdfResult.text;
        totalPages = pdfResult.totalPages;
        hasPageMarkers = pdfResult.hasPageMarkers;
      } else if (isDocx) {
        console.log("Extracting text from DOCX...");
        extractedText = await extractTextFromDocx(arrayBuffer);
      }
      
      console.log(`Extracted ${extractedText.length} characters, ${totalPages} pages, hasMarkers: ${hasPageMarkers}`);
    } catch (extractError) {
      console.error("Extraction error:", extractError);
      return new Response(JSON.stringify({ error: msg.extractionFailed }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    
    // Update document record with extracted text and metadata
    const { error: updateError } = await supabaseAdmin
      .from("student_session_documents")
      .update({
        extracted_text: extractedText,
        extraction_status: "completed",
        updated_at: new Date().toISOString(),
      })
      .eq("id", documentId);
    
    if (updateError) {
      console.error("Failed to save extracted text:", updateError);
    } else {
      console.log("Extracted text saved to database");
    }
    
    return new Response(
      JSON.stringify({
        success: true,
        message: msg.extractionSuccess,
        documentId,
        extractedText,
        characterCount: extractedText.length,
        totalPages,
        hasPageMarkers,
        filePath: docRecord.file_path, // Include file path for frontend PDF rendering
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("parse-document error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : msg.extractionFailed }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
