
import React, { useState, useRef, useEffect } from 'react';
import { ProductionItem, ChatMessage } from '../types';
import { askGemini } from '../services/geminiService';

interface AIChatProps {
  data: ProductionItem[];
}

const AIChat: React.FC<AIChatProps> = ({ data }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Hello! I am your BEIS BASE Operations AI. How can I help with production today?' }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setIsTyping(true);

    try {
      const response = await askGemini(userMsg, data);
      setMessages(prev => [...prev, { role: 'model', text: response }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', text: 'Sorry, I encountered an error connecting to my logic core.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-16 h-16 bg-slate-900 text-pink-300 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 transition-all z-40 border-4 border-white"
      >
        <i className="fas fa-robot text-2xl"></i>
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-96 h-[550px] bg-white rounded-3xl shadow-2xl flex flex-col z-50 border border-pink-100 overflow-hidden animate-slideInRight">
          <div className="bg-slate-900 p-4 text-white flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-pink-500 rounded-xl flex items-center justify-center">
                <i className="fas fa-bolt text-white"></i>
              </div>
              <div>
                <h4 className="font-black text-sm uppercase tracking-tighter">BASE AI Assistant</h4>
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Online</span>
                </div>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white transition-colors">
              <i className="fas fa-chevron-down"></i>
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 p-4 overflow-y-auto space-y-4 custom-scrollbar bg-slate-50/50">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm ${
                  msg.role === 'user' 
                  ? 'bg-pink-500 text-white rounded-tr-none' 
                  : 'bg-white text-slate-700 shadow-sm border border-pink-50 rounded-tl-none leading-relaxed'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-white p-3 rounded-2xl rounded-tl-none border border-pink-50">
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 bg-pink-300 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-pink-300 rounded-full animate-bounce delay-75"></div>
                    <div className="w-1.5 h-1.5 bg-pink-300 rounded-full animate-bounce delay-150"></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="p-4 bg-white border-t border-pink-50 flex gap-2">
            <input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about efficiency or risks..."
              className="flex-1 bg-slate-50 border border-pink-100 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-400 font-medium"
            />
            <button 
              type="submit"
              disabled={isTyping}
              className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center hover:bg-pink-500 transition-colors disabled:opacity-50"
            >
              <i className="fas fa-paper-plane text-xs"></i>
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default AIChat;
