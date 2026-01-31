import { useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Globe, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LanguageSelectorProps {
  variant?: 'navbar' | 'footer' | 'minimal' | 'muted';
  className?: string;
}

export const LanguageSelector = ({ variant = 'navbar', className }: LanguageSelectorProps) => {
  const { currentLanguage, changeLanguage, languages } = useLanguage();
  const [open, setOpen] = useState(false);

  const handleSelect = async (code: string) => {
    await changeLanguage(code as any);
    setOpen(false);
  };

  if (variant === 'minimal') {
    return (
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button 
            variant="ghost" 
            size="sm" 
            className={cn("gap-2 text-sm", className)}
          >
            <span className="text-lg">{currentLanguage.flag}</span>
            <span>{currentLanguage.code.toUpperCase()}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-[140px]">
          {languages.map((lang) => (
            <DropdownMenuItem
              key={lang.code}
              onClick={() => handleSelect(lang.code)}
              className="flex items-center gap-3 cursor-pointer"
            >
              <span className="text-lg">{lang.flag}</span>
              <span className="flex-1">{lang.nativeName}</span>
              {currentLanguage.code === lang.code && (
                <Check className="h-4 w-4 text-primary" />
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  if (variant === 'muted') {
    return (
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger asChild>
          <Button 
            variant="outline" 
            size="sm" 
            className={cn(
              "gap-1.5 text-sm font-medium bg-muted/50 border-border/50 hover:bg-muted transition-colors px-2.5",
              className
            )}
            style={{ color: '#4a4e69' }}
          >
            <span className="text-base">{currentLanguage.flag}</span>
            <span>{currentLanguage.code.toUpperCase()}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-[180px] bg-card/95 backdrop-blur-xl border-border/30">
          {languages.map((lang) => (
            <DropdownMenuItem
              key={lang.code}
              onClick={() => handleSelect(lang.code)}
              className="flex items-center gap-3 cursor-pointer py-2.5"
            >
              <span className="text-xl">{lang.flag}</span>
              <span className="flex-1 font-medium">{lang.nativeName}</span>
              {currentLanguage.code === lang.code && (
                <Check className="h-4 w-4 text-foreground/70" />
              )}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="outline" 
          size="sm" 
          className={cn(
            "gap-2 text-sm font-medium text-foreground/70 hover:text-foreground hover:bg-primary/5 transition-colors border-2 border-gray-400/80 shadow-sm",
            className
          )}
        >
          <Globe className="h-4 w-4" />
          <span className="hidden sm:inline">{currentLanguage.code.toUpperCase()}</span>
          <span className="sm:hidden text-lg">{currentLanguage.flag}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-[180px] bg-card/95 backdrop-blur-xl border-primary/15">
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => handleSelect(lang.code)}
            className="flex items-center gap-3 cursor-pointer py-2.5"
          >
            <span className="text-xl">{lang.flag}</span>
            <span className="flex-1 font-medium">{lang.nativeName}</span>
            {currentLanguage.code === lang.code && (
              <Check className="h-4 w-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
