import React, { createContext, useContext, useState, ReactNode } from "react";

interface DashboardSidebarContextType {
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

const DashboardSidebarContext = createContext<DashboardSidebarContextType | undefined>(undefined);

export const SidebarProvider = ({ children }: { children: ReactNode }) => {
  // Always start collapsed by default
  const [collapsed, setCollapsed] = useState(true);

  return (
    <DashboardSidebarContext.Provider value={{ collapsed, setCollapsed }}>
      {children}
    </DashboardSidebarContext.Provider>
  );
};

export const useSidebar = () => {
  const context = useContext(DashboardSidebarContext);
  if (context === undefined) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
};
