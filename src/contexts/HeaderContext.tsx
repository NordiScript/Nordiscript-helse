import { createContext, useContext, useState, ReactNode } from "react";

interface HeaderContextType {
  leftContent: ReactNode | null;
  setLeftContent: (content: ReactNode | null) => void;
  rightContent: ReactNode | null;
  setRightContent: (content: ReactNode | null) => void;
}

const HeaderContext = createContext<HeaderContextType>({
  leftContent: null,
  setLeftContent: () => {},
  rightContent: null,
  setRightContent: () => {},
});

export function HeaderProvider({ children }: { children: ReactNode }) {
  const [leftContent, setLeftContent] = useState<ReactNode | null>(null);
  const [rightContent, setRightContent] = useState<ReactNode | null>(null);

  return (
    <HeaderContext.Provider value={{ leftContent, setLeftContent, rightContent, setRightContent }}>
      {children}
    </HeaderContext.Provider>
  );
}

export const useHeader = () => useContext(HeaderContext);
