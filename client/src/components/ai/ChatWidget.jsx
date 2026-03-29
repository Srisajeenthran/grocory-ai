import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import GlassCard from '../ui/GlassCard';
import { useAIChat } from '../../hooks/useAIChat';

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hi! I am your AI Grocery Assistant. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const { sendMessage, loading } = useAIChat();

  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    const userMessage = input;
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setInput('');
    
    const reply = await sendMessage(userMessage, {
        page: window.location.pathname,
    });
    
    setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
  };

  return (
    <div className="fixed bottom-8 right-8 z-[100]">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="mb-4 w-[400px] h-[500px]"
          >
            <GlassCard className="h-full flex flex-col p-4 shadow-2xl border-blue-500/20">
              <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                     <Sparkles size={16} className="text-white" />
                   </div>
                   <div>
                     <h3 className="font-bold">Grocory AI</h3>
                     <p className="text-[10px] text-blue-400">Online & Ready</p>
                   </div>
                </div>
                <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400">
                  <X size={20} />
                </button>
              </div>

              <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                {messages.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] px-4 py-2 rounded-2xl text-sm ${
                      m.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-tr-none' 
                      : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700'
                    }`}>
                      {m.content}
                    </div>
                  </div>
                ))}
                {loading && (
                    <div className="flex justify-start">
                        <div className="bg-slate-800 text-slate-400 px-4 py-2 rounded-2xl rounded-tl-none border border-slate-700 flex items-center gap-2 italic text-xs">
                            <Loader2 size={14} className="animate-spin" /> Thinking...
                        </div>
                    </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-slate-800 flex gap-2">
                <input 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask me anything..."
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-blue-500 transition-all"
                />
                <button onClick={handleSend} className="p-2 bg-blue-600 hover:bg-blue-500 rounded-xl text-white transition-all">
                  <Send size={20} />
                </button>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-16 h-16 bg-blue-600 hover:bg-blue-500 rounded-2xl flex items-center justify-center shadow-2xl shadow-blue-500/40 text-white transition-all transform hover:scale-110 active:scale-95"
      >
        <MessageCircle size={32} />
      </button>
    </div>
  );
};

export default ChatWidget;
