import React, { useState } from 'react';
import { AlertCircle, Send, User, Bot } from 'lucide-react';
import axios from 'axios';
type ChatMessage = { role: 'user' | 'assistant'; content: string; fallback?: boolean };
const API_URL = import.meta.env.VITE_API_URL || '';
const initialMessage: ChatMessage = { role: 'assistant', content: "Hi, I'm your health information assistant. Tell me what's concerning you, and I'll share general information and help you think about next steps. I can't diagnose or replace care from a healthcare professional." };
const SymptomChecker = () => {
  const [input, setInput] = useState(''); const [messages, setMessages] = useState<ChatMessage[]>([initialMessage]); const [loading, setLoading] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); const text = input.trim(); if (!text || loading) return;
    const conversation = [...messages, { role: 'user' as const, content: text }]; setMessages(conversation); setInput(''); setLoading(true);
    try { const response = await axios.post(`${API_URL}/api/chat`, { messages: conversation.slice(-20).map(({ role, content }) => ({ role, content })) }); setMessages(c => [...c, { role: 'assistant', content: response.data.reply, fallback: response.data.fallback }]); }
    catch { setMessages(c => [...c, { role: 'assistant', content: "I'm sorry, I can't connect to the assistant right now. Please try again later. If you think you may be having a medical emergency, call your local emergency number or go to the nearest emergency department.", fallback: true }]); }
    finally { setLoading(false); }
  };
  return <div className="max-w-2xl mx-auto"><h1 className="text-3xl font-bold mb-4">Talk to the Health Assistant</h1><div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6"><div className="flex"><AlertCircle className="h-6 w-6 text-yellow-500 mr-2 shrink-0"/><p className="text-sm text-yellow-800">This assistant provides general health information, not a diagnosis or substitute for professional medical advice. For emergencies, contact local emergency services immediately.</p></div></div>
  <section aria-live="polite" className="bg-white p-4 sm:p-6 rounded-lg shadow-md min-h-72 max-h-[60vh] overflow-y-auto space-y-4">{messages.map((m,i)=><div key={i} className={`flex gap-3 ${m.role==='user'?'justify-end':'justify-start'}`}>{m.role==='assistant'&&<Bot className="h-6 w-6 text-blue-600 shrink-0 mt-1"/>}<div className={`max-w-[85%] rounded-lg px-4 py-3 ${m.role==='user'?'bg-blue-600 text-white':'bg-gray-100 text-gray-800'}`}><p className="whitespace-pre-wrap">{m.content}</p>{m.fallback&&<p className="mt-2 text-xs font-medium">AI is unavailable — showing the safety fallback.</p>}</div>{m.role==='user'&&<User className="h-6 w-6 text-gray-500 shrink-0 mt-1"/>}</div>)}{loading&&<p className="text-sm text-gray-500" role="status">Preparing a response…</p>}</section>
  <form onSubmit={handleSubmit} className="mt-4 flex gap-2"><label className="sr-only" htmlFor="patient-message">Your message</label><textarea id="patient-message" value={input} onChange={e=>setInput(e.target.value)} className="flex-1 p-3 border border-gray-300 rounded-md resize-y" rows={2} maxLength={4000} placeholder="Describe what you'd like help with…" required disabled={loading}/><button type="submit" disabled={loading||!input.trim()} aria-label="Send message" className="self-end bg-blue-600 text-white p-3 rounded-md disabled:opacity-50"><Send className="h-5 w-5"/></button></form></div>;
}; export default SymptomChecker;
