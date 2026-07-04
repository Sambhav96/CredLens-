'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, Shield, Bell, Lock, Database, AlertTriangle, 
  Camera, CheckCircle2, QrCode, Smartphone, MapPin, 
  Download, FileText
} from 'lucide-react';
import AppSidebar from '@/components/layout/AppSidebar';
import Link from 'next/link';

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'privacy', label: 'Privacy', icon: Lock },
  { id: 'data', label: 'Data & Documents', icon: Database },
  { id: 'danger', label: 'Danger Zone', icon: AlertTriangle, color: 'text-cs-red' },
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

export default function ApplicantSettings() {
  const [isMounted, setIsMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [mfaActive, setMfaActive] = useState(false);
  const [deleteEmail, setDeleteEmail] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  
  // Notification States
  const [notifScore, setNotifScore] = useState(true);
  const [notifDoc, setNotifDoc] = useState(true);
  const [notifSecurity, setNotifSecurity] = useState(true);
  const [notifMarketing, setNotifMarketing] = useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return <div className="flex h-screen bg-cs-bg overflow-hidden text-white font-inter" />;
  }

  return (
    <div className="flex h-screen bg-cs-bg overflow-hidden text-white font-inter">
      <AppSidebar role="applicant" />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative ml-0 md:ml-64">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-cs-cyan/5 blur-[150px] rounded-full pointer-events-none z-0" />

        <main className="flex-1 overflow-y-auto p-6 lg:p-10 relative z-10 hide-scrollbar">
          <div className="max-w-[1200px] mx-auto flex flex-col gap-8 pb-32">
            
            <div className="flex flex-col gap-2 mb-2">
              <h1 className="text-3xl font-bold text-white font-space-grotesk tracking-tight">Settings</h1>
              <p className="text-sm text-cs-text-secondary">Manage your account and preferences</p>
            </div>

            <div className="flex flex-col md:flex-row gap-8 lg:gap-12">
              
              {/* LEFT NAV TABS */}
              <div className="w-full md:w-64 shrink-0 flex flex-col gap-2">
                {tabs.map(tab => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  return (
                    <button 
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-3 px-5 py-3.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${isActive ? 'bg-[#111827] border border-cs-border shadow-inner text-white' : 'text-cs-text-secondary hover:text-white hover:bg-[#0B0F19] border border-transparent'}`}
                    >
                      <Icon size={16} className={tab.color || (isActive ? 'text-cs-cyan' : '')} /> 
                      <span className={tab.color || ''}>{tab.label}</span>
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
                            <img src="https://ui-avatars.com/api/?name=Alex+Smith&background=1A2235&color=fff&size=256" alt="Avatar" className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-[#080C14]/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                              <Camera className="text-white" size={24} />
                            </div>
                          </div>
                          <div className="flex flex-col items-center sm:items-start pt-2">
                            <h3 className="text-2xl font-bold text-white font-space-grotesk tracking-tight">Alex Smith</h3>
                            <span className="text-[11px] font-bold text-cs-text-secondary uppercase tracking-widest mt-1 bg-[#111827] px-3 py-1 rounded border border-cs-border">Applicant Account</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                          <div className="flex flex-col gap-2">
                            <label className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest pl-1">Full Name</label>
                            <input type="text" defaultValue="Alex Smith" className="bg-[#111827] border border-cs-border rounded-xl px-4 py-3.5 text-sm font-bold text-white focus:outline-none focus:border-cs-cyan/50 shadow-inner transition-colors" />
                          </div>
                          <div className="flex flex-col gap-2">
                            <label className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest pl-1">Email Address</label>
                            <div className="relative">
                              <input type="email" defaultValue="alex.smith@email.com" className="w-full bg-[#111827] border border-cs-border rounded-xl pl-4 pr-24 py-3.5 text-sm font-bold text-white focus:outline-none focus:border-cs-cyan/50 shadow-inner transition-colors" />
                              <div className="absolute right-2 top-1/2 -translate-y-1/2 bg-cs-green/10 border border-cs-green/30 text-[9px] font-bold text-cs-green uppercase tracking-widest px-2 py-1.5 rounded flex items-center gap-1 shadow-sm">
                                <CheckCircle2 size={12} /> Verified
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col gap-2">
                            <label className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest pl-1">Phone Number</label>
                            <input type="tel" defaultValue="+1 (555) 123-4567" className="bg-[#111827] border border-cs-border rounded-xl px-4 py-3.5 text-sm font-bold text-white focus:outline-none focus:border-cs-cyan/50 shadow-inner transition-colors" />
                          </div>
                          <div className="flex flex-col gap-2">
                            <label className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest pl-1">Date of Birth</label>
                            <input type="date" defaultValue="1992-05-15" className="bg-[#111827] border border-cs-border rounded-xl px-4 py-3.5 text-sm font-bold text-white focus:outline-none focus:border-cs-cyan/50 shadow-inner transition-colors [color-scheme:dark]" />
                          </div>
                          <div className="flex flex-col gap-2 md:col-span-2">
                            <label className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest pl-1">City / Region</label>
                            <input type="text" defaultValue="San Francisco, CA" className="bg-[#111827] border border-cs-border rounded-xl px-4 py-3.5 text-sm font-bold text-white focus:outline-none focus:border-cs-cyan/50 shadow-inner transition-colors" />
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
                              <span className="text-xs text-cs-text-secondary">Add an extra layer of security to your account</span>
                            </div>
                            <ToggleSwitch active={mfaActive} onClick={() => setMfaActive(!mfaActive)} />
                          </div>
                          
                          <AnimatePresence>
                            {mfaActive && (
                              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                                <div className="bg-[#111827] border border-cs-border rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center md:items-start gap-8 shadow-inner mt-2">
                                  <div className="w-40 h-40 bg-white rounded-xl p-3 flex items-center justify-center shrink-0 shadow-lg">
                                    <QrCode size={130} className="text-black" />
                                  </div>
                                  <div className="flex flex-col gap-4 text-center md:text-left">
                                    <div className="flex flex-col gap-1">
                                      <h4 className="text-sm font-bold text-white uppercase tracking-widest">Setup Authenticator</h4>
                                      <p className="text-xs text-cs-text-secondary leading-relaxed">Scan this QR code with Google Authenticator or Authy, then enter the 6-digit code below to verify your device setup.</p>
                                    </div>
                                    <div className="flex items-center justify-center md:justify-start gap-3 mt-2">
                                      <input type="text" placeholder="000000" className="bg-[#080C14] border border-cs-border rounded-xl px-4 py-3 w-36 text-center font-mono text-xl tracking-[0.2em] text-white focus:outline-none focus:border-cs-cyan/50" />
                                      <button className="gradient-bg text-white px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest shadow-md">Verify</button>
                                    </div>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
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
                                  <span className="text-sm font-bold text-white">MacBook Pro - Chrome</span>
                                  <span className="text-[10px] font-bold text-cs-cyan uppercase tracking-widest flex items-center gap-1.5"><MapPin size={10} /> San Francisco, CA • Current Session</span>
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center justify-between p-4 bg-[#111827] rounded-xl border border-cs-border shadow-inner">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-lg bg-[#080C14] border border-cs-border flex items-center justify-center shrink-0">
                                  <Smartphone size={20} className="text-cs-text-muted" />
                                </div>
                                <div className="flex flex-col gap-0.5">
                                  <span className="text-sm font-bold text-white">iPhone 14 Pro - Safari</span>
                                  <span className="text-[10px] font-medium text-cs-text-secondary uppercase tracking-widest flex items-center gap-1.5"><MapPin size={10} /> Los Angeles, CA • 2 days ago</span>
                                </div>
                              </div>
                              <button className="text-[10px] font-bold text-cs-red uppercase tracking-widest hover:bg-cs-red/10 px-4 py-2 rounded-lg transition-colors border border-transparent hover:border-cs-red/30">Revoke</button>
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
                              <span className="text-sm font-bold text-white">Score Updates</span>
                              <span className="text-[11px] text-cs-text-secondary">Get notified when your credit score changes</span>
                            </div>
                            <ToggleSwitch active={notifScore} onClick={() => setNotifScore(!notifScore)} />
                          </div>
                          <div className="flex items-center justify-between py-4 border-b border-cs-border/30">
                            <div className="flex flex-col gap-1">
                              <span className="text-sm font-bold text-white">Document Processing</span>
                              <span className="text-[11px] text-cs-text-secondary">Alerts when your uploaded documents are verified or rejected</span>
                            </div>
                            <ToggleSwitch active={notifDoc} onClick={() => setNotifDoc(!notifDoc)} />
                          </div>
                          <div className="flex items-center justify-between py-4 border-b border-cs-border/30">
                            <div className="flex flex-col gap-1">
                              <span className="text-sm font-bold text-white">Security Alerts</span>
                              <span className="text-[11px] text-cs-text-secondary">Important notifications about your account security</span>
                            </div>
                            <ToggleSwitch active={notifSecurity} onClick={() => setNotifSecurity(!notifSecurity)} />
                          </div>
                          <div className="flex items-center justify-between py-4">
                            <div className="flex flex-col gap-1">
                              <span className="text-sm font-bold text-white">Marketing & Offers</span>
                              <span className="text-[11px] text-cs-text-secondary">Receive personalized loan and credit offers</span>
                            </div>
                            <ToggleSwitch active={notifMarketing} onClick={() => setNotifMarketing(!notifMarketing)} />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PRIVACY TAB */}
                    {activeTab === 'privacy' && (
                      <div className="flex flex-col gap-6">
                        <div className="glass-card p-6 md:p-8 rounded-[24px] border border-cs-border bg-[#0B0F19]/90 shadow-card flex flex-col gap-6">
                          <h3 className="text-lg font-bold text-white font-space-grotesk tracking-tight border-b border-cs-border/50 pb-4">Data Sharing Controls</h3>
                          <div className="flex flex-col gap-2">
                            <div className="flex items-center justify-between py-3 border-b border-cs-border/50">
                              <span className="text-sm font-bold text-white">Share anonymized data for model improvement</span>
                              <ToggleSwitch active={true} onClick={() => {}} />
                            </div>
                            <div className="flex items-center justify-between py-3">
                              <span className="text-sm font-bold text-white">Allow third-party partner offers</span>
                              <ToggleSwitch active={false} onClick={() => {}} />
                            </div>
                          </div>
                        </div>
                        
                        <div className="glass-card p-6 md:p-8 rounded-[24px] border border-cs-border bg-[#0B0F19]/90 shadow-card flex flex-col gap-6">
                          <h3 className="text-lg font-bold text-white font-space-grotesk tracking-tight border-b border-cs-border/50 pb-4">What Data We Use</h3>
                          <ul className="text-sm text-cs-text-secondary flex flex-col gap-3 font-medium">
                            <li className="flex items-start gap-3">
                              <div className="w-1.5 h-1.5 rounded-full bg-cs-cyan mt-1.5 shrink-0" />
                              Identity and contact information (Name, Email, Phone, Address)
                            </li>
                            <li className="flex items-start gap-3">
                              <div className="w-1.5 h-1.5 rounded-full bg-cs-violet mt-1.5 shrink-0" />
                              Financial records (Bank statements, Income streams, Utility bills)
                            </li>
                            <li className="flex items-start gap-3">
                              <div className="w-1.5 h-1.5 rounded-full bg-cs-green mt-1.5 shrink-0" />
                              Credit history and behavioral data for risk assessment modeling
                            </li>
                            <li className="flex items-start gap-3">
                              <div className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] mt-1.5 shrink-0" />
                              Device and session information for security monitoring
                            </li>
                          </ul>
                        </div>

                        <div className="glass-card p-6 md:p-8 rounded-[24px] border border-cs-border bg-[#0B0F19]/90 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                          <div className="flex flex-col gap-1">
                            <h3 className="text-lg font-bold text-white font-space-grotesk tracking-tight">Download My Data</h3>
                            <span className="text-xs text-cs-text-secondary">Export all your personal and financial data stored securely on CreditSight+</span>
                          </div>
                          <button className="bg-[#1A2235] text-white px-6 py-3.5 rounded-xl border border-cs-border hover:bg-[#111827] text-xs font-bold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 shadow-sm shrink-0">
                            <Download size={16} /> Download CSV
                          </button>
                        </div>
                      </div>
                    )}

                    {/* DATA & DOCUMENTS TAB */}
                    {activeTab === 'data' && (
                      <div className="glass-card p-6 md:p-8 rounded-[24px] border border-cs-border bg-[#0B0F19]/90 shadow-card flex flex-col gap-6">
                        <div className="flex items-center gap-4 border-b border-cs-border/50 pb-6">
                          <div className="w-16 h-16 rounded-2xl bg-cs-cyan/10 border border-cs-cyan/30 flex items-center justify-center">
                            <FileText className="text-cs-cyan" size={32} />
                          </div>
                          <div className="flex flex-col gap-1">
                            <h3 className="text-xl font-bold text-white font-space-grotesk tracking-tight">Document Vault</h3>
                            <span className="text-xs text-cs-text-secondary">Manage your uploaded financial records</span>
                          </div>
                        </div>
                        <p className="text-sm text-cs-text-secondary leading-relaxed max-w-2xl">
                          All uploaded documents are encrypted at rest using AES-256. They are strictly used for the purpose of credit score generation and validation.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 mt-2">
                          <Link href="/dashboard/documents" className="gradient-bg text-white px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest shadow-md hover:shadow-glow-cyan transition-all flex items-center justify-center gap-2">
                            Go to Documents
                          </Link>
                        </div>
                        
                        <div className="mt-6 border-t border-cs-border/50 pt-6 flex flex-col gap-4">
                          <h4 className="text-sm font-bold text-white uppercase tracking-widest">Data Retention Policy</h4>
                          <p className="text-xs text-cs-text-muted leading-relaxed">
                            By default, financial documents are retained for 30 days after processing, unless explicitly flagged for manual review by a loan officer.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* DANGER ZONE TAB */}
                    {activeTab === 'danger' && (
                      <div className="glass-card p-6 md:p-8 rounded-[24px] border border-cs-red/30 bg-[#0B0F19]/90 shadow-[0_0_40px_rgba(239,68,68,0.05)] flex flex-col gap-6 relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-cs-red/5 blur-[80px] rounded-full pointer-events-none" />
                        
                        <div className="flex items-center gap-4 border-b border-cs-red/20 pb-4 relative z-10">
                          <div className="w-12 h-12 rounded-xl bg-cs-red/10 border border-cs-red/30 flex items-center justify-center shadow-inner">
                            <AlertTriangle className="text-cs-red drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]" size={24} />
                          </div>
                          <h3 className="text-2xl font-bold text-white font-space-grotesk tracking-tight">Danger Zone</h3>
                        </div>
                        
                        <p className="text-sm text-cs-text-secondary leading-relaxed max-w-2xl relative z-10">
                          Permanently delete your account and all associated financial data from CreditSight+. This action cannot be undone, and your credit scoring model will be entirely wiped from our servers immediately.
                        </p>
                        
                        <div className="relative z-10 pt-2">
                          {!showDeleteDialog ? (
                            <button 
                              onClick={() => setShowDeleteDialog(true)} 
                              className="bg-gradient-to-r from-cs-red to-rose-700 hover:from-rose-700 hover:to-cs-red text-white px-8 py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest shadow-[0_0_20px_rgba(239,68,68,0.3)] transition-all"
                            >
                              Delete My Account
                            </button>
                          ) : (
                            <motion.div 
                              initial={{ opacity: 0, y: 10, height: 0 }} 
                              animate={{ opacity: 1, y: 0, height: 'auto' }} 
                              className="mt-2 bg-[#080C14] border border-cs-red/40 rounded-2xl p-6 md:p-8 flex flex-col gap-4 shadow-inner max-w-xl"
                            >
                              <div className="flex flex-col gap-1">
                                <h4 className="text-sm font-bold text-white uppercase tracking-widest">Confirm Deletion</h4>
                                <p className="text-xs text-cs-text-secondary mt-1 leading-relaxed">
                                  Please type <span className="font-mono text-cs-red font-bold bg-cs-red/10 px-2 py-0.5 rounded ml-1 mr-1">alex.smith@email.com</span> to confirm permanent deletion.
                                </p>
                              </div>
                              <input 
                                type="email" 
                                value={deleteEmail} 
                                onChange={e => setDeleteEmail(e.target.value)} 
                                placeholder="alex.smith@email.com" 
                                className="bg-[#111827] border border-cs-red/30 rounded-xl px-4 py-3.5 text-sm text-white focus:outline-none focus:border-cs-red/80 shadow-inner w-full mt-2"
                              />
                              <div className="flex flex-col sm:flex-row items-center gap-3 mt-4">
                                <button 
                                  onClick={() => { setShowDeleteDialog(false); setDeleteEmail(''); }} 
                                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-[#1A2235] text-white text-xs font-bold uppercase tracking-widest hover:bg-[#111827] transition-colors border border-cs-border"
                                >
                                  Cancel
                                </button>
                                <button 
                                  disabled={deleteEmail !== 'alex.smith@email.com'} 
                                  className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-cs-red text-white text-xs font-bold uppercase tracking-widest disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_0_20px_rgba(239,68,68,0.3)] disabled:shadow-none"
                                >
                                  Permanently Delete
                                </button>
                              </div>
                            </motion.div>
                          )}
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
