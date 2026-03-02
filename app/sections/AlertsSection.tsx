'use client'

import React, { useState } from 'react'
import { RiCalendarEventLine, RiAlertLine, RiFilter3Line, RiInformationLine } from 'react-icons/ri'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

interface AlertsSectionProps {
  useSampleData: boolean
}

interface FiscalDate {
  date: string
  title: string
  description: string
  module: string
  urgency: 'critica' | 'media' | 'informativa'
}

const FISCAL_CALENDAR: FiscalDate[] = [
  { date: '2026-03-10', title: 'Declaracion de IVA Bimestral', description: 'Vencimiento para declaracion y pago del IVA del bimestre enero-febrero 2026. Aplica para responsables del IVA regimen comun.', module: 'Tributario', urgency: 'critica' },
  { date: '2026-03-13', title: 'Retencion en la Fuente', description: 'Plazo maximo para declaracion y pago de retenciones en la fuente del mes de febrero 2026.', module: 'Tributario', urgency: 'critica' },
  { date: '2026-03-15', title: 'Informacion Exogena - Primer Lote', description: 'Primer grupo de contribuyentes obligados a reportar informacion exogena ante la DIAN correspondiente al ano gravable 2025.', module: 'Tributario', urgency: 'media' },
  { date: '2026-03-20', title: 'Seguridad Social - Planilla PILA', description: 'Fecha limite para el pago de aportes a seguridad social (salud, pension, ARL) y parafiscales del mes de febrero 2026.', module: 'Nomina', urgency: 'critica' },
  { date: '2026-03-25', title: 'Impuesto de Industria y Comercio', description: 'Vencimiento bimestral del ICA para contribuyentes del regimen comun en Bogota.', module: 'Tributario', urgency: 'media' },
  { date: '2026-03-31', title: 'Cierre Contable Trimestral', description: 'Fecha recomendada para conciliaciones bancarias, revision de cuentas por cobrar y pagar, ajustes contables del primer trimestre 2026.', module: 'Contabilidad', urgency: 'informativa' },
  { date: '2026-04-10', title: 'Declaracion de Renta - Grandes Contribuyentes', description: 'Primera cuota del impuesto sobre la renta para grandes contribuyentes, ano gravable 2025.', module: 'Tributario', urgency: 'critica' },
  { date: '2026-04-15', title: 'IVA Cuatrimestral', description: 'Vencimiento para responsables del IVA con periodo cuatrimestral (enero-abril 2026).', module: 'Tributario', urgency: 'media' },
  { date: '2026-04-20', title: 'Inventario Fisico Recomendado', description: 'Revision trimestral recomendada de inventarios fisicos para control y ajuste contable.', module: 'Inventarios', urgency: 'informativa' },
  { date: '2026-04-30', title: 'Actualizacion RUT', description: 'Verifique que la informacion del RUT este actualizada ante la DIAN.', module: 'Tributario', urgency: 'informativa' },
]

