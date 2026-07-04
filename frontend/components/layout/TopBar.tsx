import React, { ReactNode } from 'react';
import { Bell, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface TopBarProps {
  title?: string;
  userName: string;
  userInitials: string;
  notificationCount?: number;
  role: 'applicant' | 'officer' | 'admin';
  rightContent?: ReactNode;
}

export const TopBar: React.FC<TopBarProps> = ({
  title,
  userName,
  userInitials,
  notificationCount = 0,
  role,
  rightContent
}) => {
  return (
    <header className="fixed top-0 right-0 left-[240px] h-16 bg-cs-surface/80 backdrop-blur-md border-b border-cs-border z-40 flex items-center justify-between px-8">
      {/* Left side */}
      <div className="flex items-center gap-4">
        {title ? (
          <h1 className="text-xl font-semibold text-white font-space-grotesk tracking-tight">
            {title}
          </h1>
        ) : (
          <h1 className="text-xl font-semibold text-white font-space-grotesk tracking-tight">
            Welcome back, {userName?.split(' ')[0] || 'User'}
          </h1>
        )}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-6">
        {rightContent}
        
        <div className="relative cursor-pointer hover:text-white text-cs-text-secondary transition-colors">
          <Bell size={20} />
          {notificationCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-cs-cyan text-cs-bg text-[10px] font-bold flex items-center justify-center border border-cs-surface">
              {notificationCount > 9 ? '9+' : notificationCount}
            </span>
          )}
        </div>

        <div className="h-6 w-px bg-cs-border" />

        <div className="flex items-center gap-3 cursor-pointer group">
          <div className="w-9 h-9 rounded-full gradient-bg flex items-center justify-center text-white font-bold text-sm shadow-glow-cyan border border-cs-border-glow">
            {userInitials}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-white group-hover:text-cs-cyan transition-colors">
              {userName}
            </span>
            <span className="text-xs text-cs-text-muted capitalize">
              {role}
            </span>
          </div>
          <ChevronDown size={16} className="text-cs-text-muted group-hover:text-white transition-colors" />
        </div>
      </div>
    </header>
  );
};

export default TopBar;
