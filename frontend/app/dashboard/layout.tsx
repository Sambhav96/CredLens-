import React from 'react';
import AppSidebar from '@/components/layout/AppSidebar';
import TopBar from '@/components/layout/TopBar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-cs-bg flex font-inter overflow-hidden">
      <AppSidebar role="admin" activeRoute="/dashboard" />
      <div className="flex-1 ml-[240px] flex flex-col min-h-screen relative">
        <TopBar 
          title="Portfolio Overview" 
          userName="Aisha Khan" 
          userInitials="AK" 
          notificationCount={3} 
          role="admin" 
        />
        {/* Main Dashboard Background Glows */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cs-cyan/5 blur-[150px] rounded-full pointer-events-none -z-10" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-cs-violet/5 blur-[150px] rounded-full pointer-events-none -z-10" />
        
        <main className="flex-1 pt-24 pb-12 px-10 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
