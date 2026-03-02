'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { RiSendPlaneLine, RiDeleteBinLine, RiAddLine, RiLoader4Line, RiCheckboxCircleLine, RiErrorWarningLine, RiArrowDownSLine, RiArrowUpSLine, RiBookOpenLine, RiLightbulbLine, RiListCheck2 } from 'react-icons/ri'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { callAIAgent } from '@/lib/aiAgent'

const MANAGER_AGENT_ID = '69a57f313e2a21802575f9f6'

interface AgentResponseData {
  modulo?: string
  tipo_consulta?: string
  resultado?: string
  calculo_detallado?: string
  base_legal?: string
  recomendaciones?: string
  proximos_pasos?: string
}

interface ChatMessage {
  id: string
  role: 'user' | 'agent'
  content: string
  data?: AgentResponseData
  timestamp: number
  error?: boolean
}

interface Conversation {
  id: string
  title: string
  messages: ChatMessage[]
  sessionId: string
  createdAt: number
}

interface ChatSectionProps {
  prefillMessage: string | null
  onPrefillConsumed: () => void
  onActiveModule: (mod: string) => void
  useSampleData: boolean
}

const SUGGESTED = [
  'Como calculo la retencion en la fuente para servicios?',
  'Que impuestos debe pagar una SAS en Colombia?',
  'Como registro una factura electronica?',
  'Cuales son las prestaciones sociales obligatorias?',
]

const SAMPLE_MESSAGES: ChatMessage[] = [
  { id: 's1', role: 'user', content: 'Necesito calcular el IVA para este bimestre. Mis ventas gravadas fueron de $50.000.000', timestamp: Date.now() - 60000 },
  { id: 's2', role: 'agent', content: '', data: { modulo: 'Tributario', tipo_consulta: 'Calculo IVA', resultado: 'El IVA generado por ventas es de $9.500.000 (19% sobre $50.000.000). Recuerde que puede descontar el IVA pagado en sus compras (IVA descontable).', calculo_detallado: 'Base gravable: $50.000.000\nTarifa IVA: 19%\nIVA generado: $9.500.000\n\nSi tiene compras gravadas, el IVA a pagar = IVA generado - IVA descontable', base_legal: 'Articulo 468 del Estatuto Tributario - Tarifa general del IVA del 19%. Articulo 485 E.T. - IVA descontable.', recomendaciones: 'Revise sus compras gravadas del bimestre para calcular el IVA descontable. Mantenga todos los soportes de facturacion electronica.', proximos_pasos: '1. Recopilar facturas de compras del bimestre\n2. Calcular IVA descontable\n3. Preparar declaracion bimestral de IVA\n4. Presentar antes de la fecha de vencimiento segun calendario DIAN' }, timestamp: Date.now() - 30000 },
]

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-2 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-2 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-3 mb-1">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function StructuredResponse({ data }: { data: AgentResponseData }) {
  const [showCalculo, setShowCalculo] = useState(false)

  return (
    <div className="space-y-3">
      {data.modulo && (
        <div className="flex items-center gap-2">
          <Badge className="bg-[#1e3a5f] text-white text-[10px]">{data.modulo}</Badge>
          {data.tipo_consulta && <Badge variant="outline" className="text-[10px]">{data.tipo_consulta}</Badge>}
        </div>
      )}

      {data.resultado && (
        <div className="text-sm text-slate-700 leading-relaxed">
          {renderMarkdown(data.resultado)}
        </div>
      )}

      {data.calculo_detallado && (
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <button
            onClick={() => setShowCalculo(!showCalculo)}
            className="w-full flex items-center justify-between px-3 py-2 bg-slate-50 hover:bg-slate-100 transition-colors text-sm font-medium text-slate-700"
          >
            <span className="flex items-center gap-2">
              <RiListCheck2 className="h-4 w-4 text-[#1e3a5f]" />
              Calculo Detallado
            </span>
            {showCalculo ? <RiArrowUpSLine className="h-4 w-4" /> : <RiArrowDownSLine className="h-4 w-4" />}
          </button>
          {showCalculo && (
            <div className="px-3 py-2.5 text-sm text-slate-600 bg-white">
              {renderMarkdown(data.calculo_detallado)}
            </div>
          )}
        </div>
      )}

      {data.base_legal && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <p className="text-xs font-semibold text-blue-700 flex items-center gap-1.5 mb-1">
            <RiBookOpenLine className="h-3.5 w-3.5" />
            Base Legal
          </p>
          <div className="text-xs text-blue-800 leading-relaxed">{renderMarkdown(data.base_legal)}</div>
        </div>
      )}

      {data.recomendaciones && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
          <p className="text-xs font-semibold text-amber-700 flex items-center gap-1.5 mb-1">
            <RiLightbulbLine className="h-3.5 w-3.5" />
            Recomendaciones
          </p>
          <div className="text-xs text-amber-800 leading-relaxed">{renderMarkdown(data.recomendaciones)}</div>
        </div>
      )}

      {data.proximos_pasos && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
          <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1.5 mb-1">
            <RiCheckboxCircleLine className="h-3.5 w-3.5" />
            Proximos Pasos
          </p>
          <div className="text-xs text-emerald-800 leading-relaxed">{renderMarkdown(data.proximos_pasos)}</div>
        </div>
      )}
    </div>
  )
}

