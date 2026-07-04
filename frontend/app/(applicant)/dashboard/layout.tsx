import React from 'react';
import AppSidebar from '@/components/layout/AppSidebar';
import TopBar from '@/components/layout/TopBar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-cs-bg flex font-inter overflow-hidden">
      <AppSidebar role="applicant" activeRoute="/dashboard" />
      <div className="flex-1 ml-[240px] flex flex-col min-h-screen relative overflow-hidden">
        <TopBar 
          title="Welcome back, Alex 👋"
          userName="Alex Smith" 
          userInitials="AS" 
          notificationCount={1} 
          role="applicant" 
        />
        {/* Main Dashboard Background Glows */}
        <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-cs-cyan/5 blur-[160px] rounded-full pointer-events-none -z-10" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-cs-violet/5 blur-[160px] rounded-full pointer-events-none -z-10" />
        
        <main className="flex-1 pt-24 pb-12 px-6 lg:px-10 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
