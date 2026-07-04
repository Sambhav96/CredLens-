'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, FileText, AlertTriangle, UserCheck, 
  Settings, CheckCheck, SlidersHorizontal, X,
  ArrowRight, Activity, Mail, Bell
} from 'lucide-react';
import Link from 'next/link';

// Mock Data
const initialNotifications = [
  {
    id: 1,
    read: false,
    type: 'score',
    icon: TrendingUp,
    iconColor: 'text-cs-green',
    iconBg: 'bg-cs-green/10',
    title: 'Score Updated 🎉',
    body: 'Your credit score increased by +28 points to 742! View your updated score report.',
    time: '2 hours ago',
    actionText: 'View Score →',
    actionLink: '/dashboard/score'
  },
  {
    id: 2,
    read: false,
    type: 'document',
    icon: FileText,
    iconColor: 'text-cs-cyan',
    iconBg: 'bg-cs-cyan/10',
    title: 'Document Processed',
    body: 'Your UPI statement has been successfully processed. 6 months of transaction data extracted.',
    time: '3 hours ago'
  },
  {
    id: 3,
    read: false,
    type: 'score',
    icon: TrendingUp,
    iconColor: 'text-cs-green',
    iconBg: 'bg-cs-green/10',
    title: 'New Improvement Tip',
    body: 'Based on your latest data, we\'ve generated a new personalized improvement plan.',
    time: '5 hours ago',
    actionText: 'View Tips →',
    actionLink: '/dashboard/score'
  },
  {
    id: 4,
    read: true,
    type: 'officer',
    icon: UserCheck,
    iconColor: 'text-cs-violet-light',
    iconBg: 'bg-cs-violet/10 border border-cs-violet/20',
    title: 'Loan Officer Reviewed',
    body: 'A loan officer at FinStar NBFC has reviewed your application.',
    time: 'Yesterday',
    actionText: 'View Application →',
    actionLink: '/dashboard'
  },
  {
    id: 5,
    read: true,
    type: 'score',
    icon: TrendingUp,
    iconColor: 'text-cs-green',
    iconBg: 'bg-cs-green/10',
    title: 'Score Recalculated',
    body: 'Your score was recalculated after new documents were added. Previous: 714, Current: 742',
    time: '2 days ago'
  },
  {
    id: 6,
    read: true,
    type: 'warning',
    icon: AlertTriangle,
    iconColor: 'text-cs-amber',
    iconBg: 'bg-cs-amber/10',
    title: 'Document Upload Failed',
    body: 'Your utility bill PDF could not be parsed. Please re-upload in a clearer format.',
    time: '3 days ago',
    actionText: 'Retry Upload →',
    actionLink: '/dashboard/documents',
    actionColor: 'text-cs-red border border-cs-red/30 hover:bg-cs-red/10'
  },
  {
    id: 9,
    read: true,
    type: 'document',
    icon: FileText,
    iconColor: 'text-cs-cyan',
    iconBg: 'bg-cs-cyan/10',
    title: 'Missing Gig Earnings',
    body: 'You uploaded a Swiggy export but we noticed Ola earnings previously. Upload Ola data to improve score.',
    time: 'Jan 18, 2025',
    actionText: 'Upload Document →',
    actionLink: '/dashboard/documents'
  },
  {
    id: 7,
    read: true,
    type: 'system',
    icon: Settings,
    iconColor: 'text-cs-text-muted',
    iconBg: 'bg-[#151B2B] border border-cs-border',
    title: 'Welcome to CreditSight+',
    body: 'Account created. Upload your first document to generate your credit score.',
    time: 'Jan 15, 2025'
  },
  {
    id: 8,
    read: true,
    type: 'system',
    icon: Settings,
    iconColor: 'text-cs-text-muted',
    iconBg: 'bg-[#151B2B] border border-cs-border',
    title: 'Security Notice',
    body: 'New login from Chrome on Windows. Not you? Contact support immediately.',
    time: 'Jan 10, 2025'
  }
];

