import React, { useState, useRef, useEffect } from 'react';
import GlassCard from '../components/ui/GlassCard';
import { Sparkles, Send, Loader2, Bot, User, Trash2, Cpu, Zap, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAIChat } from '../hooks/useAIChat';
import ReactMarkdown from 'react-markdown';
import ConfirmModal from '../components/ui/ConfirmModal';

const SUGGESTED_PROMPTS = [
  { icon: <Search size={16} />, text: "Find products with low stock" },
  { icon: <Zap size={16} />, text: "What's the best selling item today?" },
  { icon: <Cpu size={16} />, text: "Analyze this week's sales trends" },
];

const AIAssistant = () => {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hello! I'm **Grocory AI**, your intelligent grocery store assistant. \n\nI can help you monitor inventory, track sales trends, generate reports, or answer any questions about your shop's daily operations. How can I assist you today?" }
  ]);
  const [input, setInput] = useState('');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const { sendMessage, loading } = useAIChat();
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const handleSend = async (messageText = input) => {
    if (!messageText.trim() || loading) return;
    
    setMessages(prev => [...prev, { role: 'user', content: messageText }]);
    setInput('');
    
    const reply = await sendMessage(messageText, { page: '/ai' });
    setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
  };

  const clearChat = () => {
    setMessages([{ role: 'assistant', content: "Conversation cleared. How can I help you anew?" }]);
    setIsConfirmOpen(false);
  };

  return (
    <div className="min-h-[calc(100vh-12rem)] pb-12 flex flex-col h-[80vh] max-h-[85vh]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 shrink-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-black bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent flex items-center gap-3">
            <Sparkles className="text-blue-500" size={28} />
            AI Assistant
          </h1>
          <p className="text-slate-400 mt-1 font-medium text-sm">Powered by Gemini 2.5 Flash - Ask anything about your store.</p>
        </div>
        <button 
          onClick={() => setIsConfirmOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/20 text-slate-400 rounded-xl transition-all font-bold text-sm"
        >
          <Trash2 size={16} /> Clear Chat
        </button>
      </div>

      <GlassCard className="flex-1 flex flex-col overflow-hidden relative border-blue-500/20 shadow-[0_0_50px_rgba(59,130,246,0.05)]">
        {/* Ambient Glows */}
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-600/10 blur-[100px] rounded-full pointer-events-none" />

        {/* Chat Feed */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 custom-scrollbar z-10 w-full max-w-4xl mx-auto">
          {messages.map((m, i) => (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={i} 
              className={`flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}
            >
              {/* Avatar */}
              <div className={`w-10 h-10 shrink-0 rounded-2xl flex items-center justify-center shadow-lg ${
                m.role === 'user' 
                  ? 'bg-gradient-to-tr from-blue-600 to-blue-400 text-white' 
                  : 'bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/50 text-blue-400'
              }`}>
                {m.role === 'user' ? <User size={20} /> : <Bot size={20} />}
              </div>

              {/* Message Bubble */}
              <div className={`max-w-[85%] md:max-w-[75%] px-6 py-4 text-[15px] leading-relaxed ${
                m.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-3xl rounded-tr-sm shadow-blue-500/20 shadow-xl' 
                  : 'bg-slate-900/80 backdrop-blur-md text-slate-200 rounded-3xl rounded-tl-sm border border-slate-800/80'
              }`}>
                {m.role === 'user' ? (
                  m.content
                ) : (
                  <div className="prose prose-invert prose-p:leading-relaxed prose-pre:bg-slate-950 prose-pre:border prose-pre:border-slate-800 prose-blue max-w-none">
                    <ReactMarkdown>{m.content}</ReactMarkdown>
                  </div>
                )}
              </div>
            </motion.div>
          ))}

          {loading && (
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
               <div className="w-10 h-10 shrink-0 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/50 text-blue-400 flex items-center justify-center">
                 <Bot size={20} />
               </div>
               <div className="bg-slate-900/80 backdrop-blur-md text-slate-400 rounded-3xl rounded-tl-sm border border-slate-800/80 px-6 py-4 flex items-center gap-3">
                 <Loader2 size={16} className="animate-spin text-blue-500" />
                 <span className="text-sm font-medium italic">Gemini is analyzing store data...</span>
               </div>
             </motion.div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 md:p-6 bg-slate-950/50 backdrop-blur-xl border-t border-slate-800/50 z-10">
          <div className="max-w-4xl mx-auto flex flex-col gap-4">
            {/* Suggested Prompts - Only show if conversation is fresh */}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {SUGGESTED_PROMPTS.map((prompt, idx) => (
                  <button 
                    key={idx}
                    onClick={() => handleSend(prompt.text)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 hover:border-blue-500/50 hover:bg-blue-500/10 text-xs font-bold text-slate-300 hover:text-blue-400 transition-all active:scale-95"
                  >
                    {prompt.icon} {prompt.text}
                  </button>
                ))}
              </div>
            )}

            <div className="relative flex items-center group">
              <input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                disabled={loading}
                placeholder="Ask Grocory AI to assist you..."
                className="w-full bg-slate-900/80 border-2 border-slate-800 focus:border-blue-500 hover:border-slate-700 rounded-2xl py-4 pl-6 pr-16 text-slate-100 placeholder:text-slate-500 transition-all outline-none disabled:opacity-50 font-medium text-[15px]"
              />
              <button 
                onClick={() => handleSend()}
                disabled={!input.trim() || loading}
                className="absolute right-3 w-10 h-10 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl flex items-center justify-center transition-all shadow-lg active:scale-95"
              >
                <Send size={18} className={input.trim() && !loading ? 'translate-x-0.5 -translate-y-0.5 transition-transform' : ''} />
              </button>
            </div>
            <div className="text-center">
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Grocory AI can make mistakes. Consider verifying important metrics.</span>
            </div>
          </div>
        </div>
      </GlassCard>

      <ConfirmModal 
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={clearChat}
        title="Clear Conversation?"
        message="Are you sure you want to clear the AI Chat history? This action cannot be undone."
        confirmText="Clear Chat"
        isDestructive={true}
      />
    </div>
  );
};

export default AIAssistant;
