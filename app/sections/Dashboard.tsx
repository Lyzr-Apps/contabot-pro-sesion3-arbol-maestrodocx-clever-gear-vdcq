'use client'

import React from 'react'
import { RiMoneyDollarCircleLine, RiFileList3Line, RiCalendarEventLine, RiArrowRightLine, RiSendPlaneLine, RiAlertLine, RiCalculatorLine, RiGroupLine, RiBarChartLine } from 'react-icons/ri'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

interface DashboardProps {
  onNavigateToChat: (prefill?: string) => void
  onNavigateToAlerts: () => void
  useSampleData: boolean
}

const QUICK_ACTIONS = [
  {
    label: 'Calcular IVA',
    icon: RiCalculatorLine,
    color: 'from-emerald-500 to-emerald-700',
    message: 'Necesito calcular el IVA para este bimestre. Mis ventas gravadas fueron de $50.000.000 y mis compras gravadas fueron de $30.000.000',
  },
  {
    label: 'Liquidar Nomina',
    icon: RiGroupLine,
    color: 'from-violet-500 to-violet-700',
    message: 'Necesito liquidar la nomina de un empleado con salario de $3.500.000 mensuales',
  },
  {
    label: 'Estado Financiero',
    icon: RiBarChartLine,
    color: 'from-blue-500 to-blue-700',
    message: 'Genera un resumen del estado financiero de mi empresa incluyendo activos, pasivos y patrimonio',
  },
  {
    label: 'Calendario DIAN',
    icon: RiCalendarEventLine,
    color: 'from-amber-500 to-amber-700',
    message: 'Cuales son las proximas fechas de vencimiento tributario ante la DIAN?',
  },
]

const SAMPLE_ALERTS = [
  { title: 'Declaracion de Renta', urgency: 'critica' as const, date: '2026-03-15', module: 'Tributario' },
  { title: 'Pago de Retencion en la Fuente', urgency: 'media' as const, date: '2026-03-20', module: 'Tributario' },
  { title: 'Vencimiento Facturacion Electronica', urgency: 'informativa' as const, date: '2026-03-25', module: 'Contabilidad' },
  { title: 'Liquidacion de Seguridad Social', urgency: 'critica' as const, date: '2026-03-28', module: 'Nomina' },
]

const URGENCY_STYLES = {
  critica: 'border-red-500/30 bg-red-500/5 text-red-400',
  media: 'border-amber-500/30 bg-amber-500/5 text-amber-400',
  informativa: 'border-blue-500/30 bg-blue-500/5 text-blue-400',
}

const URGENCY_BADGE = {
  critica: 'bg-red-500/20 text-red-400 border-red-500/30',
  media: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  informativa: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
}

export default function Dashboard({ onNavigateToChat, onNavigateToAlerts, useSampleData }: DashboardProps) {
  const [quickMessage, setQuickMessage] = React.useState('')

  const handleQuickSend = () => {
    if (quickMessage.trim()) {
      onNavigateToChat(quickMessage.trim())
      setQuickMessage('')
    }
  }

  const metrics = useSampleData ? [
    { label: 'Ingresos del Mes', value: '$124.500.000', icon: RiMoneyDollarCircleLine, change: '+8.2%', positive: true },
    { label: 'Impuestos Pendientes', value: '$18.720.000', icon: RiFileList3Line, change: '3 obligaciones', positive: false },
    { label: 'Proximo Vencimiento', value: '15 Mar 2026', icon: RiCalendarEventLine, change: '13 dias', positive: false },
  ] : [
    { label: 'Ingresos del Mes', value: '--', icon: RiMoneyDollarCircleLine, change: 'Sin datos', positive: true },
    { label: 'Impuestos Pendientes', value: '--', icon: RiFileList3Line, change: 'Sin datos', positive: false },
    { label: 'Proximo Vencimiento', value: '--', icon: RiCalendarEventLine, change: 'Sin datos', positive: false },
  ]

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Panel de Control</h1>
        <p className="text-sm text-slate-500 mt-1">Resumen contable y tributario de su empresa</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {metrics.map((m, idx) => {
          const Icon = m.icon
          return (
            <Card key={idx} className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{m.label}</p>
                    <p className="text-2xl font-bold text-slate-800 mt-1">{m.value}</p>
                    <p className={cn("text-xs mt-1 font-medium", m.positive ? "text-emerald-600" : "text-slate-500")}>
                      {m.change}
                    </p>
                  </div>
                  <div className="w-10 h-10 rounded-lg bg-[#1e3a5f]/10 flex items-center justify-center">
                    <Icon className="h-5 w-5 text-[#1e3a5f]" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold text-slate-800">Consulta Rapida</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Escriba su consulta contable o tributaria..."
                  value={quickMessage}
                  onChange={(e) => setQuickMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleQuickSend()}
                  className="flex-1"
                />
                <Button onClick={handleQuickSend} disabled={!quickMessage.trim()} className="bg-[#1e3a5f] hover:bg-[#2a4f7f] text-white">
                  <RiSendPlaneLine className="h-4 w-4" />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {QUICK_ACTIONS.map((action) => {
                  const Icon = action.icon
                  return (
                    <button
                      key={action.label}
                      onClick={() => onNavigateToChat(action.message)}
                      className={cn(
                        "flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-white transition-all duration-200 hover:scale-[1.02] hover:shadow-md bg-gradient-to-r",
                        action.color
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{action.label}</span>
                      <RiArrowRightLine className="h-3 w-3 ml-auto opacity-60" />
                    </button>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-semibold text-slate-800 flex items-center gap-2">
                  <RiAlertLine className="h-4 w-4 text-amber-500" />
                  Alertas Activas
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={onNavigateToAlerts} className="text-xs text-[#1e3a5f]">
                  Ver todas
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {useSampleData ? (
                <ScrollArea className="h-[240px]">
                  <div className="space-y-2.5">
                    {SAMPLE_ALERTS.map((alert, idx) => (
                      <div key={idx} className={cn("p-3 rounded-lg border text-sm", URGENCY_STYLES[alert.urgency])}>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-medium text-slate-800">{alert.title}</p>
                            <p className="text-xs text-slate-500 mt-0.5">{alert.date}</p>
                          </div>
                          <Badge className={cn("text-[10px] shrink-0", URGENCY_BADGE[alert.urgency])}>
                            {alert.urgency}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              ) : (
                <div className="text-center py-8 text-slate-400">
                  <RiAlertLine className="h-8 w-8 mx-auto mb-2 opacity-40" />
                  <p className="text-sm">Sin alertas activas</p>
                  <p className="text-xs mt-1">Active los datos de ejemplo para ver alertas</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
