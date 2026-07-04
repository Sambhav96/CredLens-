   'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Info, ShieldCheck, FileText, SendHorizonal, 
  Paperclip, Image as ImageIcon, PanelRightClose, PanelRightOpen,
  ChevronRight
} from 'lucide-react';
import { AIOrb } from '@/components/ui/AIOrb';
import ScoreGauge from '@/components/ui/ScoreGauge';
import { useAuth } from '@/lib/context/AuthContext';
import { useChat, useChatMessages } from '@/lib/hooks/useChat';
import { useChatWebSocket } from '@/lib/hooks/useChatWebSocket';

const initialMessages = [
  {
    id: 1,
    sender: 'user',
    text: 'Why is my credit score 742 and not higher?'
  },
  {
    id: 2,
    sender: 'ai',
    text: 'Your score of 742 reflects strong payment punctuality (90/100) and consistent gig earnings growth of +18% over 6 months. The primary factor limiting further growth is income volatility — your monthly income varied by 45% over the analysis period, which our model weighs heavily. Additionally, your financial record only covers 6 months; 12+ months of history would significantly improve your score.',
    citations: [
      { id: '①', text: 'UPI Statement — Jun 2025', snippet: 'Monthly income variance: 45%. Average income: ₹24,500.' },
      { id: '②', text: 'Gig Earnings — May 2025', snippet: 'Swiggy earnings show steady +18% MoM growth.' },
      { id: '③', text: 'System Rule', snippet: 'Records < 12 months cap score potential to 800.' }
    ]
  },
  {
    id: 3,
    sender: 'user',
    text: 'What should I focus on first?'
  },
  {
    id: 4,
    sender: 'ai',
    text: 'Based on your SHAP analysis, improving income consistency would have the highest impact — potentially adding 30-50 points. Try to maintain similar monthly income for 3 consecutive months. After that, reducing your expense-to-income ratio (currently 0.68) below 0.6 would be the next highest-leverage action.',
    citations: [
      { id: '①', text: 'UPI Statement — Jun 2025', snippet: 'Expense-to-income ratio: 0.68. Recommended: < 0.6.' },
      { id: '②', text: 'SHAP Analysis', snippet: 'Income consistency impact: +30-50 points potential.' }
    ]
  }
];

