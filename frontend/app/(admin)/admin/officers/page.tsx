'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, Plus, Search, Filter, MoreHorizontal, CheckCircle2, 
  Clock, Upload, Save, X, Edit2, Trash2, Mail
} from 'lucide-react';
import AppSidebar from '@/components/layout/AppSidebar';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const mockOfficers = [
  { id: 1, name: 'Michael Carter', email: 'm.carter@creditsight.com', role: 'Senior Officer', reviewed: 1240, approved: 865, rejected: 375, status: 'Active' },
  { id: 2, name: 'Sarah Jenkins', email: 's.jenkins@creditsight.com', role: 'Officer', reviewed: 850, approved: 580, rejected: 270, status: 'Active' },
  { id: 3, name: 'David Lee', email: 'd.lee@creditsight.com', role: 'Officer', reviewed: 620, approved: 420, rejected: 200, status: 'Active' },
  { id: 4, name: 'Amanda Smith', email: 'a.smith@creditsight.com', role: 'Admin', reviewed: 150, approved: 120, rejected: 30, status: 'Active' },
  { id: 5, name: 'Robert Chen', email: 'r.chen@creditsight.com', role: 'Officer', reviewed: 0, approved: 0, rejected: 0, status: 'Invited' },
];

const StatusBadge = ({ status }: { status: string }) => {
  if (status === 'Active') {
    return <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-cs-green/10 border border-cs-green/30 text-[10px] font-bold text-cs-green uppercase tracking-widest"><CheckCircle2 size={12} /> Active</div>;
  }
  return <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-cs-amber/10 border border-cs-amber/30 text-[10px] font-bold text-cs-amber uppercase tracking-widest"><Clock size={12} /> Invited</div>;
};

const ActionMenu = () => {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button 
        onClick={() => setOpen(!open)} 
        onBlur={() => setTimeout(() => setOpen(false), 200)} 
        className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#1A2235] border border-transparent hover:border-cs-border text-cs-text-secondary hover:text-white transition-colors"
      >
        <MoreHorizontal size={16} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: -10 }} 
            animate={{ opacity: 1, scale: 1, y: 0 }} 
            exit={{ opacity: 0, scale: 0.95, y: -10 }} 
            className="absolute right-0 top-full mt-1 w-44 glass-card-elevated border-cs-border bg-[#111827]/95 backdrop-blur-xl rounded-xl p-1.5 z-50 shadow-[0_10px_40px_rgba(0,0,0,0.8)]"
          >
            <button className="w-full flex items-center gap-2 text-left px-3 py-2 text-xs font-bold uppercase tracking-wider text-cs-text-secondary hover:text-white hover:bg-[#1A2235] rounded-lg transition-colors">
              <Edit2 size={14} /> Edit Role
            </button>
            <div className="h-px bg-cs-border/50 my-1" />
            <button className="w-full flex items-center gap-2 text-left px-3 py-2 text-xs font-bold uppercase tracking-wider text-cs-red hover:bg-[#1A2235] rounded-lg transition-colors">
              <Trash2 size={14} /> Deactivate
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
};

