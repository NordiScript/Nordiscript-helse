import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Highlighter,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Heading1,
  Heading2,
  Heading3,
  Quote,
  Code,
  Undo,
  Redo,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { usePersona } from '@/contexts/PersonaContext';
import { TEXT_COLORS, HIGHLIGHT_COLORS } from '../freeform/editorColors';
import { FONT_FAMILIES, FONT_SIZES } from '../freeform/types';
import type { Editor } from '@tiptap/react';

interface TeamNoteToolbarProps {
  editor: Editor | null;
}

export function TeamNoteToolbar({ editor }: TeamNoteToolbarProps) {
  const { t } = useTranslation();
  const { persona } = usePersona();
  const isStudent = persona === 'student';
  const [activeHighlightColor, setActiveHighlightColor] = React.useState(HIGHLIGHT_COLORS[0]);
  const [activeTextColor, setActiveTextColor] = React.useState(TEXT_COLORS[0]);
  
  // Mobile state
  const [isMobile, setIsMobile] = React.useState(false);
  const [toolsExpanded, setToolsExpanded] = React.useState(false);
  
  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (!editor) {
    return null;
  }

  // Helper for active/inactive button styling
  const getButtonClass = (isActive: boolean) => {
    if (!isStudent) return "";
    return isActive 
      ? "!bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] border-0 hover:!bg-[hsl(168,42%,36%,0.2)]" 
      : "bg-white text-[#1A3D2E] shadow-sm hover:!bg-[hsl(168,42%,36%,0.12)]";
  };

  // Row 1: Font family and size
  const FontControls = (
    <>
      <Select
        value={editor.getAttributes('textStyle').fontFamily || 'Arial'}
        onValueChange={(value) => (editor.chain().focus().setFontFamily(value) as any).run()}
      >
        <SelectTrigger className="h-8 w-28 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="bg-popover border border-border shadow-md z-50">
          {FONT_FAMILIES.map((font) => (
            <SelectItem key={font} value={font} style={{ fontFamily: font }}>
              {font === 'OpenDyslexic' ? '🧠 OpenDyslexic' : font}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select
        value={editor.getAttributes('textStyle').fontSize?.replace('px', '') || '16'}
        onValueChange={(value) => (editor.chain().focus().setMark('textStyle', { fontSize: `${value}px` }) as any).run()}
      >
        <SelectTrigger className="w-14 h-8 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="bg-popover border border-border shadow-md z-50">
          {FONT_SIZES.map((size) => (
            <SelectItem key={size} value={String(size)}>
              {size}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  );

  // Row 2: Text formatting (Bold, Italic, Underline, Strikethrough)
  const FormatControls = (
    <>
      <Button
        variant="ghost"
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(editor.isActive('bold')))}
        onClick={() => editor.chain().focus().toggleBold().run()}
        title={t('student.freeform.bold')}
      >
        <Bold className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(editor.isActive('italic')))}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        title={t('student.freeform.italic')}
      >
        <Italic className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(editor.isActive('underline')))}
        onClick={() => (editor.chain().focus().toggleUnderline() as any).run()}
        title={t('student.freeform.underline')}
      >
        <Underline className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(editor.isActive('strike')))}
        onClick={() => editor.chain().focus().toggleStrike().run()}
        title={t('student.freeform.strikethrough')}
      >
        <Strikethrough className="h-4 w-4" />
      </Button>
    </>
  );

  // Colors
  const ColorControls = (
    <>
      {/* Text color */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title={t('student.freeform.textColor')}>
            <div className="relative">
              <span className="text-sm font-bold">A</span>
              <div
                className="absolute -bottom-0.5 left-0.5 right-0.5 h-1 rounded-full"
                style={{ backgroundColor: activeTextColor }}
              />
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-3 bg-popover border border-border shadow-md z-50">
          <div className="text-xs text-muted-foreground mb-2">{t('student.freeform.textColor')}</div>
          <div className="grid grid-cols-6 gap-1.5">
            {TEXT_COLORS.map((color) => (
              <button
                key={color}
                className={cn(
                  "w-6 h-6 rounded-md border-2 transition-transform hover:scale-110",
                  activeTextColor === color ? "border-primary ring-2 ring-primary/30" : "border-transparent"
                )}
                style={{ backgroundColor: color }}
                onClick={() => {
                  setActiveTextColor(color);
                  (editor.chain().focus().setColor(color) as any).run();
                }}
              />
            ))}
          </div>
        </PopoverContent>
      </Popover>

      {/* Highlight */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title={t('student.freeform.highlight')}>
            <div className="relative">
              <Highlighter className="h-4 w-4" />
              <div
                className="absolute -bottom-0.5 left-0.5 right-0.5 h-1.5 rounded-full"
                style={{ backgroundColor: activeHighlightColor }}
              />
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-3 bg-popover border border-border shadow-md z-50">
          <div className="text-xs text-muted-foreground mb-2">{t('student.freeform.highlightColor')}</div>
          <div className="grid grid-cols-6 gap-1.5">
            {HIGHLIGHT_COLORS.map((color) => (
              <button
                key={color}
                className={cn(
                  "w-6 h-6 rounded-md border-2 transition-transform hover:scale-110",
                  activeHighlightColor === color ? "border-primary ring-2 ring-primary/30" : "border-muted/50"
                )}
                style={{ backgroundColor: color }}
                onClick={() => {
                  setActiveHighlightColor(color);
                  (editor.chain().focus().toggleHighlight({ color }) as any).run();
                }}
              />
            ))}
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            className="w-full mt-2 text-xs"
            onClick={() => (editor.chain().focus().unsetHighlight() as any).run()}
          >
            {t('student.freeform.removeHighlight')}
          </Button>
        </PopoverContent>
      </Popover>
    </>
  );

  // Headings
  const HeadingControls = (
    <>
      <Button
        variant="ghost"
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(editor.isActive('heading', { level: 1 })))}
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        title={t('student.freeform.heading1')}
      >
        <Heading1 className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(editor.isActive('heading', { level: 2 })))}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        title={t('student.freeform.heading2')}
      >
        <Heading2 className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(editor.isActive('heading', { level: 3 })))}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        title={t('student.freeform.heading3')}
      >
        <Heading3 className="h-4 w-4" />
      </Button>
    </>
  );

  // Lists
  const ListControls = (
    <>
      <Button
        variant="ghost"
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(editor.isActive('bulletList')))}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        title={t('student.freeform.bulletList')}
      >
        <List className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(editor.isActive('orderedList')))}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        title={t('student.freeform.numberedList')}
      >
        <ListOrdered className="h-4 w-4" />
      </Button>
    </>
  );

  // Alignment
  const AlignmentControls = (
    <>
      <Button
        variant="ghost"
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(editor.isActive({ textAlign: 'left' })))}
        onClick={() => (editor.chain().focus().setTextAlign('left') as any).run()}
        title={t('student.freeform.alignLeft')}
      >
        <AlignLeft className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(editor.isActive({ textAlign: 'center' })))}
        onClick={() => (editor.chain().focus().setTextAlign('center') as any).run()}
        title={t('student.freeform.alignCenter')}
      >
        <AlignCenter className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(editor.isActive({ textAlign: 'right' })))}
        onClick={() => (editor.chain().focus().setTextAlign('right') as any).run()}
        title={t('student.freeform.alignRight')}
      >
        <AlignRight className="h-4 w-4" />
      </Button>
    </>
  );

  // Block controls (blockquote, code)
  const BlockControls = (
    <>
      <Button
        variant="ghost"
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(editor.isActive('blockquote')))}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        title={t('student.freeform.blockquote')}
      >
        <Quote className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(editor.isActive('codeBlock')))}
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        title={t('student.freeform.codeBlock')}
      >
        <Code className="h-4 w-4" />
      </Button>
    </>
  );

  // Undo/Redo
  const HistoryControls = (
    <>
      <Button
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0"
        onClick={() => editor.chain().focus().undo().run()}
        disabled={!editor.can().undo()}
        title={t('common.undo')}
      >
        <Undo className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0"
        onClick={() => editor.chain().focus().redo().run()}
        disabled={!editor.can().redo()}
        title={t('common.redo')}
      >
        <Redo className="h-4 w-4" />
      </Button>
    </>
  );

  const ToolsContent = (
    <div className="flex items-center gap-1.5 flex-wrap">
      {FontControls}
      <div className="w-px h-6 bg-border mx-1" />
      {FormatControls}
      <div className="w-px h-6 bg-border mx-1" />
      {ColorControls}
      <div className="w-px h-6 bg-border mx-1" />
      {HeadingControls}
      <div className="w-px h-6 bg-border mx-1" />
      {ListControls}
      <div className="w-px h-6 bg-border mx-1" />
      {AlignmentControls}
      <div className="w-px h-6 bg-border mx-1" />
      {BlockControls}
      <div className="w-px h-6 bg-border mx-1" />
      {HistoryControls}
    </div>
  );

  return (
    <div className="flex flex-col gap-2 p-2 bg-card border-b border-border">
      <div className="flex items-center gap-2">
        {isMobile ? (
          <>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2"
              onClick={() => setToolsExpanded(!toolsExpanded)}
            >
              {toolsExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
              <span className="ml-1 text-xs">{t('student.freeform.tools')}</span>
            </Button>
            {!toolsExpanded && (
              <div className="flex items-center gap-1">
                {FormatControls}
              </div>
            )}
          </>
        ) : (
          ToolsContent
        )}
      </div>
      {isMobile && toolsExpanded && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {FontControls}
            <div className="w-px h-6 bg-border mx-1" />
            {FormatControls}
            <div className="w-px h-6 bg-border mx-1" />
            {ColorControls}
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {HeadingControls}
            <div className="w-px h-6 bg-border mx-1" />
            {ListControls}
            <div className="w-px h-6 bg-border mx-1" />
            {AlignmentControls}
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {BlockControls}
            <div className="w-px h-6 bg-border mx-1" />
            {HistoryControls}
          </div>
        </div>
      )}
    </div>
  );
}