export default function AIChatPage() {
  const { user } = useAuth();
  const { sessions, createSession } = useChat(user?.id);
  const sessionId = sessions?.[0]?.id;
  
  // Create a session if one doesn't exist
  useEffect(() => {
    if (user?.id && sessions && sessions.length === 0) {
      createSession();
    }
  }, [user?.id, sessions, createSession]);

  const { messages: historyMessages, isLoadingMessages } = useChatMessages(sessionId);
  const { messages: wsMessages, sendMessage, isConnected } = useChatWebSocket(sessionId);

  // Combine REST history and WS messages
  const allMessages = [...(historyMessages || []), ...wsMessages];

  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showContext, setShowContext] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
    setInputText(e.target.value);
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    
    sendMessage(inputText.trim());
    setInputText('');
    setIsTyping(true);
    
    // Reset textarea height
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
    }
    
    // Stop typing after a bit assuming WS will reply fast
    setTimeout(() => {
      setIsTyping(false);
    }, 1500);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSuggestedClick = (q: string) => {
    setInputText(q);
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const MessageBubble = ({ msg }: { msg: any }) => {
    const isUser = msg.sender === 'user';
    return (
      <motion.div 
        initial={{ opacity: 0, y: 15, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className={`flex ${isUser ? 'justify-end' : 'justify-start'} w-full`}
      >
        <div className={`flex flex-col gap-2 max-w-[90%] md:max-w-2xl ${isUser ? 'items-end' : 'items-start'}`}>
          {!isUser && (
            <div className="flex items-center gap-2 mb-1 pl-1">
              <div className="w-7 h-7 rounded-lg border border-cs-border flex items-center justify-center bg-[#111827] shadow-inner overflow-hidden relative">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(124,58,237,0.3)_0%,transparent_70%)]" />
                <AIOrb />
              </div>
              <span className="text-xs font-bold text-cs-text-muted uppercase tracking-widest">CreditSight+ AI</span>
            </div>
          )}
          
          <div className={`p-4 md:p-5 rounded-[20px] text-[15px] leading-relaxed shadow-sm
            ${isUser 
              ? 'gradient-bg text-white rounded-tr-sm shadow-[0_5px_20px_rgba(6,182,212,0.15)]' 
              : 'glass-card border-cs-border bg-[#0B0F19]/90 text-cs-text-secondary rounded-tl-sm font-medium border-l-[3px] border-l-cs-violet'
            }`}
          >
            {msg.text}
          </div>

          {!isUser && msg.citations && msg.citations.length > 0 && (
            <div className="flex flex-col gap-2 mt-1.5 pl-2">
              <span className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest">Sources:</span>
              <div className="flex flex-wrap gap-2">
                {msg.citations.map((cite: any, i: number) => (
                  <div key={i} className="group relative">
                    <button className="flex items-center gap-1.5 text-[11px] font-bold text-cs-cyan bg-cs-cyan/5 border border-cs-cyan/20 px-3 py-1.5 rounded-lg hover:bg-cs-cyan/10 transition-colors shadow-sm">
                      <span className="opacity-70">{cite.id}</span>
                      {cite.text}
                    </button>
                    {/* Tooltip for snippet */}
                    <div className="absolute bottom-full left-0 mb-3 w-72 p-4 rounded-xl glass-card border-cs-border bg-[#111827] text-sm text-white opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 shadow-[0_10px_40px_rgba(0,0,0,0.8)] pointer-events-none translate-y-2 group-hover:translate-y-0">
                      <p className="font-medium text-cs-text-secondary leading-snug">{cite.snippet}</p>
                      <div className="absolute -bottom-1.5 left-6 w-3 h-3 bg-[#111827] border-b border-r border-cs-border rotate-45" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    );
  };

  const TypingIndicator = () => (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start w-full">
      <div className="flex flex-col gap-2 items-start">
        <div className="flex items-center gap-2 mb-1 pl-1">
          <div className="w-7 h-7 rounded-lg border border-cs-border flex items-center justify-center bg-[#111827] shadow-inner overflow-hidden relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.3)_0%,transparent_70%)]" />
            <AIOrb />
          </div>
          <span className="text-xs font-bold text-cs-text-muted uppercase tracking-widest">CreditSight+ AI</span>
        </div>
        <div className="glass-card border-cs-border bg-[#0B0F19]/90 border-l-[3px] border-l-cs-cyan px-5 py-4 rounded-[20px] rounded-tl-sm shadow-sm flex items-center gap-2 h-14">
          <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} className="w-1.5 h-1.5 bg-cs-cyan rounded-full shadow-glow-cyan" />
          <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.15 }} className="w-1.5 h-1.5 bg-cs-cyan rounded-full shadow-glow-cyan" />
          <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.3 }} className="w-1.5 h-1.5 bg-cs-cyan rounded-full shadow-glow-cyan" />
        </div>
      </div>
    </motion.div>
  );

  return (
    <div className="flex h-[calc(100vh-64px)] w-[calc(100%+48px)] -m-6 bg-[#080C14]">
      
      {/* Center Chat Area */}
      <div className="flex-1 flex flex-col h-full relative border-r border-cs-border/50">
        
        {/* Header */}
        <div className="glass-card border-b border-cs-border bg-[#0B0F19]/90 backdrop-blur-xl p-4 md:px-6 flex items-center justify-between shrink-0 relative z-20 rounded-none border-x-0 border-t-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl border border-cs-border flex items-center justify-center bg-[#111827] shadow-inner relative overflow-hidden shrink-0">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.2)_0%,transparent_70%)]" />
              <AIOrb />
            </div>
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white font-space-grotesk tracking-tight leading-none pt-1">CreditSight+ Assistant</h2>
                <span className="text-[9px] font-bold bg-[#1A2235] text-white border border-cs-border px-2 py-0.5 rounded uppercase tracking-widest shadow-sm">AI</span>
              </div>
              <div className="flex items-center gap-1.5 mt-1">
                <div className="w-2 h-2 rounded-full bg-cs-green shadow-[0_0_8px_#10B981] animate-pulse" />
                <span className="text-[10px] font-bold text-cs-green uppercase tracking-widest">Online & Ready</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button className="text-cs-text-muted hover:text-white transition-colors p-2 rounded-lg hover:bg-[#151B2B] hidden md:block">
              <Info size={18} />
            </button>
            <button 
              onClick={() => setShowContext(!showContext)}
              className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest bg-[#151B2B] border border-cs-border text-cs-text-secondary hover:text-white px-4 py-2.5 rounded-xl hover:bg-[#1A2235] hover:border-cs-text-muted transition-all shadow-sm"
            >
              {showContext ? <><PanelRightClose size={16} /> <span className="hidden md:inline">Hide Context</span></> : <><PanelRightOpen size={16} /> <span className="hidden md:inline">Show Context</span></>}
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 flex flex-col gap-8 pb-40 hide-scrollbar bg-[radial-gradient(ellipse_at_top_right,rgba(124,58,237,0.03)_0%,transparent_50%)]">
          <AnimatePresence initial={false}>
            {allMessages.map((msg: any) => (
              <MessageBubble key={msg.id} msg={msg} />
            ))}
            {isTyping && <TypingIndicator key="typing" />}
          </AnimatePresence>
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="absolute bottom-0 left-0 w-full p-4 lg:p-6 bg-gradient-to-t from-[#080C14] via-[#080C14]/90 to-transparent pointer-events-none z-30">
          <div className="w-full max-w-4xl mx-auto pointer-events-auto">
            <div className="glass-card-elevated border border-cs-border bg-[#111827]/90 backdrop-blur-2xl p-2.5 pl-4 rounded-2xl flex items-end gap-3 shadow-[0_10px_40px_rgba(0,0,0,0.5)] focus-within:border-cs-cyan/50 focus-within:shadow-[0_10px_40px_rgba(6,182,212,0.1)] transition-all">
              <div className="flex items-center gap-1 pb-1">
                <button className="p-2.5 text-cs-text-muted hover:text-white transition-colors rounded-xl hover:bg-[#1A2235]">
                  <Paperclip size={18} />
                </button>
                <button className="p-2.5 text-cs-text-muted hover:text-white transition-colors rounded-xl hover:bg-[#1A2235] hidden sm:block">
                  <ImageIcon size={18} />
                </button>
              </div>
              <textarea
                ref={inputRef}
                value={inputText}
                onChange={handleInput}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything about your credit score, documents, or improvement tips..."
                className="flex-1 bg-transparent border-none text-white text-[15px] font-medium placeholder:text-cs-text-muted resize-none focus:outline-none focus:ring-0 py-3 min-h-[48px] max-h-[120px] hide-scrollbar"
                rows={1}
              />
              <button 
                onClick={handleSend}
                disabled={!inputText.trim() || isTyping}
                className="w-12 h-12 rounded-xl gradient-bg flex items-center justify-center text-white shrink-0 shadow-md hover:shadow-glow-cyan transition-all disabled:opacity-50 disabled:grayscale mb-0.5"
              >
                <SendHorizonal size={20} className={inputText.trim() ? "translate-x-[-1px]" : ""} />
              </button>
            </div>
            <p className="text-center text-[10px] text-cs-text-muted font-bold uppercase tracking-widest mt-3.5 opacity-70">
              AI responses are grounded in your uploaded documents only.
            </p>
          </div>
        </div>

      </div>

      {/* Right Context Panel */}
      <AnimatePresence>
        {showContext && (
          <motion.div 
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 340, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="h-full bg-[#0B0F19]/60 flex flex-col shrink-0 overflow-hidden relative z-10 hidden lg:flex"
          >
            <div className="w-[340px] h-full flex flex-col p-6 overflow-y-auto hide-scrollbar">
              <h3 className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest mb-6">Your Active Context</h3>
              
              {/* Score mini card */}
              <div className="glass-card p-5 rounded-2xl border border-cs-border bg-[#111827]/60 mb-6 flex items-center gap-5 shadow-sm">
                <div className="w-[60px] h-[60px] shrink-0 relative flex items-center justify-center">
                  <ScoreGauge score={742} size="sm" animated={true} showLabel={false} showDelta={false} />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-2xl font-black text-white font-space-grotesk tracking-tight">742 <span className="text-xs text-cs-text-muted font-inter font-bold">/ 900</span></span>
                  <span className="text-[10px] font-bold text-cs-green uppercase tracking-widest shadow-glow-green">Very Good</span>
                </div>
              </div>

              {/* Documents */}
              <h4 className="text-[10px] font-bold text-white uppercase tracking-widest mb-3 border-b border-cs-border pb-2">Documents Indexed</h4>
              <div className="flex flex-col gap-2 mb-8">
                {['UPI Statement Jun 2025', 'Electricity Bill May 2025', 'Swiggy Earnings May 2025'].map((doc, i) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-xl border border-cs-border bg-[#111827]/80 shadow-sm group hover:border-cs-cyan/30 transition-colors">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="p-1.5 bg-cs-cyan/10 rounded-md shrink-0">
                        <FileText size={14} className="text-cs-cyan" />
                      </div>
                      <span className="text-[11px] font-bold text-cs-text-secondary truncate">{doc}</span>
                    </div>
                    <span className="text-[9px] font-bold text-cs-green bg-cs-green/10 px-2 py-1 rounded flex items-center gap-1 uppercase tracking-widest shrink-0 border border-cs-green/20">✓ Indexed</span>
                  </div>
                ))}
              </div>

              {/* Active Session */}
              <div className="glass-card bg-cs-green/5 border-cs-green/20 p-5 rounded-2xl flex items-start gap-3 mb-8 shadow-sm">
                <ShieldCheck size={20} className="text-cs-green shrink-0 mt-0.5" />
                <div className="flex flex-col gap-1.5">
                  <span className="text-[10px] font-bold text-cs-text-muted uppercase tracking-widest">Session ID: AI-88X29Q</span>
                  <span className="text-[11px] text-cs-text-secondary font-semibold leading-relaxed">The AI can only access <span className="text-white">YOUR</span> specific documents. No shared data.</span>
                </div>
              </div>

              {/* Suggested */}
              <h4 className="text-[10px] font-bold text-white uppercase tracking-widest mb-3 border-b border-cs-border pb-2 mt-auto">Suggested Questions</h4>
              <div className="flex flex-col gap-2">
                {[
                  "Why is my income consistency score low?",
                  "What would improve my score the most?",
                  "Explain my UPI statement analysis",
                  "What's my expense-to-income ratio?"
                ].map((q, i) => (
                  <button 
                    key={i} 
                    onClick={() => handleSuggestedClick(q)}
                    className="text-left p-3.5 rounded-xl border border-cs-border bg-[#111827]/80 hover:bg-[#1A2235] hover:border-cs-violet/30 transition-all text-xs font-semibold text-cs-text-secondary hover:text-white flex items-center justify-between group shadow-sm"
                  >
                    <span className="truncate pr-4">{q}</span>
                    <ChevronRight size={14} className="text-cs-text-muted group-hover:text-cs-violet-light transition-colors shrink-0" />
                  </button>
                ))}
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