const InviteDialog = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#080C14]/80 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }} 
            animate={{ opacity: 1, scale: 1, y: 0 }} 
            exit={{ opacity: 0, scale: 0.95, y: 20 }} 
            className="glass-card-elevated w-full max-w-lg p-8 rounded-[32px] border border-cs-border bg-[#0B0F19] shadow-[0_20px_80px_rgba(0,0,0,0.8)] relative"
          >
            <button onClick={onClose} className="absolute top-6 right-6 text-cs-text-muted hover:text-white transition-colors bg-[#151B2B] p-2 rounded-xl"><X size={20} /></button>
            
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cs-cyan to-cs-violet p-px shadow-glow-cyan">
                <div className="w-full h-full bg-[#0B0F19] rounded-2xl flex items-center justify-center">
                  <Mail className="text-white" size={20} />
                </div>
              </div>
              <div className="flex flex-col">
                <h3 className="text-2xl font-bold text-white font-space-grotesk tracking-tight">Invite Officer</h3>
                <span className="text-[11px] font-bold text-cs-text-muted uppercase tracking-widest mt-1">Send portal access invitation</span>
              </div>
            </div>
            
            <div className="flex flex-col gap-6 mb-10">
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest pl-1">Email Address</label>
                <input type="email" placeholder="officer@creditsight.com" className="w-full bg-[#111827] border border-cs-border rounded-2xl p-4 text-white text-sm font-medium placeholder:text-cs-text-muted focus:outline-none focus:border-cs-cyan/50 focus:shadow-[0_0_20px_rgba(6,182,212,0.1)] transition-all" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest pl-1">Assign Role</label>
                <select className="w-full bg-[#111827] border border-cs-border rounded-2xl p-4 text-white text-sm font-medium focus:outline-none focus:border-cs-cyan/50 focus:shadow-[0_0_20px_rgba(6,182,212,0.1)] transition-all appearance-none cursor-pointer">
                  <option>Officer</option>
                  <option>Senior Officer</option>
                  <option>Admin</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-6 border-t border-cs-border/50">
              <button onClick={onClose} className="px-6 py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest text-cs-text-secondary hover:text-white bg-[#151B2B] hover:bg-[#1A2235] transition-colors">Cancel</button>
              <button onClick={onClose} className="gradient-bg text-white px-8 py-3.5 rounded-xl font-bold text-xs uppercase tracking-widest shadow-md hover:shadow-glow-cyan transition-all flex items-center gap-2">
                Send Invite <ArrowRight size={16} className="lucide-arrow-right" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default function OfficerManagement() {
  const [isMounted, setIsMounted] = useState(false);
  const [isInviteOpen, setIsInviteOpen] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return <div className="flex h-screen bg-cs-bg overflow-hidden text-white font-inter" />;

  return (
    <div className="flex h-screen bg-cs-bg overflow-hidden text-white font-inter">
      <AppSidebar role="admin" />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative ml-64">
        <div className="absolute top-[-10%] right-[10%] w-[500px] h-[500px] bg-cs-violet/5 blur-[150px] rounded-full pointer-events-none z-0" />

        <main className="flex-1 overflow-y-auto p-6 lg:p-8 relative z-10 hide-scrollbar pb-32">
          <div className="max-w-[1400px] mx-auto flex flex-col gap-8">
            
            {/* PAGE HEADER */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex flex-col gap-1">
                <h1 className="text-3xl font-bold text-white font-space-grotesk tracking-tight">Officer Management</h1>
                <span className="text-sm font-medium text-cs-text-secondary">Manage system access, roles, and review officer performance</span>
              </div>
              <button onClick={() => setIsInviteOpen(true)} className="gradient-bg text-white px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-widest shadow-md hover:shadow-glow-cyan transition-all flex items-center gap-2">
                <Plus size={16} /> Invite Officer
              </button>
            </div>

            <InviteDialog isOpen={isInviteOpen} onClose={() => setIsInviteOpen(false)} />

            {/* FILTER BAR */}
            <div className="glass-card p-3 rounded-2xl border border-cs-border bg-[#0B0F19]/80 shadow-sm flex flex-wrap items-center gap-3 relative z-20">
              <div className="flex items-center bg-[#111827] border border-cs-border rounded-xl px-4 py-2.5 w-72 focus-within:border-cs-cyan/50 transition-all shadow-inner">
                <Search size={14} className="text-cs-text-muted mr-3 shrink-0" />
                <input type="text" placeholder="Search officers..." className="bg-transparent border-none outline-none text-[13px] w-full text-white placeholder:text-cs-text-muted font-medium" />
              </div>
              
              <div className="flex items-center gap-2 bg-[#111827] border border-cs-border px-4 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-widest text-cs-text-secondary cursor-pointer hover:bg-[#1A2235] transition-colors">
                <Filter size={14} /> Role Filter
              </div>

              <div className="flex-1" />

              <div className="flex items-center gap-3 bg-[#111827] border border-cs-border px-4 py-2.5 rounded-xl">
                <span className="text-[10px] font-bold uppercase tracking-widest text-white">Active Only</span>
                <div className="w-8 h-4 bg-cs-cyan rounded-full flex items-center px-1 cursor-pointer">
                  <div className="w-2.5 h-2.5 bg-[#080C14] rounded-full translate-x-3.5 shadow-sm" />
                </div>
              </div>
            </div>

            {/* OFFICER TABLE */}
            <div className="glass-card rounded-[24px] border border-cs-border bg-[#0B0F19]/90 shadow-card flex flex-col relative z-10 overflow-x-auto">
              {/* Header */}
              <div className="grid grid-cols-[2fr_1fr_1.5fr_1fr_1fr_auto] gap-4 px-8 py-5 border-b border-cs-border/60 text-[10px] font-bold text-cs-text-muted uppercase tracking-widest bg-[#111827]/40 min-w-[1000px]">
                <div>Officer</div>
                <div>Role</div>
                <div className="text-center">Applications Reviewed</div>
                <div className="text-center">Decisions</div>
                <div>Status</div>
                <div className="text-right w-16">Actions</div>
              </div>

              {/* Rows */}
              <div className="flex flex-col min-w-[1000px]">
                {mockOfficers.map((officer, i) => (
                  <div key={officer.id} className="grid grid-cols-[2fr_1fr_1.5fr_1fr_1fr_auto] gap-4 px-8 py-4 border-b border-cs-border/30 last:border-0 items-center hover:bg-[#111827]/80 transition-colors group">
                    
                    {/* Officer */}
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-[#1A2235] border border-cs-border flex items-center justify-center text-white font-black text-xs shadow-inner shrink-0 overflow-hidden">
                         <img src={`https://ui-avatars.com/api/?name=${officer.name.replace(' ', '+')}&background=1A2235&color=fff&size=128`} alt="Avatar" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[14px] font-bold text-white">{officer.name}</span>
                        <span className="text-[11px] font-medium text-cs-text-secondary mt-0.5">{officer.email}</span>
                      </div>
                    </div>

                    {/* Role */}
                    <div>
                      <span className="text-[10px] font-bold text-cs-text-secondary bg-[#1A2235] border border-cs-border px-3 py-1.5 rounded-lg uppercase tracking-widest">{officer.role}</span>
                    </div>

                    {/* Applications Reviewed */}
                    <div className="flex justify-center">
                      <span className="text-xl font-black text-white font-space-grotesk tracking-tight">{officer.reviewed}</span>
                    </div>

                    {/* Decisions Pie */}
                    <div className="flex items-center justify-center gap-3">
                      {officer.reviewed > 0 ? (
                        <>
                          <div className="w-8 h-8">
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie data={[{value: officer.approved, fill: '#10B981'}, {value: officer.rejected, fill: '#EF4444'}]} dataKey="value" innerRadius={8} outerRadius={14} stroke="none" paddingAngle={5} />
                              </PieChart>
                            </ResponsiveContainer>
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[9px] font-bold text-cs-green uppercase tracking-widest">{officer.approved} Appr</span>
                            <span className="text-[9px] font-bold text-cs-red uppercase tracking-widest">{officer.rejected} Rej</span>
                          </div>
                        </>
                      ) : (
                        <span className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest">N/A</span>
                      )}
                    </div>

                    {/* Status */}
                    <div>
                      <StatusBadge status={officer.status} />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end w-16">
                      <ActionMenu />
                    </div>

                  </div>
                ))}
              </div>
            </div>

            {/* ORG SETTINGS CARD */}
            <div className="glass-card p-6 md:p-8 mt-4 rounded-[32px] border border-cs-border bg-[#0B0F19]/90 shadow-card flex flex-col relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-cs-cyan/5 blur-[80px] rounded-full pointer-events-none" />
              
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-cs-border/50 relative z-10">
                <h2 className="text-xl font-bold text-white font-space-grotesk tracking-tight">Organization Settings</h2>
                <div className="bg-[#111827] px-3 py-1 rounded border border-cs-border text-[9px] font-bold text-cs-text-muted uppercase tracking-widest">Admin Only</div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative z-10">
                <div className="flex flex-col gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest pl-1">Organization Name</label>
                    <input type="text" defaultValue="CreditSight Financial" className="bg-[#111827] border border-cs-border rounded-xl px-4 py-3 text-sm font-bold text-white focus:outline-none focus:border-cs-cyan/50 shadow-inner" />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest pl-1">Organization Type</label>
                    <select className="bg-[#111827] border border-cs-border rounded-xl px-4 py-3 text-sm font-bold text-white focus:outline-none focus:border-cs-cyan/50 appearance-none shadow-inner">
                      <option>NBFC</option>
                      <option>Bank</option>
                      <option>Credit Union</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest pl-1">System Provision Date</label>
                    <input type="text" value="Jan 15, 2024" disabled className="bg-[#080C14] border border-cs-border rounded-xl px-4 py-3 text-sm font-bold text-cs-text-muted opacity-60 cursor-not-allowed" />
                  </div>
                </div>
                
                <div className="flex flex-col gap-6 h-full">
                  <label className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest pl-1">Organization Logo</label>
                  <div className="flex-1 border-2 border-dashed border-cs-border rounded-2xl p-8 flex flex-col items-center justify-center bg-[#111827]/40 hover:bg-[#111827] transition-colors cursor-pointer group shadow-inner min-h-[160px]">
                    <div className="w-14 h-14 rounded-full bg-cs-cyan/10 border border-cs-cyan/30 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-sm">
                      <Upload className="text-cs-cyan" size={20} />
                    </div>
                    <span className="text-xs font-bold text-white uppercase tracking-widest">Upload New Logo</span>
                    <span className="text-[10px] text-cs-text-muted mt-1.5 font-medium">PNG, JPG up to 5MB</span>
                  </div>
                  <div className="flex justify-end mt-auto pt-2">
                    <button className="gradient-bg text-white px-8 py-3.5 rounded-xl font-bold flex items-center gap-2 shadow-md hover:shadow-glow-cyan transition-all text-xs uppercase tracking-widest">
                      <Save size={16} /> Save Changes
                    </button>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
