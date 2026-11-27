import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Bot, Send, ArrowLeft, Copy, AlertCircle } from 'lucide-react'
import api from '@/services/api'

interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  time: string
}

export default function AIChat() {
  const navigate = useNavigate()
  const location = useLocation()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }

  useEffect(() => { scrollToBottom() }, [messages])

  const addMessage = (role: ChatMessage['role'], content: string) => {
    const msg: ChatMessage = {
      id: crypto.randomUUID(),
      role,
      content,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setMessages((prev) => [...prev, msg])
  }

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim()) return
    setError('')
    const userMsg = input.trim()
    setInput('')
    addMessage('user', userMsg)

    try {
      setSending(true)
      const res = await api.post('/ai/chat', { message: userMsg })
      addMessage('assistant', res.data.reply || 'I could not generate a response.')
    } catch (err: unknown) {
      const detail = (err as any)?.response?.data?.detail || 'Failed to get a response from the AI assistant.'
      setError(detail)
      addMessage('assistant', `Sorry, I couldn't answer that right now. ${detail}`)
    } finally {
      setSending(false)
    }
  }

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const welcome = `Hello! I'm the ADCS AI assistant. I can help you with:

- Registration, email verification, and login
- Staff account approvals and institutional processes
- Compliance, attendance, and assessment tracking
- Student risk scores and early warnings
- Profiles, settings, notifications, and support
- Roles and institution-level questions

What would you like to know?`

  useEffect(() => {
    if (messages.length === 0) addMessage('assistant', welcome)
  }, [])

  const fromDashboard = location.pathname.startsWith('/dashboard')

  return (
    <div className="min-h-screen bg-navy-950 p-4 sm:p-6 lg:p-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-2 mb-6">
          {fromDashboard && (
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white" onClick={() => navigate(-1)}>
              <ArrowLeft size={16} /> Back to dashboard
            </Link>
          )}
          {!fromDashboard && (
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white">
              <ArrowLeft size={16} /> Back to home
            </Link>
          )}
        </div>

        <div className="adcs-card rounded-2xl border border-slate-700 bg-white/5 p-6 shadow-2xl min-h-[70vh] flex flex-col">
          <div className="flex items-center gap-2 mb-6">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary-600/20 text-primary-400">
              <Bot size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">AI Assistant</h1>
              <p className="text-xs text-slate-400">Ask about ADCS features, compliance, and your records</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200/50 bg-red-500/10 p-3 text-sm text-red-300">
              <AlertCircle size={16} className="mr-2" /> {error}
            </div>
          )}

          <div className="flex-1 overflow-y-auto space-y-4 pb-4" ref={scrollRef}>
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                    m.role === 'user'
                      ? 'bg-primary-600 text-white'
                      : 'bg-slate-800/50 border border-slate-700 text-slate-200'
                  }`}
                >
                  <div className="flex items-baseline gap-1 mb-1">
                    <span className={m.role === 'user' ? 'text-primary-200' : 'text-slate-400'}>{m.role === 'user' ? 'You' : 'ADCS AI'}</span>
                    <span className="text-[10px] opacity-60">{m.time}</span>
                  </div>
                  <div className="whitespace-pre-wrap">{m.content}</div>
                  {m.role === 'assistant' && (
                    <button
                      key={m.id + '-copy'}
                      onClick={() => copyText(m.content)}
                      className="mt-2 inline-flex items-center gap-1 text-[10px] text-primary-400 hover:text-primary-300"
                      title="Copy"
                    >
                      <Copy size={12} /> Copy
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={sendMessage} className="mt-4 flex gap-2 border-t border-slate-700/50 pt-4">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me about ADCS…"
              className="flex-1 min-h-[44px] rounded-xl border border-slate-700 bg-slate-900/50 px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500/50 resize-none"
              disabled={sending}
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="inline-flex items-center gap-1 rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-primary-500 transition"
            >
              {sending ? <Bot size={16} className="animate-spin" /> : <Send size={16} />} {sending ? 'Sending…' : 'Send'}
            </button>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-slate-500">
          AI responses are generated from ADCS help topics and your role. For account-specific actions, visit the relevant dashboard pages.
        </p>
      </div>
    </div>
  )
}
