'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Shield, Bell, Building2,
  Camera, CheckCircle2, QrCode, Smartphone, MapPin, 
  Info, ShieldCheck
} from 'lucide-react';
import AppSidebar from '@/components/layout/AppSidebar';

const officerTabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'organization', label: 'Organization', icon: Building2 },
];

const ToggleSwitch = ({ active, onClick }: { active: boolean, onClick: () => void }) => (
  <div 
    onClick={onClick}
    className={`w-10 h-5 rounded-full flex items-center px-1 cursor-pointer transition-colors shrink-0 ${active ? 'bg-cs-cyan shadow-[0_0_10px_rgba(6,182,212,0.5)]' : 'bg-[#1A2235]'}`}
  >
    <motion.div 
      animate={{ x: active ? 20 : 0 }} 
      className="w-3 h-3 bg-white rounded-full shadow-sm"
    />
  </div>
);

export default function OfficerSettings() {
  const [isMounted, setIsMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [mfaActive, setMfaActive] = useState(true);
  
  // Notification States
  const [notifQueue, setNotifQueue] = useState(true);
  const [notifModel, setNotifModel] = useState(false);
  const [notifAdmin, setNotifAdmin] = useState(true);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return <div className="flex h-screen bg-cs-bg overflow-hidden text-white font-inter" />;
  }

  return (
    <div className="flex h-screen bg-cs-bg overflow-hidden text-white font-inter">
      <AppSidebar role="officer" />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative ml-0 md:ml-64">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-cs-violet/5 blur-[150px] rounded-full pointer-events-none z-0" />

        <main className="flex-1 overflow-y-auto p-6 lg:p-10 relative z-10 hide-scrollbar">
          <div className="max-w-[1200px] mx-auto flex flex-col gap-8 pb-32">
            
            <div className="flex flex-col gap-2 mb-2">
              <h1 className="text-3xl font-bold text-white font-space-grotesk tracking-tight">Settings</h1>
              <p className="text-sm text-cs-text-secondary">Manage your officer profile and preferences</p>
            </div>

            <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
              
              {/* LEFT NAV TABS */}
              <div className="w-full md:w-64 shrink-0 flex flex-col gap-2">
                {officerTabs.map(tab => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button 
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-3 px-5 py-3.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${isActive ? 'bg-[#111827] border border-cs-border shadow-inner text-white' : 'text-cs-text-secondary hover:text-white hover:bg-[#0B0F19] border border-transparent'}`}
                    >
                      <Icon size={16} className={isActive ? 'text-cs-cyan' : ''} /> 
                      <span>{tab.label}</span>
                    </button>
                  )
                })}
              </div>

              {/* TAB CONTENT AREA */}
              <div className="flex-1 flex flex-col gap-6">
                <AnimatePresence mode="wait">
                  <motion.div 
                    key={activeTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    
                    {/* PROFILE TAB */}
                    {activeTab === 'profile' && (
                      <div className="glass-card p-6 md:p-8 rounded-[24px] border border-cs-border bg-[#0B0F19]/90 shadow-card flex flex-col gap-8">
                        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                          <div className="relative w-28 h-28 rounded-full bg-[#1A2235] border-2 border-cs-border overflow-hidden group cursor-pointer shadow-inner shrink-0">
                            <img src="https://ui-avatars.com/api/?name=Michael+Carter&background=1A2235&color=fff&size=256" alt="Avatar" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-[#080C14]/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                              <Camera className="text-white" size={24} />
                            </div>
                          </div>
                          <div className="flex flex-col items-center sm:items-start pt-2">
                            <h3 className="text-2xl font-bold text-white font-space-grotesk tracking-tight">Michael Carter</h3>
                            <span className="text-[11px] font-bold text-cs-text-secondary uppercase tracking-widest mt-1 bg-[#111827] px-3 py-1 rounded border border-cs-border">Senior Loan Officer</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                          <div className="flex flex-col gap-2">
                            <label className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest pl-1">Full Name</label>
                            <input type="text" defaultValue="Michael Carter" className="bg-[#111827] border border-cs-border rounded-xl px-4 py-3.5 text-sm font-bold text-white focus:outline-none focus:border-cs-cyan/50 shadow-inner transition-colors" />
                          </div>
                          <div className="flex flex-col gap-2">
                            <label className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest pl-1">Work Email</label>
                            <div className="relative">
                              <input type="email" defaultValue="m.carter@creditsight.com" disabled className="w-full bg-[#080C14] border border-cs-border rounded-xl pl-4 pr-24 py-3.5 text-sm font-bold text-cs-text-secondary shadow-inner opacity-80 cursor-not-allowed" />
                              <div className="absolute right-2 top-1/2 -translate-y-1/2 bg-cs-green/10 border border-cs-green/30 text-[9px] font-bold text-cs-green uppercase tracking-widest px-2 py-1.5 rounded flex items-center gap-1 shadow-sm">
                                <CheckCircle2 size={12} /> Managed
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            <label className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest pl-1">Phone Number</label>
                            <input type="tel" defaultValue="+1 (555) 987-6543" className="bg-[#111827] border border-cs-border rounded-xl px-4 py-3.5 text-sm font-bold text-white focus:outline-none focus:border-cs-cyan/50 shadow-inner transition-colors" />
                          </div>
                          <div className="flex flex-col gap-2">
                            <label className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest pl-1">Employee ID</label>
                            <input type="text" defaultValue="EMP-1042-CS" disabled className="bg-[#080C14] border border-cs-border rounded-xl px-4 py-3.5 text-sm font-bold text-cs-text-secondary shadow-inner opacity-80 cursor-not-allowed" />
                          </div>
                        </div>
                        
                        <div className="flex justify-end pt-6 border-t border-cs-border/50">
                          <button className="gradient-bg text-white px-8 py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest shadow-md hover:shadow-glow-cyan transition-all">
                            Save Changes
                          </button>
                        </div>
                      </div>
                    )}

                    {/* SECURITY TAB */}
                    {activeTab === 'security' && (
                      <div className="flex flex-col gap-6">
                        <div className="glass-card p-6 md:p-8 rounded-[24px] border border-cs-border bg-[#0B0F19]/90 shadow-card flex flex-col gap-6">
                          <h3 className="text-lg font-bold text-white font-space-grotesk tracking-tight border-b border-cs-border/50 pb-4">Change Password</h3>
                          <div className="flex flex-col gap-4 max-w-md">
                            <input type="password" placeholder="Current Password" className="bg-[#111827] border border-cs-border rounded-xl px-4 py-3.5 text-sm text-white focus:outline-none focus:border-cs-cyan/50 shadow-inner" />
                            <input type="password" placeholder="New Password" className="bg-[#111827] border border-cs-border rounded-xl px-4 py-3.5 text-sm text-white focus:outline-none focus:border-cs-cyan/50 shadow-inner" />
                            <input type="password" placeholder="Confirm New Password" className="bg-[#111827] border border-cs-border rounded-xl px-4 py-3.5 text-sm text-white focus:outline-none focus:border-cs-cyan/50 shadow-inner" />
                          </div>
                          <div className="flex justify-start">
                            <button className="bg-[#1A2235] text-white px-6 py-3 rounded-xl border border-cs-border hover:bg-[#111827] text-xs font-bold uppercase tracking-widest transition-colors shadow-sm">
                              Update Password
                            </button>
                          </div>
                        </div>

                        <div className="glass-card p-6 md:p-8 rounded-[24px] border border-cs-border bg-[#0B0F19]/90 shadow-card flex flex-col gap-6">
                          <div className="flex items-start sm:items-center justify-between flex-col sm:flex-row gap-4 border-b border-cs-border/50 pb-4">
                            <div className="flex flex-col gap-1">
                              <h3 className="text-lg font-bold text-white font-space-grotesk tracking-tight">Two-Factor Authentication</h3>
                              <span className="text-xs text-cs-text-secondary flex items-center gap-1">
                                <ShieldCheck size={14} className="text-cs-green" /> Enforced by Organization Admin
                              </span>
                            </div>
                            <ToggleSwitch active={mfaActive} onClick={() => {}} />
                          </div>
                          
                          <div className="bg-[#111827] border border-cs-border rounded-2xl p-6 flex items-center gap-6 shadow-inner mt-2">
                            <div className="w-12 h-12 bg-cs-green/10 border border-cs-green/30 rounded-xl flex items-center justify-center shrink-0">
                              <CheckCircle2 size={24} className="text-cs-green" />
                            </div>
                            <div className="flex flex-col gap-1">
                              <h4 className="text-sm font-bold text-white uppercase tracking-widest">Authenticator App Active</h4>
                              <p className="text-xs text-cs-text-secondary leading-relaxed">Your account is secured with a hardware key and an authenticator app.</p>
                            </div>
                          </div>
                        </div>

                        <div className="glass-card p-6 md:p-8 rounded-[24px] border border-cs-border bg-[#0B0F19]/90 shadow-card flex flex-col gap-6">
                          <h3 className="text-lg font-bold text-white font-space-grotesk tracking-tight border-b border-cs-border/50 pb-4">Active Sessions</h3>
                          <div className="flex flex-col gap-3">
                            <div className="flex items-center justify-between p-4 bg-[#111827] rounded-xl border border-cs-cyan/30 shadow-inner">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-lg bg-[#080C14] border border-cs-cyan/20 flex items-center justify-center shrink-0">
                                  <Smartphone size={20} className="text-cs-cyan" />
                                </div>
                                <div className="flex flex-col gap-0.5">
                                  <span className="text-sm font-bold text-white">Workstation Alpha - Edge</span>
                                  <span className="text-[10px] font-bold text-cs-cyan uppercase tracking-widest flex items-center gap-1.5"><MapPin size={10} /> Corporate VPN • Current Session</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* NOTIFICATIONS TAB */}
                    {activeTab === 'notifications' && (
                      <div className="glass-card p-6 md:p-8 rounded-[24px] border border-cs-border bg-[#0B0F19]/90 shadow-card flex flex-col gap-6">
                        <h3 className="text-lg font-bold text-white font-space-grotesk tracking-tight border-b border-cs-border/50 pb-4">Notification Preferences</h3>
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center justify-between py-4 border-b border-cs-border/30">
                            <div className="flex flex-col gap-1">
                              <span className="text-sm font-bold text-white">Queue Assignments</span>
                              <span className="text-[11px] text-cs-text-secondary">Get notified when new applicants are assigned to your queue</span>
                            </div>
                            <ToggleSwitch active={notifQueue} onClick={() => setNotifQueue(!notifQueue)} />
                          </div>
                          <div className="flex items-center justify-between py-4 border-b border-cs-border/30">
                            <div className="flex flex-col gap-1">
                              <span className="text-sm font-bold text-white">Model Updates</span>
                              <span className="text-[11px] text-cs-text-secondary">Alerts about credit scoring model retraining or drift</span>
                            </div>
                            <ToggleSwitch active={notifModel} onClick={() => setNotifModel(!notifModel)} />
                          </div>
                          <div className="flex items-center justify-between py-4">
                            <div className="flex flex-col gap-1">
                              <span className="text-sm font-bold text-white">Admin Announcements</span>
                              <span className="text-[11px] text-cs-text-secondary">Important organizational updates and policy changes</span>
                            </div>
                            <ToggleSwitch active={notifAdmin} onClick={() => setNotifAdmin(!notifAdmin)} />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ORGANIZATION TAB */}
                    {activeTab === 'organization' && (
                      <div className="glass-card p-6 md:p-8 rounded-[24px] border border-cs-border bg-[#0B0F19]/90 shadow-card flex flex-col gap-8">
                        <div className="flex items-center gap-5 border-b border-cs-border/50 pb-8">
                          <div className="w-20 h-20 rounded-2xl bg-cs-cyan/10 border border-cs-cyan/30 flex items-center justify-center shadow-inner">
                            <Building2 className="text-cs-cyan drop-shadow-md" size={36} />
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <h3 className="text-2xl font-bold text-white font-space-grotesk tracking-tight">CreditSight Financial</h3>
                            <span className="text-[10px] font-bold text-cs-text-secondary bg-[#111827] px-3 py-1.5 rounded-lg w-fit border border-cs-border uppercase tracking-widest flex items-center gap-1.5">
                              <CheckCircle2 size={12} className="text-cs-green" /> Verified Organization
                            </span>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="flex flex-col gap-1.5">
                            <span className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest pl-1">Organization Type</span>
                            <span className="text-sm font-bold text-white bg-[#111827] border border-cs-border rounded-xl px-4 py-3.5 shadow-inner">Registered NBFC</span>
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <span className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest pl-1">Your Role</span>
                            <div className="bg-[#111827] border border-cs-border rounded-xl px-4 py-3.5 shadow-inner flex items-center">
                              <span className="text-[11px] font-bold text-cs-cyan bg-cs-cyan/10 px-3 py-1 rounded-md border border-cs-cyan/20 uppercase tracking-widest">Senior Loan Officer</span>
                            </div>
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <span className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest pl-1">Permissions</span>
                            <span className="text-sm font-medium text-white bg-[#111827] border border-cs-border rounded-xl px-4 py-3.5 shadow-inner">Review & Approve (Level 2)</span>
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <span className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest pl-1">Joined Date</span>
                            <span className="text-sm font-medium text-cs-text-secondary bg-[#111827] border border-cs-border rounded-xl px-4 py-3.5 shadow-inner">October 12, 2024</span>
                          </div>
                        </div>
                        
                        <div className="mt-6 bg-[#080C14] border border-cs-border rounded-2xl p-5 flex items-start gap-4 shadow-inner">
                          <Info size={18} className="text-cs-text-muted shrink-0 mt-0.5" />
                          <span className="text-sm text-cs-text-secondary leading-relaxed">
                            This is a <strong className="text-white">read-only</strong> view. To update organization details or request elevated permissions, please contact your Organization Administrator directly.
                          </span>
                        </div>
                      </div>
                    )}

                  </motion.div>
                </AnimatePresence>
              </div>

            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