const ToggleSwitch = ({ checked, onChange }: { checked: boolean, onChange: (c: boolean) => void }) => (
  <button 
    onClick={() => onChange(!checked)}
    className={`w-12 h-6 rounded-full transition-colors relative flex items-center px-1 border shrink-0 outline-none ${checked ? 'bg-cs-cyan border-cs-cyan shadow-[0_0_15px_rgba(6,182,212,0.3)]' : 'bg-[#0B0F19] border-cs-border'}`}
  >
    <motion.div 
      layout
      className={`w-4 h-4 rounded-full shadow-md bg-white`}
      animate={{ x: checked ? 24 : 0 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
    />
  </button>
);

export default function AlertsPage() {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [activeTab, setActiveTab] = useState('All');

  // Preferences State
  const [prefs, setPrefs] = useState({
    score: true,
    document: true,
    officer: true,
    weekly: false
  });

  const getCount = (tab: string) => {
    if (tab === 'All') return notifications.length;
    if (tab === 'Unread') return notifications.filter(n => !n.read).length;
    if (tab === 'Score Updates') return notifications.filter(n => n.type === 'score').length;
    if (tab === 'Documents') return notifications.filter(n => n.type === 'document' || n.type === 'warning').length;
    if (tab === 'System') return notifications.filter(n => n.type === 'system' || n.type === 'officer').length;
    return 0;
  };

  const filteredNotifications = notifications.filter(n => {
    if (activeTab === 'All') return true;
    if (activeTab === 'Unread') return !n.read;
    if (activeTab === 'Score Updates') return n.type === 'score';
    if (activeTab === 'Documents') return n.type === 'document' || n.type === 'warning';
    if (activeTab === 'System') return n.type === 'system' || n.type === 'officer';
    return true;
  });

  const handleMarkAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const handleDismiss = (id: number) => {
    setNotifications(notifications.filter(n => n.id !== id));
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15, scale: 0.98 },
    show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: "easeOut" } },
    exit: { opacity: 0, x: -20, transition: { duration: 0.2 } }
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-[1000px] mx-auto font-inter pb-12">
      
      {/* PAGE HEADER */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-2 relative z-10">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-cs-cyan/10 flex items-center justify-center border border-cs-cyan/20 shadow-[0_0_20px_rgba(6,182,212,0.1)]">
            <Bell size={26} className="text-cs-cyan" />
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl md:text-4xl font-bold text-white font-space-grotesk tracking-tight">Alerts & Notifications</h1>
              {getCount('Unread') > 0 && (
                <div className="bg-cs-cyan text-[#080C14] font-black text-xs px-2.5 py-1 rounded-full shadow-glow-cyan">
                  {getCount('Unread')} unread
                </div>
              )}
            </div>
            <p className="text-sm font-medium text-cs-text-secondary">Stay updated on your credit profile activity</p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button 
            onClick={handleMarkAllRead}
            disabled={getCount('Unread') === 0}
            className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest bg-[#111827] border border-cs-border text-white px-4 py-2.5 rounded-xl hover:bg-[#1A2235] hover:border-cs-text-muted transition-all shadow-sm disabled:opacity-50 disabled:grayscale"
          >
            <CheckCheck size={16} /> Mark all read
          </button>
          <a 
            href="#settings"
            className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest bg-[#111827] border border-cs-border text-white px-4 py-2.5 rounded-xl hover:bg-[#1A2235] hover:border-cs-text-muted transition-all shadow-sm"
          >
            <SlidersHorizontal size={16} /> Settings
          </a>
        </div>
      </div>

      {/* FILTER TABS */}
      <div className="flex items-center gap-6 lg:gap-8 border-b border-cs-border overflow-x-auto pb-1 hide-scrollbar mt-4 relative z-10">
        {['All', 'Unread', 'Score Updates', 'Documents', 'System'].map(tab => {
          const count = getCount(tab);
          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-[13px] font-bold uppercase tracking-widest transition-colors relative whitespace-nowrap flex items-center gap-1.5 ${activeTab === tab ? 'text-cs-cyan' : 'text-cs-text-muted hover:text-white'}`}
            >
              {tab}
              <span className={`px-2 py-0.5 rounded-md text-[10px] ${activeTab === tab ? 'bg-cs-cyan/20 text-cs-cyan' : 'bg-[#151B2B] text-cs-text-muted'}`}>
                {count}
              </span>
              {activeTab === tab && (
                <motion.div layoutId="tabIndicatorAlerts" className="absolute bottom-0 left-0 w-full h-[3px] rounded-t-full bg-cs-cyan shadow-[0_0_10px_#06B6D4]" />
              )}
            </button>
          )
        })}
      </div>

      {/* NOTIFICATION LIST */}
      <div className="flex flex-col min-h-[400px]">
        <motion.div 
          variants={containerVariants} 
          initial="hidden" 
          animate="show" 
          className="flex flex-col gap-4"
        >
          <AnimatePresence mode="popLayout">
            {filteredNotifications.map((n) => {
              const Icon = n.icon;
              return (
                <motion.div
                  key={n.id}
                  variants={itemVariants}
                  layout
                  className={`group relative p-5 rounded-2xl border transition-all flex items-start gap-4 md:gap-5 hover:border-cs-text-muted/40 shadow-sm
                    ${!n.read 
                      ? 'glass-card-elevated border-cs-cyan/30 bg-gradient-to-r from-cs-cyan/10 to-[#0B0F19]/90 backdrop-blur-xl' 
                      : 'glass-card border-cs-border bg-[#0B0F19]/60 hover:bg-[#111827]/80 backdrop-blur-md'
                    }
                  `}
                >
                  {/* Left: Icon */}
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${!n.read ? 'border-current/20 shadow-inner' : 'border-transparent'} ${n.iconBg} ${n.iconColor}`}>
                    <Icon size={24} />
                  </div>

                  {/* Center: Content */}
                  <div className="flex flex-col flex-1 min-w-0 pr-8">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className={`font-bold text-[15px] truncate ${!n.read ? 'text-white' : 'text-cs-text-secondary'}`}>
                        {n.title}
                      </h3>
                      <span className="text-[11px] font-bold text-cs-text-muted uppercase tracking-wider whitespace-nowrap shrink-0 ml-4">
                        {n.time}
                      </span>
                    </div>
                    
                    <p className={`text-sm leading-relaxed ${!n.read ? 'text-cs-text-secondary font-medium' : 'text-cs-text-muted'}`}>
                      {n.body}
                    </p>

                    {n.actionText && n.actionLink && (
                      <div className="mt-4">
                        <Link 
                          href={n.actionLink} 
                          className={`inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-lg border transition-all uppercase tracking-widest shadow-sm
                            ${n.actionColor || 'text-white border-cs-border hover:border-cs-cyan hover:bg-cs-cyan/10 hover:text-cs-cyan bg-[#111827]'}`}
                        >
                          {n.actionText}
                        </Link>
                      </div>
                    )}
                  </div>

                  {/* Right: Unread Dot & Dismiss */}
                  <div className="absolute top-5 right-5 flex flex-col items-end gap-3">
                    {!n.read && (
                      <div className="w-2.5 h-2.5 rounded-full bg-cs-cyan shadow-glow-cyan animate-pulse" />
                    )}
                    <button 
                      onClick={() => handleDismiss(n.id)}
                      className="text-cs-text-muted hover:text-cs-red opacity-0 group-hover:opacity-100 transition-all p-1 bg-[#151B2B] rounded-lg border border-cs-border hover:border-cs-red/50 focus:opacity-100"
                      aria-label="Dismiss notification"
                    >
                      <X size={16} />
                    </button>
                  </div>

                </motion.div>
              );
            })}
          </AnimatePresence>

          {filteredNotifications.length === 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-20 text-center flex flex-col items-center glass-card border-cs-border rounded-3xl bg-[#0B0F19]/40">
              <div className="w-20 h-20 rounded-full bg-[#111827] flex items-center justify-center border border-cs-border mb-6 shadow-inner">
                <Bell size={32} className="text-cs-text-muted" />
              </div>
              <h4 className="text-xl font-bold text-white mb-2 font-space-grotesk tracking-tight">You're all caught up</h4>
              <p className="text-sm text-cs-text-secondary font-medium">There are no notifications in this category right now.</p>
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* NOTIFICATION PREFERENCES SECTION */}
      <div id="settings" className="mt-8 pt-8 border-t border-cs-border/50">
        <h3 className="text-xl font-bold text-white font-space-grotesk tracking-tight mb-6">Notification Settings</h3>
        
        <div className="glass-card p-8 rounded-[32px] border border-cs-border shadow-card bg-[#0B0F19]/90">
          <div className="flex flex-col gap-6">
            
            {/* ROW 1 */}
            <div className="flex items-center justify-between pb-6 border-b border-cs-border/50">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-cs-green/10 text-cs-green flex items-center justify-center border border-cs-green/20 shadow-inner">
                  <Activity size={20} />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-white text-[15px]">Score Updates</span>
                  <span className="text-xs text-cs-text-muted font-medium mt-0.5">Get notified immediately when your credit score changes</span>
                </div>
              </div>
              <ToggleSwitch checked={prefs.score} onChange={(c) => setPrefs({...prefs, score: c})} />
            </div>

            {/* ROW 2 */}
            <div className="flex items-center justify-between pb-6 border-b border-cs-border/50">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-cs-cyan/10 text-cs-cyan flex items-center justify-center border border-cs-cyan/20 shadow-inner">
                  <FileText size={20} />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-white text-[15px]">Document Status</span>
                  <span className="text-xs text-cs-text-muted font-medium mt-0.5">Alerts when uploaded documents are processed or fail</span>
                </div>
              </div>
              <ToggleSwitch checked={prefs.document} onChange={(c) => setPrefs({...prefs, document: c})} />
            </div>

            {/* ROW 3 */}
            <div className="flex items-center justify-between pb-6 border-b border-cs-border/50">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-cs-violet/10 text-cs-violet-light flex items-center justify-center border border-cs-violet/20 shadow-inner">
                  <UserCheck size={20} />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-white text-[15px]">Officer Activity</span>
                  <span className="text-xs text-cs-text-muted font-medium mt-0.5">When a loan officer reviews or updates your application</span>
                </div>
              </div>
              <ToggleSwitch checked={prefs.officer} onChange={(c) => setPrefs({...prefs, officer: c})} />
            </div>

            {/* ROW 4 */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-cs-amber/10 text-cs-amber flex items-center justify-center border border-cs-amber/20 shadow-inner">
                  <Mail size={20} />
                </div>
                <div className="flex flex-col">
                  <span className="font-bold text-white text-[15px]">Weekly Summary</span>
                  <span className="text-xs text-cs-text-muted font-medium mt-0.5">Receive a weekly digest email of your credit activity</span>
                </div>
              </div>
              <ToggleSwitch checked={prefs.weekly} onChange={(c) => setPrefs({...prefs, weekly: c})} />
            </div>

          </div>
        </div>
      </div>

    </div>
  );
}
