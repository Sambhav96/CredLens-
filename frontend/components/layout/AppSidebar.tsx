import React from 'react';
import Link from 'next/link';
import { 
  LayoutDashboard, Activity, FileText, BarChart3, 
  Wallet, Lightbulb, Bell, Settings, LogOut, 
  Eye, Users, Building, FileKey, CheckSquare, 
  ShieldCheck, HelpCircle, MessageSquare
} from 'lucide-react';
import { cn } from '@/lib/utils';
import GlassCard from '../ui/GlassCard';

export interface AppSidebarProps {
  role: 'applicant' | 'officer' | 'admin';
  activeRoute: string;
}

type NavItem = {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: number;
};

export const AppSidebar: React.FC<AppSidebarProps> = ({ role, activeRoute }) => {
  const applicantNav: NavItem[] = [
    { label: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Credit Score', href: '/dashboard/score', icon: Activity },
    { label: 'Score Simulator', href: '/dashboard/simulator', icon: BarChart3 },
    { label: 'Reports', href: '/dashboard/reports', icon: FileText },
    { label: 'Monitoring', href: '/dashboard/monitoring', icon: BarChart3 },
    { label: 'Loans', href: '/dashboard/loans', icon: Wallet },
    { label: 'Recommendations', href: '/dashboard/recommendations', icon: Lightbulb },
    { label: 'Documents', href: '/dashboard/documents', icon: FileKey },
    { label: 'Chat Assistant', href: '/dashboard/chat', icon: MessageSquare },
    { label: 'Alerts', href: '/dashboard/alerts', icon: Bell },
    { label: 'Settings', href: '/dashboard/settings', icon: Settings },
  ];

  const officerNav: NavItem[] = [
    { label: 'Dashboard', href: '/officer', icon: LayoutDashboard },
    { label: 'Applicant Queue', href: '/officer/queue', icon: Users },
    { label: 'Compare Applicants', href: '/officer/compare', icon: ShieldCheck },
    { label: 'Applications', href: '/officer/applications', icon: FileText },
    { label: 'Credit Reports', href: '/officer/reports', icon: BarChart3 },
    { label: 'Alerts', href: '/officer/alerts', icon: Bell, badge: 3 },
    { label: 'Tasks', href: '/officer/tasks', icon: CheckSquare },
    { label: 'Documents', href: '/officer/documents', icon: FileKey },
    { label: 'Analytics', href: '/officer/analytics', icon: Activity },
    { label: 'Settings', href: '/officer/settings', icon: Settings },
  ];

  const adminNav: NavItem[] = [
    { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'Organizations', href: '/admin/orgs', icon: Building },
    { label: 'Officers', href: '/admin/officers', icon: ShieldCheck },
    { label: 'Analytics', href: '/admin/analytics', icon: Activity },
    { label: 'Model Performance', href: '/admin/models', icon: BarChart3 },
    { label: 'Reports', href: '/admin/reports', icon: FileText },
    { label: 'Settings', href: '/admin/settings', icon: Settings },
  ];

  const navItems = role === 'applicant' ? applicantNav : role === 'officer' ? officerNav : adminNav;

  return (
    <aside className="fixed left-0 top-0 bottom-0 w-[240px] bg-cs-surface border-r border-cs-border flex flex-col z-50">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-cs-border">
        <div className="flex items-center gap-2">
          <Eye className="text-cs-cyan" size={24} />
          <span className="text-white font-bold text-lg font-space-grotesk tracking-tight">
            CreditSight<span className="text-cs-cyan">+</span>
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 flex flex-col gap-1">
        {navItems.map((item) => {
          const isActive = activeRoute === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-150 text-sm font-medium",
                isActive 
                  ? "bg-cs-cyan/10 border-l-2 border-cs-cyan text-cs-cyan" 
                  : "text-cs-text-secondary hover:bg-cs-surface-mid hover:text-white"
              )}
            >
              <div className="flex items-center gap-3">
                <Icon size={18} className={isActive ? "text-cs-cyan" : "text-cs-text-muted"} />
                {item.label}
              </div>
              {item.badge && (
                <span className="bg-cs-cyan text-cs-bg text-[10px] font-bold px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Sections */}
      <div className="p-4 flex flex-col gap-3">
        {role === 'applicant' && (
          <>
            <GlassCard padding="sm" className="bg-cs-green/5 border-cs-green/20">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-cs-green animate-pulse" />
                <span className="text-xs font-medium text-cs-green-light">Credit Monitoring • Active</span>
              </div>
            </GlassCard>
            <GlassCard padding="sm" className="bg-cs-surface-mid border-cs-border">
              <div className="flex items-center gap-2 text-cs-text-secondary">
                <HelpCircle size={16} />
                <span className="text-xs font-medium">Need help?</span>
              </div>
            </GlassCard>
          </>
        )}

        {role === 'officer' && (
          <GlassCard padding="sm" className="bg-cs-surface-mid border-cs-border">
            <h4 className="text-xs font-bold text-white mb-2 uppercase tracking-wider">Today's Summary</h4>
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-cs-text-secondary">Reviewed</span>
                <span className="text-cs-green-light font-medium">12</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-cs-text-secondary">Pending</span>
                <span className="text-cs-amber font-medium">5</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-cs-text-secondary">Flagged</span>
                <span className="text-cs-red font-medium">2</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-cs-text-secondary">Avg. Time</span>
                <span className="text-white font-medium">14m</span>
              </div>
            </div>
          </GlassCard>
        )}

        <button className="flex items-center gap-3 px-3 py-2.5 mt-2 rounded-lg text-sm font-medium text-cs-text-secondary hover:bg-cs-surface-mid hover:text-white transition-all w-full">
          <LogOut size={18} className="text-cs-text-muted" />
          Sign Out
        </button>
      </div>
    </aside>
  );
};

export default AppSidebar;
