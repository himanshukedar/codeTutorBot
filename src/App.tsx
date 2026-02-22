/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, BookOpen, Bug, CheckCircle, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { chatWithTutor, type Message } from './services/geminiService';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: "Namaste! Main hoon CodeTutorBot 📚. Aaj kya seekhna chahte ho? Java, Python, SQL ya kuch aur? Poocho, main help karunga! ✅"
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await chatWithTutor(messages, userMessage);
      setMessages(prev => [...prev, { role: 'model', text: response || 'Sorry, main samajh nahi paaya. Phir se try karo? 🐛' }]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { role: 'model', text: 'Oops! Kuch error aa gaya. Internet check karo ya thodi der baad try karo! 🐛' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([
      {
        role: 'model',
        text: "Namaste! Main hoon CodeTutorBot 📚. Aaj kya seekhna chahte ho? Java, Python, SQL ya kuch aur? Poocho, main help karunga! ✅"
      }
    ]);
  };

  return (
    <div className="min-h-screen bg-[#0B0F1A] flex flex-col font-sans text-slate-100 selection:bg-indigo-500/30">
      {/* Background Glows */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-indigo-500/10 blur-[120px] rounded-full" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-emerald-500/5 blur-[120px] rounded-full" />
      </div>

      {/* Header */}
      <header className="bg-slate-900/50 backdrop-blur-xl border-b border-white/5 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center shadow-indigo-500/20 shadow-xl border border-white/10">
              <Bot className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight text-white">CodeTutorBot</h1>
              <p className="text-[10px] text-slate-400 font-semibold flex items-center gap-1.5 uppercase tracking-wider">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                Live Tutor
              </p>
            </div>
          </div>
          <button 
            onClick={clearChat}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors text-slate-400 hover:text-white"
            title="Clear Chat"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 flex flex-col gap-6 overflow-y-auto pb-36 relative z-10">
        <AnimatePresence initial={false}>
          {messages.map((msg, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              className={cn(
                "flex gap-4 max-w-[90%] sm:max-w-[85%]",
                msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-1 shadow-lg border",
                msg.role === 'user' ? "bg-slate-800 border-white/5" : "bg-indigo-500/10 border-indigo-500/20"
              )}>
                {msg.role === 'user' ? <User className="w-4 h-4 text-slate-400" /> : <Bot className="w-4 h-4 text-indigo-400" />}
              </div>
              
              <div className={cn(
                "rounded-2xl px-4 py-3 shadow-xl border transition-all",
                msg.role === 'user' 
                  ? "bg-indigo-600 text-white border-white/10 rounded-tr-none shadow-indigo-900/20" 
                  : "bg-slate-900/80 backdrop-blur-sm text-slate-200 border-white/5 rounded-tl-none"
              )}>
                <div className={cn(
                  "prose prose-sm max-w-none prose-invert prose-p:leading-relaxed prose-pre:bg-black/40 prose-pre:border prose-pre:border-white/5",
                  msg.role === 'user' ? "prose-p:text-white" : "prose-p:text-slate-300"
                )}>
                  <Markdown
                    components={{
                      code({ node, inline, className, children, ...props }: any) {
                        const match = /language-(\w+)/.exec(className || '');
                        return !inline ? (
                          <div className="relative group my-3">
                            <div className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                              <span className="text-[9px] bg-white/10 backdrop-blur-md text-slate-300 px-2 py-1 rounded border border-white/10 uppercase font-mono">
                                {match ? match[1] : 'code'}
                              </span>
                            </div>
                            <pre className="bg-[#0D1117] text-slate-200 p-4 rounded-xl overflow-x-auto font-mono text-sm border border-white/5 shadow-inner">
                              <code className={className} {...props}>
                                {children}
                              </code>
                            </pre>
                          </div>
                        ) : (
                          <code className="bg-white/5 text-indigo-300 px-1.5 py-0.5 rounded font-mono text-xs font-medium border border-white/5" {...props}>
                            {children}
                          </code>
                        );
                      }
                    }}
                  >
                    {msg.text}
                  </Markdown>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isLoading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-4 mr-auto"
          >
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0 mt-1">
              <Bot className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="bg-slate-900/80 border border-white/5 rounded-2xl rounded-tl-none px-4 py-3 shadow-xl flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" />
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#0B0F1A]/80 backdrop-blur-xl border-t border-white/5 p-4 z-20">
        <div className="max-w-4xl mx-auto flex gap-3 items-end">
          <div className="flex-1 relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Poocho apna sawal... (e.g. Java mein loops kya hote hain?)"
              className="w-full bg-slate-900/50 border border-white/10 rounded-2xl px-4 py-3.5 pr-14 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/50 transition-all resize-none max-h-32 min-h-[56px] text-slate-200 placeholder:text-slate-500"
              rows={1}
            />
            <div className="absolute right-2.5 bottom-2.5">
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="p-2.5 bg-indigo-500 text-white rounded-xl hover:bg-indigo-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-500/20 active:scale-95"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
        <p className="max-w-4xl mx-auto text-[9px] text-center text-slate-500 mt-3 font-bold uppercase tracking-[0.2em]">
          CodeTutorBot • AI Programming Mentor
        </p>
      </div>

      {/* Quick Actions / Suggestions */}
      {messages.length === 1 && (
        <div className="fixed bottom-32 left-0 right-0 px-4 pointer-events-none z-10">
          <div className="max-w-4xl mx-auto flex flex-wrap gap-2 justify-center pointer-events-auto">
            {[
              { label: "Java Constructor", icon: <BookOpen className="w-3 h-3" /> },
              { label: "Python Loops", icon: <Sparkles className="w-3 h-3" /> },
              { label: "SQL Joins", icon: <CheckCircle className="w-3 h-3" /> },
              { label: "Debug my code", icon: <Bug className="w-3 h-3" /> }
            ].map((item, i) => (
              <button
                key={i}
                onClick={() => setInput(item.label)}
                className="bg-slate-900/80 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full text-xs font-semibold text-slate-400 hover:border-indigo-500/50 hover:text-indigo-400 hover:bg-indigo-500/5 transition-all shadow-lg flex items-center gap-2 group"
              >
                <span className="group-hover:scale-110 transition-transform">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
