import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/hooks/useAuth";
import { PersonaProvider } from "@/contexts/PersonaContext";
import { DevModeProvider } from "@/contexts/DevModeContext";
import { ScrollToTop } from "@/components/ScrollToTop";
import { LanguageSplash } from "@/components/LanguageSplash";
import { AnimatedRoutes } from "@/components/AnimatedRoutes";
import { DevToolbar } from "@/components/debug/DevToolbar";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <DevModeProvider>
            <AuthProvider>
              <PersonaProvider>
                <LanguageSplash />
                <ScrollToTop />
                <AnimatedRoutes />
                <DevToolbar />
              </PersonaProvider>
            </AuthProvider>
          </DevModeProvider>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