const URGENCY_STYLES = {
  critica: { card: 'border-red-300 bg-red-50', badge: 'bg-red-100 text-red-700 border-red-200', dot: 'bg-red-500' },
  media: { card: 'border-amber-300 bg-amber-50', badge: 'bg-amber-100 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
  informativa: { card: 'border-blue-300 bg-blue-50', badge: 'bg-blue-100 text-blue-700 border-blue-200', dot: 'bg-blue-500' },
}

const MODULE_COLORS: Record<string, string> = {
  'Tributario': 'bg-emerald-100 text-emerald-700',
  'Contabilidad': 'bg-blue-100 text-blue-700',
  'Nomina': 'bg-violet-100 text-violet-700',
  'Inventarios': 'bg-amber-100 text-amber-700',
  'Analitica': 'bg-rose-100 text-rose-700',
}

const ALL_MODULES = ['Todos', 'Tributario', 'Contabilidad', 'Nomina', 'Inventarios', 'Analitica']
const ALL_URGENCIES = ['Todas', 'critica', 'media', 'informativa']

export default function AlertsSection({ useSampleData }: AlertsSectionProps) {
  const [filterModule, setFilterModule] = useState('Todos')
  const [filterUrgency, setFilterUrgency] = useState('Todas')

  const items = useSampleData ? FISCAL_CALENDAR : []

  const filtered = items.filter(item => {
    if (filterModule !== 'Todos' && item.module !== filterModule) return false
    if (filterUrgency !== 'Todas' && item.urgency !== filterUrgency) return false
    return true
  })

  const grouped: Record<string, FiscalDate[]> = {}
  filtered.forEach(item => {
    const monthKey = item.date.slice(0, 7)
    if (!grouped[monthKey]) grouped[monthKey] = []
    grouped[monthKey].push(item)
  })

  const monthNames: Record<string, string> = {
    '2026-03': 'Marzo 2026',
    '2026-04': 'Abril 2026',
    '2026-05': 'Mayo 2026',
    '2026-06': 'Junio 2026',
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Alertas y Calendario Fiscal</h1>
        <p className="text-sm text-slate-500 mt-1">Fechas importantes y obligaciones tributarias de Colombia</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {useSampleData ? (
          <>
            <Card className="border-red-200 bg-red-50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                  <RiAlertLine className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-red-700">{items.filter(i => i.urgency === 'critica').length}</p>
                  <p className="text-xs text-red-600">Alertas Criticas</p>
                </div>
              </CardContent>
            </Card>
            <Card className="border-amber-200 bg-amber-50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                  <RiCalendarEventLine className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-amber-700">{items.filter(i => i.urgency === 'media').length}</p>
                  <p className="text-xs text-amber-600">Urgencia Media</p>
                </div>
              </CardContent>
            </Card>
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <RiInformationLine className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-blue-700">{items.filter(i => i.urgency === 'informativa').length}</p>
                  <p className="text-xs text-blue-600">Informativas</p>
                </div>
              </CardContent>
            </Card>
          </>
        ) : (
          <Card className="md:col-span-3 border-slate-200">
            <CardContent className="p-8 text-center text-slate-400">
              <RiCalendarEventLine className="h-10 w-10 mx-auto mb-2 opacity-40" />
              <p className="text-sm">Active los datos de ejemplo para ver el calendario fiscal</p>
            </CardContent>
          </Card>
        )}
      </div>

      {useSampleData && (
        <>
          <Card className="border-slate-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-2">
                  <RiFilter3Line className="h-4 w-4 text-slate-500" />
                  <span className="text-sm font-medium text-slate-600">Filtros:</span>
                </div>
                <div className="flex gap-1.5 flex-wrap">
                  {ALL_MODULES.map(mod => (
                    <button
                      key={mod}
                      onClick={() => setFilterModule(mod)}
                      className={cn(
                        "px-3 py-1 rounded-full text-xs font-medium transition-colors",
                        filterModule === mod ? "bg-[#1e3a5f] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      )}
                    >
                      {mod}
                    </button>
                  ))}
                </div>
                <Separator orientation="vertical" className="h-5 hidden md:block" />
                <div className="flex gap-1.5 flex-wrap">
                  {ALL_URGENCIES.map(urg => (
                    <button
                      key={urg}
                      onClick={() => setFilterUrgency(urg)}
                      className={cn(
                        "px-3 py-1 rounded-full text-xs font-medium transition-colors capitalize",
                        filterUrgency === urg ? "bg-[#1e3a5f] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      )}
                    >
                      {urg === 'Todas' ? 'Todas' : urg}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            {Object.keys(grouped).sort().map(monthKey => (
              <div key={monthKey}>
                <h2 className="text-lg font-semibold text-slate-700 mb-3">{monthNames[monthKey] ?? monthKey}</h2>
                <div className="space-y-3">
                  {Array.isArray(grouped[monthKey]) && grouped[monthKey].map((item, idx) => {
                    const styles = URGENCY_STYLES[item.urgency]
                    return (
                      <Card key={idx} className={cn("transition-shadow hover:shadow-md", styles.card)}>
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            <div className="text-center min-w-[50px]">
                              <p className="text-2xl font-bold text-slate-800">{item.date.split('-')[2]}</p>
                              <p className="text-[10px] uppercase tracking-wider text-slate-500">{monthNames[monthKey]?.split(' ')[0]?.slice(0, 3) ?? ''}</p>
                            </div>
                            <Separator orientation="vertical" className="h-12" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap mb-1">
                                <h3 className="font-semibold text-sm text-slate-800">{item.title}</h3>
                                <Badge className={cn("text-[10px]", styles.badge)}>{item.urgency}</Badge>
                                <Badge className={cn("text-[10px]", MODULE_COLORS[item.module] ?? 'bg-slate-100 text-slate-600')}>{item.module}</Badge>
                              </div>
                              <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
                            </div>
                            <div className={cn("w-2.5 h-2.5 rounded-full shrink-0 mt-1.5", styles.dot)} />
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })}
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="text-center py-12 text-slate-400">
                <RiFilter3Line className="h-8 w-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">No hay alertas con los filtros seleccionados</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
