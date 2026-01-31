export const DashboardMeshBackground = () => {
  return (
    <div 
      className="fixed inset-0 pointer-events-none print:hidden transition-colors duration-500 bg-background"
      style={{ 
        zIndex: 0,
      }}
    />
  );
};
