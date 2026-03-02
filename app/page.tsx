'use client'

import React, { useState, useCallback } from 'react'
import { RiBellLine, RiSettings4Line } from 'react-icons/ri'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

import Sidebar, { type ViewType } from './sections/Sidebar'
import Dashboard from './sections/Dashboard'
import ChatSection from './sections/ChatSection'
import AlertsSection from './sections/AlertsSection'
import HistorySection from './sections/HistorySection'

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] text-slate-800">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Algo salio mal</h2>
            <p className="text-slate-500 mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-[#1e3a5f] text-white rounded-md text-sm hover:bg-[#2a4f7f] transition-colors"
            >
              Intentar de nuevo
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

const AGENTS_INFO = [
  { name: 'Coordinador CONTABOT', id: '69a57f31...f9f6', purpose: 'Agente principal que coordina y enruta consultas' },
  { name: 'Agente Tributario', id: '69a57f19...da13', purpose: 'Calculos de impuestos, IVA, retencion, renta' },
  { name: 'Agente Contabilidad', id: '69a57f19...7655', purpose: 'Registros contables y facturacion electronica' },
  { name: 'Agente Nomina y RRHH', id: '69a57f1a...da15', purpose: 'Liquidacion de nomina y prestaciones sociales' },
  { name: 'Agente Inventarios', id: '69a57f1a...da17', purpose: 'Control de inventarios y costos' },
  { name: 'Agente Analitica', id: '69a57f1a...f9f4', purpose: 'Proyecciones y analisis financiero' },
]

const VIEW_TITLES: Record<ViewType, string> = {
  dashboard: 'Panel de Control',
  chat: 'Chat Contable',
  alerts: 'Alertas y Calendario',
  history: 'Historial de Consultas',
}

export default function Page() {
  const [activeView, setActiveView] = useState<ViewType>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [useSampleData, setUseSampleData] = useState(false)
  const [chatPrefill, setChatPrefill] = useState<string | null>(null)
  const [activeAgentModule, setActiveAgentModule] = useState('')
  const [showAgentInfo, setShowAgentInfo] = useState(false)

  const handleNavigateToChat = useCallback((prefill?: string) => {
    if (prefill) setChatPrefill(prefill)
    setActiveView('chat')
  }, [])

  const handleNavigateToAlerts = useCallback(() => {
    setActiveView('alerts')
  }, [])

  const handlePrefillConsumed = useCallback(() => {
    setChatPrefill(null)
  }, [])

  const handleActiveModule = useCallback((mod: string) => {
    setActiveAgentModule(mod)
  }, [])

  return (
    <ErrorBoundary>
      <div className="h-screen flex bg-[#f8fafc] text-slate-800 overflow-hidden">
        <Sidebar
          activeView={activeView}
          onNavigate={setActiveView}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(prev => !prev)}
          activeAgentModule={activeAgentModule}
        />

        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 border-b border-slate-200 bg-white flex items-center justify-between px-6 shrink-0">
            <div className="flex items-center gap-3">
              <h2 className="text-sm font-semibold text-slate-800">{VIEW_TITLES[activeView]}</h2>
              {activeAgentModule && activeView === 'chat' && (
                <Badge className="bg-emerald-100 text-emerald-700 text-[10px]">
                  {activeAgentModule}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch
                  id="sample-toggle"
                  checked={useSampleData}
                  onCheckedChange={setUseSampleData}
                />
                <Label htmlFor="sample-toggle" className="text-xs text-slate-500 cursor-pointer select-none">
                  Sample Data
                </Label>
              </div>
              <Separator orientation="vertical" className="h-5" />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowAgentInfo(!showAgentInfo)}
                className="text-slate-400 hover:text-slate-600 relative"
              >
                <RiSettings4Line className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setActiveView('alerts')}
                className="text-slate-400 hover:text-slate-600 relative"
              >
                <RiBellLine className="h-4 w-4" />
                {useSampleData && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
                )}
              </Button>
            </div>
          </header>

          <div className="flex-1 flex overflow-hidden relative">
            {activeView === 'dashboard' && (
              <Dashboard
                onNavigateToChat={handleNavigateToChat}
                onNavigateToAlerts={handleNavigateToAlerts}
                useSampleData={useSampleData}
              />
            )}
            {activeView === 'chat' && (
              <ChatSection
                prefillMessage={chatPrefill}
                onPrefillConsumed={handlePrefillConsumed}
                onActiveModule={handleActiveModule}
                useSampleData={useSampleData}
              />
            )}
            {activeView === 'alerts' && (
              <AlertsSection useSampleData={useSampleData} />
            )}
            {activeView === 'history' && (
              <HistorySection useSampleData={useSampleData} />
            )}

            {showAgentInfo && (
              <div className="absolute top-2 right-2 z-50 w-80">
                <Card className="border-slate-200 shadow-lg">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-semibold text-slate-800">Agentes del Sistema</p>
                      <button onClick={() => setShowAgentInfo(false)} className="text-xs text-slate-400 hover:text-slate-600">Cerrar</button>
                    </div>
                    <div className="space-y-2.5">
                      {AGENTS_INFO.map((agent, idx) => (
                        <div key={idx} className="flex items-start gap-2">
                          <span className={cn(
                            "w-2 h-2 rounded-full mt-1.5 shrink-0",
                            idx === 0 ? "bg-emerald-500 animate-pulse" : "bg-slate-300"
                          )} />
                          <div className="min-w-0">
                            <p className="text-xs font-medium text-slate-700">{agent.name}</p>
                            <p className="text-[10px] text-slate-400">{agent.purpose}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <Separator className="my-3" />
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      Las consultas se envian al Coordinador, quien enruta automaticamente al agente especializado segun el tipo de consulta.
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </ErrorBoundary>
  )
}
