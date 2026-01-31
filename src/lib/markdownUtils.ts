/**
 * Structure plain text content that lacks markdown formatting.
 * Detects natural section breaks and adds appropriate headings.
 * Useful for AI-generated feedback/study technique content.
 */
function structurePlainTextContent(content: string): string {
  let structured = content;
  
  // First, fix existing ## headings that lack proper line breaks after them
  // Match "## Something" immediately followed by text (no newline)
  structured = structured.replace(/^(## [^\n]+)([^\n])/gm, '$1\n\n$2');
  structured = structured.replace(/(## [^\n]+)\n([^\n#])/g, '$1\n\n$2');
  
  // Skip further processing if content already has proper markdown structure
  if (structured.includes('\n##') || structured.includes('\n\n')) {
    return structured.replace(/\n{3,}/g, '\n\n').trim();
  }
  
  // Section indicators that suggest a new section should start
  const sectionPatterns = [
    { pattern: /Tilbakemelding på din forklaring/i, heading: "## Tilbakemelding\n\n" },
    { pattern: /^Tilbakemelding$/i, heading: null }, // Already a heading, just needs line break
    { pattern: /Forklaring(en)?(\s|:)/i, heading: "\n\n## Forklaring\n\n" },
    { pattern: /Det var (noen |flere )?uklarhet/i, heading: "\n\n## Områder for forbedring\n\n" },
    { pattern: /Prøv å /i, heading: "\n\n## Forslag til forbedring\n\n" },
    { pattern: /Kan du forklare/i, heading: "\n\n## Oppfølgingsspørsmål\n\n" },
    { pattern: /Kan du utdype/i, heading: "\n\n## Oppfølgingsspørsmål\n\n" },
    { pattern: /Dette spørsmålet er relevant/i, heading: "\n\n## Hvorfor dette er viktig\n\n" },
    { pattern: /Hva mener du med/i, heading: "\n\n## Refleksjonsspørsmål\n\n" },
  ];
  
  // First, handle the beginning - add proper heading if it starts with "Tilbakemelding på din forklaring"
  const feedbackStartMatch = structured.match(/^Tilbakemelding på din forklaring/i);
  if (feedbackStartMatch) {
    structured = "## Tilbakemelding\n\n" + structured;
  }
  
  // Insert line breaks before section indicators found mid-text
  for (const { pattern, heading } of sectionPatterns) {
    if (!heading) continue;
    
    // Look for patterns after a sentence ending
    const regex = new RegExp(`([.!?])\\s*(${pattern.source})`, 'gi');
    structured = structured.replace(regex, (_, punct, sectionStart) => {
      return `${punct}${heading}${sectionStart}`;
    });
  }
  
  // If still no line breaks and content is long, break at logical sentence boundaries
  if (!structured.includes('\n\n') && structured.length > 300) {
    // Break after sentences that end with period followed by capital letter
    structured = structured.replace(/([.!?])\s+(?=[A-ZÆØÅ])/g, '$1\n\n');
  }
  
  // Clean up any triple+ line breaks
  structured = structured.replace(/\n{3,}/g, '\n\n');
  
  return structured.trim();
}

/**
 * Normalize lines that look like headings but don't have markdown prefix.
 * Identifies short lines (under 100 chars) that are followed by bullet lists or blank lines,
 * and don't start with bullet points, numbers, or existing heading markers.
 */
function normalizeHeadings(content: string): string {
  const lines = content.split('\n');
  const result: string[] = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmedLine = line.trim();
    const nextLine = lines[i + 1]?.trim() || '';
    
    // Skip if already a heading, bullet point, numbered list, or empty
    if (
      trimmedLine.startsWith('#') ||
      trimmedLine.startsWith('-') ||
      trimmedLine.startsWith('*') ||
      trimmedLine.startsWith('•') ||
      /^\d+\./.test(trimmedLine) ||
      trimmedLine === '' ||
      trimmedLine.startsWith('**') // Bold text at start
    ) {
      result.push(line);
      continue;
    }
    
    // Check if this looks like a heading:
    // - Short line (under 100 chars)
    // - Followed by bullet list, blank line, or another potential heading
    // - Doesn't end with common sentence endings followed by lowercase continuation
    const isShortEnough = trimmedLine.length > 0 && trimmedLine.length < 100;
    const nextIsBulletOrBlank = nextLine === '' || 
      nextLine.startsWith('-') || 
      nextLine.startsWith('*') || 
      nextLine.startsWith('•') ||
      /^\d+\./.test(nextLine);
    
    // Avoid false positives: if line ends with period and has common sentence structure, skip
    const looksLikeSentence = trimmedLine.endsWith('.') && trimmedLine.length > 50;
    
    if (isShortEnough && nextIsBulletOrBlank && !looksLikeSentence) {
      // Make it a heading (## for most, ### if it's very short like a single word)
      const headingLevel = trimmedLine.length < 30 ? '###' : '##';
      result.push(`${headingLevel} ${trimmedLine}`);
    } else {
      result.push(line);
    }
  }
  
  return result.join('\n');
}

/**
 * Parse raw content (potentially JSON-wrapped) into clean Markdown.
 * Handles OpenAI API responses from Make.com and structured lecture notes.
 */
export function parseMarkdownContent(raw: string): string {
  if (!raw?.trim()) return "";
  
  let content = raw;
  
  // Remove markdown code block wrapper if present (```json ... ```)
  const codeBlockMatch = content.match(/^```(?:json)?\s*\n?([\s\S]*?)\n?```$/);
  if (codeBlockMatch) {
    content = codeBlockMatch[1].trim();
  }
  
  try {
    let parsed = JSON.parse(content);
    
    // Handle OpenAI API response wrapper from Make.com
    // Structure: { choices: [{ message: { content: "..." } }] }
    if (parsed?.choices?.[0]?.message?.content) {
      const openAIContent = parsed.choices[0].message.content;
      // The content itself might be JSON string with the structured notes
      try {
        parsed = typeof openAIContent === "string" ? JSON.parse(openAIContent) : openAIContent;
      } catch {
        // Content is plain text/markdown
        content = openAIContent;
        parsed = null;
      }
    }
    
    // Handle structured lecture notes format from Make.com
    // Structure: { lecture_metadata, study_notes_part1, study_notes_part2, study_notes_part3, exam_section }
    if (parsed && typeof parsed === "object") {
      const parts: string[] = [];
      
      // Handle glossary JSON format with executive_summary and glossary array
      // Structure: { executive_summary: string, glossary: [{ term, definition }] }
      const executiveSummary = parsed.executive_summary as string | undefined;
      const glossaryArray = parsed.glossary as Array<{ term: string; definition: string }> | undefined;
      
      if (executiveSummary || (Array.isArray(glossaryArray) && glossaryArray.length > 0)) {
        if (executiveSummary) {
          parts.push("## Oppsummering\n");
          parts.push(executiveSummary);
        }
        
        if (Array.isArray(glossaryArray) && glossaryArray.length > 0) {
          parts.push("## Begrepsliste\n");
          const glossaryItems = glossaryArray
            .map(item => `**${item.term}**: ${item.definition}`)
            .join("\n\n");
          parts.push(glossaryItems);
        }
        
        content = parts.filter(Boolean).join("\n\n");
      } else if (parsed.formattedContent || parsed.lectureNotes) {
        // Handle Meeting/Business persona JSON format
        // Structure: { formattedContent: string, meetingTitle?: string, generatedAt?: string }
        // Or: { lectureNotes: string }
        const formattedContent = parsed.formattedContent as string | undefined;
        const lectureNotes = parsed.lectureNotes as string | undefined;
        const meetingTitle = parsed.meetingTitle as string | undefined;
        
        if (lectureNotes) {
          content = lectureNotes;
        } else if (formattedContent) {
          if (meetingTitle) {
            parts.push(`## ${meetingTitle}`);
          }
          parts.push(formattedContent);
          content = parts.filter(Boolean).join("\n\n");
        }
      } else {
        // Handle Study Technique / Studieteknikk JSON format from Make.com
        // Common structures:
        // { study_technique: { title, methods: [], tips: [], schedule: {} } }
        // { studieteknikk: { ... } }
        // { learning_strategies: [...], study_methods: [...] }
        const studyTechData = parsed.study_technique || parsed.studieteknikk || parsed.learning_strategies_content;
        
        if (studyTechData && typeof studyTechData === "object" && !Array.isArray(studyTechData)) {
          // Extract title
          const techTitle = studyTechData.title || studyTechData.tittel || studyTechData.topic;
          if (techTitle && typeof techTitle === "string") {
            parts.push(`## ${techTitle}`);
          }
          
          // Extract introduction/overview
          const techIntro = studyTechData.introduction || studyTechData.innledning || studyTechData.overview || studyTechData.beskrivelse;
          if (techIntro && typeof techIntro === "string") {
            parts.push(techIntro);
          }
          
          // Extract learning methods/techniques
          const methods = studyTechData.methods || studyTechData.study_methods || studyTechData.metoder || studyTechData.techniques || studyTechData.learning_strategies;
          if (Array.isArray(methods) && methods.length > 0) {
            parts.push("## Studiemetoder");
            const methodsList = methods.map((method, idx) => {
              if (typeof method === "string") {
                return `${idx + 1}. ${method}`;
              } else if (method && typeof method === "object") {
                const methodTitle = method.title || method.name || method.metode || method.technique;
                const methodDesc = method.description || method.details || method.beskrivelse || method.explanation;
                const methodSteps = method.steps || method.trinn;
                let result = "";
                if (methodTitle) {
                  result = `### ${methodTitle}`;
                  if (methodDesc) {
                    result += `\n${methodDesc}`;
                  }
                  if (Array.isArray(methodSteps) && methodSteps.length > 0) {
                    result += "\n\n**Trinn:**\n" + methodSteps.map((s, i) => `${i + 1}. ${typeof s === "string" ? s : s.step || s.description || ""}`).join("\n");
                  }
                  return result;
                }
                return methodDesc ? `- ${methodDesc}` : null;
              }
              return null;
            }).filter(Boolean);
            parts.push(methodsList.join("\n\n"));
          }
          
          // Extract tips/recommendations
          const tips = studyTechData.tips || studyTechData.recommendations || studyTechData.anbefalinger || studyTechData.advice;
          if (Array.isArray(tips) && tips.length > 0) {
            parts.push("## Tips og anbefalinger");
            const tipsList = tips.map(tip => {
              if (typeof tip === "string") {
                return `- ${tip}`;
              } else if (tip && typeof tip === "object") {
                const tipTitle = tip.title || tip.tip || tip.name;
                const tipDesc = tip.description || tip.details || tip.explanation;
                if (tipTitle && tipDesc) {
                  return `**${tipTitle}:** ${tipDesc}`;
                }
                return tipTitle ? `- ${tipTitle}` : (tipDesc ? `- ${tipDesc}` : null);
              }
              return null;
            }).filter(Boolean);
            parts.push(tipsList.join("\n\n"));
          }
          
          // Extract study schedule/plan
          const schedule = studyTechData.schedule || studyTechData.study_plan || studyTechData.studieplan || studyTechData.plan;
          if (schedule) {
            parts.push("## Studieplan");
            if (typeof schedule === "string") {
              parts.push(schedule);
            } else if (Array.isArray(schedule)) {
              const scheduleList = schedule.map((item, idx) => {
                if (typeof item === "string") {
                  return `${idx + 1}. ${item}`;
                } else if (item && typeof item === "object") {
                  const time = item.time || item.tid || item.day || item.dag || item.when;
                  const activity = item.activity || item.aktivitet || item.task || item.oppgave || item.description;
                  return time && activity ? `- **${time}:** ${activity}` : (activity ? `- ${activity}` : null);
                }
                return null;
              }).filter(Boolean);
              parts.push(scheduleList.join("\n"));
            } else if (typeof schedule === "object") {
              const scheduleItems = Object.entries(schedule).map(([key, value]) => {
                return `- **${key}:** ${typeof value === "string" ? value : JSON.stringify(value)}`;
              });
              parts.push(scheduleItems.join("\n"));
            }
          }
          
          // Extract time management tips
          const timeManagement = studyTechData.time_management || studyTechData.tidsstyring || studyTechData.time_tips;
          if (timeManagement) {
            parts.push("## Tidsstyring");
            if (typeof timeManagement === "string") {
              parts.push(timeManagement);
            } else if (Array.isArray(timeManagement)) {
              const tmList = timeManagement.map(tm => typeof tm === "string" ? `- ${tm}` : (tm?.tip || tm?.description ? `- ${tm.tip || tm.description}` : null)).filter(Boolean);
              parts.push(tmList.join("\n"));
            }
          }
          
          // Extract memory techniques
          const memoryTech = studyTechData.memory_techniques || studyTechData.hukommelsesteknikker || studyTechData.memorization;
          if (memoryTech) {
            parts.push("## Hukommelsesteknikker");
            if (typeof memoryTech === "string") {
              parts.push(memoryTech);
            } else if (Array.isArray(memoryTech)) {
              const memList = memoryTech.map((mem, idx) => {
                if (typeof mem === "string") {
                  return `${idx + 1}. ${mem}`;
                } else if (mem && typeof mem === "object") {
                  const memName = mem.name || mem.technique || mem.teknikk;
                  const memDesc = mem.description || mem.how_to || mem.beskrivelse;
                  return memName && memDesc ? `### ${memName}\n${memDesc}` : (memName ? `- ${memName}` : null);
                }
                return null;
              }).filter(Boolean);
              parts.push(memList.join("\n\n"));
            }
          }
          
          // Extract summary/conclusion
          const techConclusion = studyTechData.conclusion || studyTechData.summary || studyTechData.oppsummering || studyTechData.konklusjon;
          if (techConclusion && typeof techConclusion === "string" && techConclusion !== techIntro) {
            parts.push("## Oppsummering");
            parts.push(techConclusion);
          }
        }
        
        // If we found study technique content, use it
        if (parts.length > 0) {
          content = parts.filter(Boolean).join("\n\n");
        } else {
          // Handle Study Group / Kollokviearbeid JSON format from Make.com
          // Common structures:
          // { study_group: { title, introduction, discussion_topics: [], activities: [], summary } }
          // { colloqium_work: { ... } }
          // { discussion_topics: [...], group_activities: [...] }
          const studyGroupData = parsed.study_group || parsed.colloqium_work || parsed.kollokvier || parsed;
          
          if (studyGroupData && typeof studyGroupData === "object") {
            // Extract title
            const title = studyGroupData.title || studyGroupData.tittel || studyGroupData.topic;
            if (title && typeof title === "string") {
              parts.push(`## ${title}`);
            }
            
            // Extract introduction/summary
            const intro = studyGroupData.introduction || studyGroupData.innledning || studyGroupData.overview || studyGroupData.summary;
            if (intro && typeof intro === "string") {
              parts.push(intro);
            }
            
            // Extract discussion topics
            const topics = studyGroupData.discussion_topics || studyGroupData.diskusjonstemaer || studyGroupData.topics || studyGroupData.questions;
            if (Array.isArray(topics) && topics.length > 0) {
              parts.push("## Diskusjonstemaer");
              const topicsList = topics.map((topic, idx) => {
                if (typeof topic === "string") {
                  return `${idx + 1}. ${topic}`;
                } else if (topic && typeof topic === "object") {
                  const topicTitle = topic.title || topic.question || topic.tema || topic.topic;
                  const topicDesc = topic.description || topic.details || topic.beskrivelse;
                  if (topicTitle && topicDesc) {
                    return `### ${topicTitle}\n${topicDesc}`;
                  }
                  return topicTitle ? `${idx + 1}. ${topicTitle}` : null;
                }
                return null;
              }).filter(Boolean);
              parts.push(topicsList.join("\n\n"));
            }
            
            // Extract group activities
            const activities = studyGroupData.activities || studyGroupData.group_activities || studyGroupData.aktiviteter || studyGroupData.exercises;
            if (Array.isArray(activities) && activities.length > 0) {
              parts.push("## Aktiviteter");
              const actList = activities.map((act, idx) => {
                if (typeof act === "string") {
                  return `- ${act}`;
                } else if (act && typeof act === "object") {
                  const actTitle = act.title || act.name || act.aktivitet;
                  const actDesc = act.description || act.instructions || act.beskrivelse;
                  if (actTitle && actDesc) {
                    return `### ${actTitle}\n${actDesc}`;
                  }
                  return actTitle ? `- ${actTitle}` : null;
                }
                return null;
              }).filter(Boolean);
              parts.push(actList.join("\n\n"));
            }
            
            // Extract study questions
            const studyQuestions = studyGroupData.study_questions || studyGroupData.studiespørsmål || studyGroupData.reflection_questions;
            if (Array.isArray(studyQuestions) && studyQuestions.length > 0) {
              parts.push("## Studiespørsmål");
              const questionsList = studyQuestions.map((q, idx) => {
                if (typeof q === "string") {
                  return `${idx + 1}. ${q}`;
                } else if (q && typeof q === "object") {
                  return q.question || q.spørsmål ? `${idx + 1}. ${q.question || q.spørsmål}` : null;
                }
                return null;
              }).filter(Boolean);
              parts.push(questionsList.join("\n"));
            }
            
            // Extract resources/materials
            const resources = studyGroupData.resources || studyGroupData.materials || studyGroupData.ressurser;
            if (Array.isArray(resources) && resources.length > 0) {
              parts.push("## Ressurser");
              const resList = resources.map(r => typeof r === "string" ? `- ${r}` : (r?.title || r?.name ? `- ${r.title || r.name}` : null)).filter(Boolean);
              parts.push(resList.join("\n"));
            }
            
            // Extract final summary/conclusion
            const conclusion = studyGroupData.conclusion || studyGroupData.konklusjon || studyGroupData.oppsummering || (studyGroupData.summary && !intro ? studyGroupData.summary : null);
            if (conclusion && typeof conclusion === "string" && conclusion !== intro) {
              parts.push("## Oppsummering");
              parts.push(conclusion);
            }
          }
          
          // If we found study group content, use it
          if (parts.length > 0) {
            content = parts.filter(Boolean).join("\n\n");
          } else {
            // Handle structured lecture notes format from Make.com
            // Structure: { lecture_metadata, study_notes_part1, study_notes_part2, study_notes_part3, exam_section }
            
            // Add metadata header (but skip complexity as it's just a tag)
            const metadata = parsed.lecture_metadata as { topic?: string; complexity?: string } | undefined;
            if (metadata?.topic) {
              parts.push(`## ${metadata.topic}`);
            }
            
            // Primary: Extract study_notes_part* keys specifically (these contain the main content)
            const studyNotesPart1 = parsed.study_notes_part1 as string | undefined;
            const studyNotesPart2 = parsed.study_notes_part2 as string | undefined;
            const studyNotesPart3 = parsed.study_notes_part3 as string | undefined;
            const examSection = parsed.exam_section as string | undefined;
            
            // Add study notes parts if they exist
            if (studyNotesPart1) parts.push(studyNotesPart1);
            if (studyNotesPart2) parts.push(studyNotesPart2);
            if (studyNotesPart3) parts.push(studyNotesPart3);
            if (examSection) parts.push(examSection);
            
            // If no study_notes_part* found, try other note-related keys
            if (parts.length === 0 || (parts.length === 1 && metadata?.topic)) {
              const noteKeys = Object.keys(parsed).filter(key => 
                (key.includes('notes') || key.includes('content') || key.includes('section') ||
                key.includes('summary') || key.includes('text') || key.includes('body') ||
                key.includes('lecture') || key.includes('part')) &&
                !key.includes('metadata')
              ).sort();
              
              for (const key of noteKeys) {
                const value = parsed[key];
                if (typeof value === 'string' && value.length > 20) {
                  parts.push(value);
                }
              }
            }
            
            if (parts.length > 0) {
              content = parts.filter(Boolean).join("\n\n");
            } else {
              // Fallback: try common content keys including study group variants
              const contentKeys = [
                "content", "notes", "markdown", "text", "summary", 
                "patient_summary", "journal_note", "inspection_report", 
                "findings", "recommendations", "action_items",
                "study_group_content", "group_work", "colloqium_content",
                "study_technique_content", "learning_strategies"
              ];
              for (const key of contentKeys) {
                if (parsed[key] && typeof parsed[key] === "string") {
                  content = parsed[key];
                  break;
                }
              }
              // Last resort: join all string values that look like content (>50 chars)
              if (content === raw) {
                const values = Object.entries(parsed)
                  .filter(([key, v]) => 
                    typeof v === "string" && 
                    v.length > 50 && 
                    !key.includes('metadata') && 
                    !key.includes('topic') &&
                    !key.includes('complexity')
                  )
                  .map(([, v]) => v);
                if (values.length > 0) {
                  content = values.join("\n\n");
                }
              }
            }
          }
        }
      }
    }
  } catch {
    // Not JSON, use as-is
  }
  
  // Clean up escaped newlines (both single \n and double \\n) and quotes
  content = content.replace(/\\\\n/g, "\n");  // Double escaped: \\n -> newline
  content = content.replace(/\\n/g, "\n");    // Single escaped: \n -> newline
  content = content.replace(/\n{3,}/g, "\n\n"); // Collapse excessive newlines
  content = content.replace(/^[\"']|[\"']$/g, "");
  
  // Ensure markdown headings have proper line breaks before them
  content = content.replace(/([^\n])(#{1,6}\s)/g, "$1\n\n$2");
  content = content.replace(/(\S)(#{1,6}\s+\S)/g, "$1\n\n$2");
  
  // Detect and structure plain text feedback/study technique content
  // Look for patterns like section indicators that should become headings
  content = structurePlainTextContent(content);
  
  // Normalize lines that look like headings but don't have markdown prefix
  // These are typically short lines (under 100 chars) followed by bullet lists or blank lines
  // and don't start with bullet points, numbers, or existing heading markers
  content = normalizeHeadings(content);
  
  return content.trim();
}

/**
 * Convert markdown to plain text for copying (removes markdown syntax but keeps structure).
 */
export function markdownToPlainText(markdown: string): string {
  if (!markdown?.trim()) return "";
  
  let text = markdown;
  
  // Remove heading markers but keep the text
  text = text.replace(/^#{1,6}\s+/gm, "");
  
  // Remove bold/italic markers
  text = text.replace(/\*\*([^*]+)\*\*/g, "$1");
  text = text.replace(/\*([^*]+)\*/g, "$1");
  text = text.replace(/__([^_]+)__/g, "$1");
  text = text.replace(/_([^_]+)_/g, "$1");
  
  // Convert bullet points to clean dashes
  text = text.replace(/^\s*[-*+]\s+/gm, "• ");
  
  // Remove numbered list markers but keep numbers
  text = text.replace(/^\s*(\d+)\.\s+/gm, "$1. ");
  
  // Remove inline code markers
  text = text.replace(/`([^`]+)`/g, "$1");
  
  // Remove link syntax, keep text
  text = text.replace(/\[([^\]]+)\]\([^\)]+\)/g, "$1");
  
  // Clean up excessive newlines
  text = text.replace(/\n{3,}/g, "\n\n");
  
  // Remove any lone # symbols
  text = text.replace(/^\s*#\s*$/gm, "");
  
  // Clean up lines that are just whitespace
  text = text.replace(/^\s+$/gm, "");
  
  return text.trim();
}
