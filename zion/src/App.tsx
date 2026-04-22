/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Mic, MessageSquare, Image as ImageIcon, Sparkles, Github, Menu, X, Settings } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import LiveSession from "./components/LiveSession";
import ChatSession from "./components/ChatSession";
import ImageGen from "./components/ImageGen";
import { cn } from "./lib/utils";
import { getStoredApiKey, setStoredApiKey, isStandalone } from "./lib/api-key";

type Tab = "live" | "chat" | "image";

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>("live");
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [tempKey, setTempKey] = useState("");

  const tabs = [
    { id: "live", label: "Live Voice & Video", icon: Mic, color: "text-slate-200", bg: "bg-white/10" },
    { id: "chat", label: "Intelligent Chat", icon: MessageSquare, color: "text-slate-200", bg: "bg-white/10" },
    { id: "image", label: "Image Studio", icon: ImageIcon, color: "text-slate-200", bg: "bg-white/10" },
  ] as const;

  return (
    <div className="flex h-screen bg-black text-slate-100 font-sans selection:bg-amber-500/30 overflow-hidden relative">
      {/* Global Cinematic Background */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <img 
          src="https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?q=80&w=2072&auto=format&fit=crop" 
          alt="Space Background" 
          className="w-full h-full object-cover opacity-50 mix-blend-screen scale-110"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-tr from-black via-black/40 to-black opacity-80" />
        
        {/* Radiant Cosmic Starburst Effect */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-amber-500/15 rounded-full blur-[140px] animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-white/10 rounded-full blur-[100px]" />
        
        {/* Glow rays simulation */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full opacity-30">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1px] h-[200%] bg-gradient-to-b from-transparent via-amber-400 to-transparent rotate-[30deg]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1px] h-[200%] bg-gradient-to-b from-transparent via-amber-400 to-transparent -rotate-[30deg]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1px] h-[200%] bg-gradient-to-b from-transparent via-amber-400 to-transparent rotate-[90deg]" />
        </div>
      </div>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 300 : 80 }}
        className="bg-black/40 backdrop-blur-2xl border-r border-white/10 flex flex-col z-50 relative"
      >
        <div className="p-6 flex items-center justify-between">
          <AnimatePresence mode="wait">
            {isSidebarOpen ? (
              <motion.div
                key="logo-full"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-[#121212] flex items-center justify-center shadow-lg shadow-black/50 overflow-hidden">
                  <svg viewBox="0 0 200 200" className="w-full h-full">
                    <rect width="200" height="200" fill="#121212" />
                    <g stroke="#FFFFFF" strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="50" cy="50" r="14" fill="#FFFFFF" stroke="none" />
                      <path d="M 50 50 L 150 50 L 85 135" />
                      <circle cx="150" cy="150" r="14" fill="#FFFFFF" stroke="none" />
                      <path d="M 150 150 L 50 150 L 115 65" />
                    </g>
                  </svg>
                </div>
                <span className="font-bold text-xl tracking-tight text-white">ZION</span>
              </motion.div>
            ) : (
              <motion.div
                key="logo-mini"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-10 h-10 rounded-xl bg-[#121212] flex items-center justify-center mx-auto overflow-hidden"
              >
                <svg viewBox="0 0 200 200" className="w-full h-full">
                  <rect width="200" height="200" fill="#121212" />
                  <g stroke="#FFFFFF" strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="50" cy="50" r="14" fill="#FFFFFF" stroke="none" />
                    <path d="M 50 50 L 150 50 L 85 135" />
                    <circle cx="150" cy="150" r="14" fill="#FFFFFF" stroke="none" />
                    <path d="M 150 150 L 50 150 L 115 65" />
                  </g>
                </svg>
              </motion.div>
            )}
          </AnimatePresence>
          
          {isSidebarOpen && (
            <button 
              onClick={() => setIsSidebarOpen(false)}
              className="p-2 hover:bg-slate-800 rounded-lg text-slate-500 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {!isSidebarOpen && (
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="mx-auto p-3 hover:bg-slate-800 rounded-xl text-slate-500 transition-colors mb-4"
          >
            <Menu className="w-6 h-6" />
          </button>
        )}

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "w-full flex items-center gap-4 p-4 rounded-2xl transition-all group relative",
                activeTab === tab.id 
                  ? "bg-black/60 backdrop-blur-md border border-white/10 text-white shadow-xl" 
                  : "text-slate-500 hover:bg-white/5 hover:text-slate-300"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center transition-colors shrink-0",
                activeTab === tab.id ? tab.bg : "bg-white/5 group-hover:bg-white/10"
              )}>
                <tab.icon className={cn("w-5 h-5", activeTab === tab.id ? "text-white" : "text-slate-500")} />
              </div>
              
              {isSidebarOpen && (
                <span className="font-semibold whitespace-nowrap">{tab.label}</span>
              )}
              
              {activeTab === tab.id && (
                <motion.div
                  layoutId="active-pill"
                  className="absolute left-0 w-1 h-8 bg-white/40 rounded-r-full"
                />
              )}
            </button>
          ))}

          {/* Settings button removed to prevent security issues in preview */}
        </nav>

        <div className="p-6 border-t border-slate-800">
          <div className={cn("flex items-center gap-4", !isSidebarOpen && "justify-center")}>
            <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
              <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shadow-lg shadow-emerald-500/50" />
            </div>
            {isSidebarOpen && (
              <div className="flex flex-col">
                <span className="text-sm font-bold text-white">System Online</span>
                <span className="text-xs text-slate-500">Zion 3.1 Live API</span>
              </div>
            )}
          </div>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-hidden flex flex-col z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="flex-1 h-full"
          >
            {activeTab === "live" && <LiveSession />}
            {activeTab === "chat" && <ChatSession />}
            {activeTab === "image" && <ImageGen />}
          </motion.div>
        </AnimatePresence>
      </main>
      {/* Modals */}
      <AnimatePresence>
        {showKeyModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-zinc-900 border border-white/10 p-8 rounded-3xl max-w-md w-full shadow-2xl"
            >
              <h3 className="text-xl font-bold mb-2">Configurar Zion</h3>
              <p className="text-slate-400 text-sm mb-6">
                Insira sua Gemini API Key para usar a Zion fora do AI Studio. 
                Sua chave é salva apenas localmente no seu navegador.
              </p>
              
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">
                    Gemini API Key
                  </label>
                  <input
                    type="password"
                    value={tempKey}
                    onChange={(e) => setTempKey(e.target.value)}
                    placeholder="AIza..."
                    className="w-full bg-black border border-white/10 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-white/20 transition-all"
                  />
                </div>
                
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setShowKeyModal(false)}
                    className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 font-bold transition-all"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={() => {
                      setStoredApiKey(tempKey);
                      setShowKeyModal(false);
                      window.location.reload();
                    }}
                    className="flex-1 py-3 rounded-xl bg-white text-black hover:bg-slate-200 font-bold transition-all"
                  >
                    Salvar
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