export default function ChatSection({ prefillMessage, onPrefillConsumed, onActiveModule, useSampleData }: ChatSectionProps) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConvId, setActiveConvId] = useState<string | null>(null)
  const [inputValue, setInputValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    try {
      const stored = localStorage.getItem('contabot_conversations')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setConversations(parsed)
          setActiveConvId(parsed[0]?.id ?? null)
          return
        }
      }
    } catch {}
    if (useSampleData) {
      const sample: Conversation = {
        id: 'sample-1',
        title: 'Calculo IVA Bimestral',
        messages: SAMPLE_MESSAGES,
        sessionId: 'sample-session',
        createdAt: Date.now(),
      }
      setConversations([sample])
      setActiveConvId('sample-1')
    }
  }, [useSampleData])

  useEffect(() => {
    if (conversations.length > 0) {
      localStorage.setItem('contabot_conversations', JSON.stringify(conversations))
    }
  }, [conversations])

  useEffect(() => {
    if (prefillMessage) {
      if (!activeConvId) createNewConversation()
      setInputValue(prefillMessage)
      onPrefillConsumed()
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [prefillMessage])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [conversations, activeConvId])

  const activeConv = conversations.find(c => c.id === activeConvId)
  const messages = activeConv?.messages ?? []

  const createNewConversation = useCallback(() => {
    const newConv: Conversation = {
      id: crypto.randomUUID ? crypto.randomUUID() : `conv-${Date.now()}`,
      title: 'Nueva Consulta',
      messages: [],
      sessionId: crypto.randomUUID ? crypto.randomUUID() : `sess-${Date.now()}`,
      createdAt: Date.now(),
    }
    setConversations(prev => [newConv, ...prev])
    setActiveConvId(newConv.id)
    setInputValue('')
    return newConv.id
  }, [])

  const handleSend = async () => {
    const msg = inputValue.trim()
    if (!msg || loading) return
    setErrorMsg(null)

    let currentConvId = activeConvId
    if (!currentConvId) {
      currentConvId = createNewConversation()
    }

    const userMsg: ChatMessage = {
      id: crypto.randomUUID ? crypto.randomUUID() : `msg-${Date.now()}`,
      role: 'user',
      content: msg,
      timestamp: Date.now(),
    }

    setConversations(prev => prev.map(c => {
      if (c.id !== currentConvId) return c
      const updated = { ...c, messages: [...c.messages, userMsg] }
      if (c.messages.length === 0) {
        updated.title = msg.length > 50 ? msg.slice(0, 50) + '...' : msg
      }
      return updated
    }))
    setInputValue('')
    setLoading(true)

    try {
      const conv = conversations.find(c => c.id === currentConvId)
      const sessionId = conv?.sessionId ?? currentConvId ?? ''
      const result = await callAIAgent(msg, MANAGER_AGENT_ID, { session_id: sessionId })

      let agentData: AgentResponseData = {}
      if (result?.success) {
        let raw = result?.response?.result
        if (typeof raw === 'string') {
          try { raw = JSON.parse(raw) } catch {}
        }
        if (raw && typeof raw === 'object') {
          agentData = raw as AgentResponseData
        }
        if (agentData.modulo) onActiveModule(agentData.modulo)
      }

      const agentMsg: ChatMessage = {
        id: crypto.randomUUID ? crypto.randomUUID() : `msg-${Date.now()}-a`,
        role: 'agent',
        content: agentData.resultado || result?.response?.message || 'Respuesta recibida.',
        data: agentData,
        timestamp: Date.now(),
        error: !result?.success,
      }

      if (!result?.success) {
        setErrorMsg(result?.error || 'Error al procesar la consulta.')
        agentMsg.content = result?.error || 'Error al procesar la consulta.'
      }

      setConversations(prev => prev.map(c => c.id === currentConvId ? { ...c, messages: [...c.messages, agentMsg] } : c))

      // Save to history for the History section
      if (result?.success && agentData) {
        try {
          const existingHistory = JSON.parse(localStorage.getItem('contabot_history') || '[]')
          const historyEntry = {
            id: agentMsg.id,
            query: msg,
            modulo: agentData.modulo || '',
            tipo_consulta: agentData.tipo_consulta || '',
            resultado: agentData.resultado || '',
            calculo_detallado: agentData.calculo_detallado || '',
            base_legal: agentData.base_legal || '',
            recomendaciones: agentData.recomendaciones || '',
            proximos_pasos: agentData.proximos_pasos || '',
            timestamp: Date.now(),
          }
          localStorage.setItem('contabot_history', JSON.stringify([historyEntry, ...existingHistory]))
        } catch {}
      }
    } catch (err) {
      setErrorMsg('Error de conexion. Intente de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  const deleteConversation = (id: string) => {
    setConversations(prev => {
      const filtered = prev.filter(c => c.id !== id)
      if (activeConvId === id) {
        setActiveConvId(filtered[0]?.id ?? null)
      }
      if (filtered.length === 0) {
        localStorage.removeItem('contabot_conversations')
      }
      return filtered
    })
  }

  return (
    <div className="flex-1 flex overflow-hidden">
      <div className="w-64 border-r border-slate-200 bg-slate-50 flex flex-col">
        <div className="p-3 border-b border-slate-200">
          <Button onClick={() => createNewConversation()} className="w-full bg-[#1e3a5f] hover:bg-[#2a4f7f] text-white text-sm" size="sm">
            <RiAddLine className="h-4 w-4 mr-1" />
            Nueva Consulta
          </Button>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {conversations.length === 0 && (
              <p className="text-xs text-slate-400 text-center p-4">Sin conversaciones</p>
            )}
            {conversations.map(conv => (
              <div
                key={conv.id}
                className={cn(
                  "group flex items-center gap-2 px-3 py-2 rounded-md cursor-pointer text-sm transition-colors",
                  activeConvId === conv.id ? "bg-[#1e3a5f]/10 text-[#1e3a5f]" : "text-slate-600 hover:bg-slate-100"
                )}
                onClick={() => setActiveConvId(conv.id)}
              >
                <span className="truncate flex-1">{conv.title}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); deleteConversation(conv.id) }}
                  className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-opacity shrink-0"
                >
                  <RiDeleteBinLine className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      <div className="flex-1 flex flex-col bg-white">
        <ScrollArea className="flex-1 p-4">
          <div className="max-w-3xl mx-auto space-y-4">
            {messages.length === 0 && !loading && (
              <div className="text-center py-16">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#1e3a5f] to-emerald-600 mx-auto mb-4 flex items-center justify-center">
                  <span className="text-white font-bold text-xl">CB</span>
                </div>
                <h3 className="text-lg font-semibold text-slate-800">Asistente Contable Inteligente</h3>
                <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">Haga cualquier consulta sobre contabilidad, tributacion, nomina, inventarios o analitica financiera para empresas colombianas.</p>
              </div>
            )}

            {messages.map(m => (
              <div key={m.id} className={cn("flex", m.role === 'user' ? "justify-end" : "justify-start")}>
                <div className={cn(
                  "max-w-[85%] rounded-xl px-4 py-3",
                  m.role === 'user'
                    ? "bg-[#1e3a5f] text-white rounded-br-sm"
                    : m.error
                      ? "bg-red-50 border border-red-200 rounded-bl-sm"
                      : "bg-white border border-slate-200 shadow-sm rounded-bl-sm"
                )}>
                  {m.role === 'agent' && m.data && Object.keys(m.data).length > 0 ? (
                    <StructuredResponse data={m.data} />
                  ) : m.role === 'agent' && m.error ? (
                    <div className="flex items-start gap-2 text-sm text-red-600">
                      <RiErrorWarningLine className="h-4 w-4 mt-0.5 shrink-0" />
                      <span>{m.content}</span>
                    </div>
                  ) : (
                    <p className="text-sm whitespace-pre-wrap">{m.content}</p>
                  )}
                  <p className={cn("text-[10px] mt-2 opacity-60", m.role === 'user' ? "text-white/60" : "text-slate-400")}>
                    {new Date(m.timestamp).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 shadow-sm rounded-xl rounded-bl-sm px-4 py-3 max-w-[85%]">
                  <div className="flex items-center gap-2 text-sm text-slate-500">
                    <RiLoader4Line className="h-4 w-4 animate-spin" />
                    <span>Procesando consulta...</span>
                  </div>
                  <div className="mt-2 space-y-2">
                    <Skeleton className="h-3 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {errorMsg && (
          <div className="mx-4 mb-2 p-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-600 flex items-center gap-2">
            <RiErrorWarningLine className="h-3.5 w-3.5 shrink-0" />
            <span>{errorMsg}</span>
            <button onClick={() => setErrorMsg(null)} className="ml-auto text-red-400 hover:text-red-600 font-medium">Cerrar</button>
          </div>
        )}

        <div className="border-t border-slate-200 p-4">
          <div className="max-w-3xl mx-auto">
            {messages.length === 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {SUGGESTED.map((s, i) => (
                  <button
                    key={i}
                    onClick={() => setInputValue(s)}
                    className="text-xs px-3 py-1.5 rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-[#1e3a5f]/30 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <Textarea
                ref={inputRef}
                placeholder="Escriba su consulta contable o tributaria..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() } }}
                className="flex-1 min-h-[44px] max-h-[120px] resize-none"
                rows={1}
              />
              <Button onClick={handleSend} disabled={!inputValue.trim() || loading} className="bg-[#1e3a5f] hover:bg-[#2a4f7f] text-white self-end h-[44px] px-4">
                {loading ? <RiLoader4Line className="h-4 w-4 animate-spin" /> : <RiSendPlaneLine className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
