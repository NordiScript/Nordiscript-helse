import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Bold,
  Italic,
  Underline,
  Type,
  MousePointer2,
  List,
  ListOrdered,
  CheckSquare,
  Highlighter,
  IndentIncrease,
  IndentDecrease,
  Superscript,
  Subscript,
  AlignLeft,
  AlignCenter,
  AlignRight,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { usePersona } from '@/contexts/PersonaContext';
import type { ToolMode, TextStyleOptions, TextAlignment } from '../types';
import { FONT_FAMILIES, FONT_SIZES } from '../types';
import { TEXT_COLORS, HIGHLIGHT_COLORS } from '../editorColors';
import type { ListType } from '../FreeformToolbar';

interface TextToolsProps {
  toolMode: ToolMode;
  onToolModeChange: (mode: ToolMode) => void;
  textStyle: TextStyleOptions;
  onTextStyleChange: (style: Partial<TextStyleOptions>) => void;
  onInsertList?: (type: ListType) => void;
  onHighlight?: (color: string) => void;
  highlightColor?: string;
  onIndent?: () => void;
  onOutdent?: () => void;
  onSuperscript?: () => void;
  onSubscript?: () => void;
  onTextAlign?: (align: TextAlignment) => void;
}

export function TextTools({
  toolMode,
  onToolModeChange,
  textStyle,
  onTextStyleChange,
  onInsertList,
  onHighlight,
  highlightColor,
  onIndent,
  onOutdent,
  onSuperscript,
  onSubscript,
  onTextAlign,
}: TextToolsProps) {
  const { t } = useTranslation();
  const { persona } = usePersona();
  const isStudent = persona === 'student';
  const [activeHighlightColor, setActiveHighlightColor] = React.useState(highlightColor || HIGHLIGHT_COLORS[0]);
  
  // Track screen size: mobile (< 768px) vs tablet (768-1024px) vs desktop (>= 1024px)
  const [screenSize, setScreenSize] = React.useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  
  React.useEffect(() => {
    const checkSize = () => {
      const width = window.innerWidth;
      if (width < 768) {
        setScreenSize('mobile');
      } else if (width < 1024) {
        setScreenSize('tablet');
      } else {
        setScreenSize('desktop');
      }
    };
    checkSize();
    window.addEventListener('resize', checkSize);
    return () => window.removeEventListener('resize', checkSize);
  }, []);
  
  const isCompact = screenSize === 'mobile';

  // Helper for active/inactive button styling (active = glassy no border, darker on hover)
  const getButtonClass = (isActive: boolean) => {
    if (!isStudent) return "";
    return isActive 
      ? "!bg-[hsl(168,42%,36%,0.12)] text-[#1A3D2E] border-0 hover:!bg-[hsl(168,42%,36%,0.2)]" 
      : "bg-white text-[#1A3D2E] shadow-sm hover:!bg-[hsl(168,42%,36%,0.12)]";
  };

  // Row 1: List + indent + alignment (font/size moved to Row2)
  const Row1Content = (
    <>
      {/* List options */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="h-8 gap-1 px-2">
            <List className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="bg-popover border border-border shadow-md z-50">
          <DropdownMenuItem onClick={() => onInsertList?.('bullet')} className="gap-2 cursor-pointer">
            <span className="w-5 text-center">•</span>
            {t('student.freeform.bulletList')}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onInsertList?.('numbered')} className="gap-2 cursor-pointer">
            <ListOrdered className="h-4 w-4" />
            {t('student.freeform.numberedList')}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onInsertList?.('letter')} className="gap-2 cursor-pointer">
            <span className="w-5 text-center text-sm font-medium">A.</span>
            {t('student.freeform.letterList')}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => onInsertList?.('checkbox')} className="gap-2 cursor-pointer">
            <CheckSquare className="h-4 w-4" />
            {t('student.freeform.checkboxList')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Indent/Outdent buttons */}
      <Button
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0"
        onClick={onOutdent}
        title={t('student.freeform.outdent')}
      >
        <IndentDecrease className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0"
        onClick={onIndent}
        title={t('student.freeform.indent')}
      >
        <IndentIncrease className="h-4 w-4" />
      </Button>

      <div className="w-px h-6 bg-border mx-1" />

      {/* Text alignment */}
      <Button
        variant={textStyle.textAlign === 'left' && !isStudent ? 'default' : 'ghost'}
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(textStyle.textAlign === 'left'))}
        onClick={() => onTextAlign?.('left')}
        title={t('student.freeform.alignLeft')}
      >
        <AlignLeft className="h-4 w-4" />
      </Button>
      <Button
        variant={textStyle.textAlign === 'center' && !isStudent ? 'default' : 'ghost'}
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(textStyle.textAlign === 'center'))}
        onClick={() => onTextAlign?.('center')}
        title={t('student.freeform.alignCenter')}
      >
        <AlignCenter className="h-4 w-4" />
      </Button>
      <Button
        variant={textStyle.textAlign === 'right' && !isStudent ? 'default' : 'ghost'}
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(textStyle.textAlign === 'right'))}
        onClick={() => onTextAlign?.('right')}
        title={t('student.freeform.alignRight')}
      >
        <AlignRight className="h-4 w-4" />
      </Button>
    </>
  );

  // Row 2: Mode buttons + font + size (all on same line)
  const Row2Content = (
    <>
      {/* Tool mode buttons */}
      <Button
        variant={toolMode === 'select' && !isStudent ? 'default' : 'ghost'}
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(toolMode === 'select'))}
        onClick={() => onToolModeChange('select')}
      >
        <MousePointer2 className="h-4 w-4" />
      </Button>
      <Button
        variant={toolMode === 'text' && !isStudent ? 'default' : 'ghost'}
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(toolMode === 'text'))}
        onClick={() => onToolModeChange('text')}
      >
        <Type className="h-4 w-4" />
      </Button>

      <div className="w-px h-6 bg-border mx-1" />

      {/* Font family */}
      <Select
        value={textStyle.fontFamily}
        onValueChange={(v) => onTextStyleChange({ fontFamily: v })}
      >
        <SelectTrigger className={cn("h-8 text-xs", isCompact ? "w-24" : "w-32")}>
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

      {/* Font size */}
      <Select
        value={String(textStyle.fontSize)}
        onValueChange={(v) => onTextStyleChange({ fontSize: Number(v) })}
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

  // Row 3: B/I/U + super/sub + color/highlight
  const Row3Content = (
    <>
      {/* Bold, Italic, Underline */}
      <Button
        variant={textStyle.isBold && !isStudent ? 'default' : 'ghost'}
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(textStyle.isBold))}
        onClick={() => onTextStyleChange({ isBold: !textStyle.isBold })}
      >
        <Bold className="h-4 w-4" />
      </Button>
      <Button
        variant={textStyle.isItalic && !isStudent ? 'default' : 'ghost'}
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(textStyle.isItalic))}
        onClick={() => onTextStyleChange({ isItalic: !textStyle.isItalic })}
      >
        <Italic className="h-4 w-4" />
      </Button>
      <Button
        variant={textStyle.isUnderline && !isStudent ? 'default' : 'ghost'}
        size="sm"
        className={cn("h-8 w-8 p-0", getButtonClass(textStyle.isUnderline))}
        onClick={() => onTextStyleChange({ isUnderline: !textStyle.isUnderline })}
      >
        <Underline className="h-4 w-4" />
      </Button>

      {/* Superscript and Subscript */}
      <Button
        variant="ghost"
        size="sm"
        className={cn("h-8 w-8 p-0", isStudent && "bg-white text-[#1A3D2E] shadow-sm")}
        onClick={onSuperscript}
        title={t('student.freeform.superscript')}
      >
        <Superscript className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className={cn("h-8 w-8 p-0", isStudent && "bg-white text-[#1A3D2E] shadow-sm")}
        onClick={onSubscript}
        title={t('student.freeform.subscript')}
      >
        <Subscript className="h-4 w-4" />
      </Button>

      <div className="w-px h-6 bg-border mx-1" />

      {/* Text color */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title={t('student.freeform.textColor')}>
            <div className="relative">
              <Type className="h-4 w-4" />
              <div
                className="absolute -bottom-0.5 left-0.5 right-0.5 h-1 rounded-full"
                style={{ backgroundColor: textStyle.color }}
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
                  textStyle.color === color ? "border-primary ring-2 ring-primary/30" : "border-transparent"
                )}
                style={{ backgroundColor: color }}
                onClick={() => onTextStyleChange({ color })}
              />
            ))}
          </div>
        </PopoverContent>
      </Popover>

      {/* Highlight/Marker */}
      <Popover>
        <PopoverTrigger asChild>
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 w-8 p-0" 
            title={t('student.freeform.highlight')}
            onClick={() => onHighlight?.(activeHighlightColor)}
          >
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
                  onHighlight?.(color);
                }}
              />
            ))}
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            className="w-full mt-2 text-xs"
            onClick={() => onHighlight?.('transparent')}
          >
            {t('student.freeform.removeHighlight')}
          </Button>
        </PopoverContent>
      </Popover>
    </>
  );

  // Mobile: Three rows layout
  if (screenSize === 'mobile') {
    return (
      <div className="flex flex-col gap-2 w-full">
        <div className="flex items-center gap-1.5">
          {Row2Content}
        </div>
        <div className="flex items-center gap-1.5">
          {Row3Content}
        </div>
        <div className="flex items-center gap-1.5">
          {Row1Content}
        </div>
      </div>
    );
  }

  // Tablet: Two rows - Row2 + Row3 on first row, Row1 on second
  if (screenSize === 'tablet') {
    return (
      <div className="flex flex-col gap-2 w-full">
        <div className="flex items-center gap-1.5 flex-wrap">
          {Row2Content}
          <div className="w-px h-6 bg-border mx-1" />
          {Row3Content}
        </div>
        <div className="flex items-center gap-1.5">
          {Row1Content}
        </div>
      </div>
    );
  }

  // Desktop: Single row
  return (
    <div className="flex items-center gap-1.5">
      {Row1Content}
      <div className="w-px h-6 bg-border mx-1" />
      {Row2Content}
      <div className="w-px h-6 bg-border mx-1" />
      {Row3Content}
    </div>
  );
}
