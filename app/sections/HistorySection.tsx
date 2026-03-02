'use client'

import React, { useState, useEffect } from 'react'
import { RiHistoryLine, RiSearchLine, RiArrowDownSLine, RiArrowUpSLine, RiDeleteBinLine, RiFileList3Line, RiCheckboxCircleLine, RiBookOpenLine, RiLightbulbLine, RiListCheck2 } from 'react-icons/ri'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

interface HistoryEntry {
  id: string
  query: string
  modulo: string
  tipo_consulta: string
  resultado: string
  calculo_detallado: string
  base_legal: string
  recomendaciones: string
  proximos_pasos: string
  timestamp: number
}

interface HistorySectionProps {
  useSampleData: boolean
}

const SAMPLE_HISTORY: HistoryEntry[] = [
  {
    id: 'h1',
    query: 'Como calculo la retencion en la fuente para servicios?',
    modulo: 'Tributario',
    tipo_consulta: 'Calculo Retencion',
    resultado: 'La retencion en la fuente por servicios generales se aplica a la tarifa del 4% sobre el valor del pago o abono en cuenta cuando este supera los 4 UVT ($188.756 para 2026).',
    calculo_detallado: 'Base: Valor del servicio\nBase minima: 4 UVT ($188.756)\nTarifa: 4% para servicios generales\nTarifa: 6% para servicios profesionales (honorarios)\nTarifa: 11% para servicios de consultoria',
    base_legal: 'Articulo 392 del Estatuto Tributario. Decreto 1625 de 2016, articulo 1.2.4.3.1.',
    recomendaciones: 'Verifique que el prestador del servicio no sea autorretenedor. Solicite siempre copia del RUT actualizado.',
    proximos_pasos: '1. Verificar la actividad economica del prestador\n2. Determinar la tarifa aplicable\n3. Practicar la retencion al momento del pago\n4. Expedir certificado de retencion',
    timestamp: Date.now() - 86400000,
  },
  {
    id: 'h2',
    query: 'Cuales son las prestaciones sociales obligatorias de un empleado?',
    modulo: 'Nomina',
    tipo_consulta: 'Liquidacion Prestaciones',
    resultado: 'Las prestaciones sociales obligatorias en Colombia incluyen: Prima de servicios (30 dias de salario/ano), Cesantias (30 dias de salario/ano), Intereses sobre cesantias (12% anual sobre cesantias), y Vacaciones (15 dias habiles/ano).',
    calculo_detallado: 'Para un salario de $3.500.000:\n- Prima: $3.500.000 semestral\n- Cesantias: $3.500.000 anual\n- Intereses cesantias: $420.000 anual\n- Vacaciones: $1.750.000 anual',
    base_legal: 'Codigo Sustantivo del Trabajo, articulos 249, 306, 186. Ley 52 de 1975.',
    recomendaciones: 'Provisione mensualmente las prestaciones sociales para evitar impactos en flujo de caja. Las cesantias deben consignarse antes del 14 de febrero.',
    proximos_pasos: '1. Calcular la provision mensual\n2. Registrar el gasto en contabilidad\n3. Consignar cesantias en fondo antes del 14 de febrero\n4. Pagar prima en junio y diciembre',
    timestamp: Date.now() - 172800000,
  },
  {
    id: 'h3',
    query: 'Como registro una factura electronica de venta?',
    modulo: 'Contabilidad',
    tipo_consulta: 'Registro Contable',
    resultado: 'El registro contable de una factura electronica de venta implica un debito a Cuentas por Cobrar (1305) y creditos a Ingresos (4135) y a IVA por Pagar (2408), si aplica.',
    calculo_detallado: 'Ejemplo - Factura por $10.000.000 + IVA:\nDebito: 1305 Clientes $11.900.000\nCredito: 4135 Comercio $10.000.000\nCredito: 2408 IVA por pagar $1.900.000',
    base_legal: 'Decreto 2242 de 2015. Resolucion DIAN 000042 de 2020. Plan Unico de Cuentas - Decreto 2650 de 1993.',
    recomendaciones: 'Asegurese de validar la factura ante la DIAN antes de su entrega al cliente. Conserve el XML y la representacion grafica.',
    proximos_pasos: '1. Emitir factura a traves del software de facturacion\n2. Validar ante la DIAN\n3. Enviar al cliente\n4. Registrar en el libro de ventas',
    timestamp: Date.now() - 259200000,
  },
]

const MODULE_COLORS: Record<string, string> = {
  'Tributario': 'bg-emerald-100 text-emerald-700',
  'Contabilidad': 'bg-blue-100 text-blue-700',
  'Nomina': 'bg-violet-100 text-violet-700',
  'Inventarios': 'bg-amber-100 text-amber-700',
  'Analitica': 'bg-rose-100 text-rose-700',
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-xs">{line.slice(2)}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-xs">{line.replace(/^\d+\.\s/, '')}</li>
        if (!line.trim()) return <div key={i} className="h-0.5" />
        return <p key={i} className="text-xs">{line}</p>
      })}
    </div>
  )
}

export default function HistorySection({ useSampleData }: HistorySectionProps) {
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterModule, setFilterModule] = useState('Todos')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    try {
      const stored = localStorage.getItem('contabot_history')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setHistory(parsed)
          return
        }
      }
    } catch {}
    if (useSampleData) {
      setHistory(SAMPLE_HISTORY)
    }
  }, [useSampleData])

  useEffect(() => {
    if (history.length > 0) {
      localStorage.setItem('contabot_history', JSON.stringify(history))
    }
  }, [history])

  const filtered = history.filter(item => {
    if (filterModule !== 'Todos' && item.modulo !== filterModule) return false
    if (searchTerm && !item.query.toLowerCase().includes(searchTerm.toLowerCase()) && !item.resultado.toLowerCase().includes(searchTerm.toLowerCase())) return false
    return true
  })

  const deleteEntry = (id: string) => {
    setHistory(prev => {
      const updated = prev.filter(h => h.id !== id)
      if (updated.length === 0) {
        localStorage.removeItem('contabot_history')
      }
      return updated
    })
    if (expandedId === id) setExpandedId(null)
  }

  const modules = ['Todos', ...Array.from(new Set(history.map(h => h.modulo).filter(Boolean)))]

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Historial de Consultas</h1>
        <p className="text-sm text-slate-500 mt-1">Registro de todas sus consultas y respuestas del asistente contable</p>
      </div>

      <Card className="border-slate-200">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Buscar en historial..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-1.5 flex-wrap">
              {modules.map(mod => (
                <button
                  key={mod}
                  onClick={() => setFilterModule(mod)}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-medium transition-colors",
                    filterModule === mod ? "bg-[#1e3a5f] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  )}
                >
                  {mod}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <RiHistoryLine className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm font-medium">
            {history.length === 0 ? 'Sin historial de consultas' : 'No se encontraron resultados'}
          </p>
          <p className="text-xs mt-1">
            {history.length === 0 ? 'Las consultas realizadas apareceran aqui' : 'Intente con otros terminos de busqueda'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(entry => {
            const isExpanded = expandedId === entry.id
            return (
              <Card key={entry.id} className={cn("border-slate-200 transition-shadow", isExpanded && "shadow-md")}>
                <CardContent className="p-0">
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                    className="w-full text-left p-4 flex items-center gap-3 hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <Badge className={cn("text-[10px]", MODULE_COLORS[entry.modulo] ?? 'bg-slate-100 text-slate-600')}>{entry.modulo}</Badge>
                        {entry.tipo_consulta && <Badge variant="outline" className="text-[10px]">{entry.tipo_consulta}</Badge>}
                        <span className="text-[10px] text-slate-400 ml-auto shrink-0">
                          {new Date(entry.timestamp).toLocaleDateString('es-CO', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-slate-800 truncate">{entry.query}</p>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{entry.resultado}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteEntry(entry.id) }}
                        className="p-1.5 text-slate-400 hover:text-red-500 transition-colors rounded"
                      >
                        <RiDeleteBinLine className="h-4 w-4" />
                      </button>
                      {isExpanded ? <RiArrowUpSLine className="h-5 w-5 text-slate-400" /> : <RiArrowDownSLine className="h-5 w-5 text-slate-400" />}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="px-4 pb-4 space-y-3 border-t border-slate-100 pt-3">
                      {entry.resultado && (
                        <div>
                          <p className="text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1.5">
                            <RiCheckboxCircleLine className="h-3.5 w-3.5 text-emerald-500" />
                            Resultado
                          </p>
                          <div className="text-sm text-slate-700 leading-relaxed">{renderMarkdown(entry.resultado)}</div>
                        </div>
                      )}
                      {entry.calculo_detallado && (
                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                          <p className="text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1.5">
                            <RiListCheck2 className="h-3.5 w-3.5 text-[#1e3a5f]" />
                            Calculo Detallado
                          </p>
                          <div className="text-slate-600">{renderMarkdown(entry.calculo_detallado)}</div>
                        </div>
                      )}
                      {entry.base_legal && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                          <p className="text-xs font-semibold text-blue-700 mb-1 flex items-center gap-1.5">
                            <RiBookOpenLine className="h-3.5 w-3.5" />
                            Base Legal
                          </p>
                          <div className="text-blue-800">{renderMarkdown(entry.base_legal)}</div>
                        </div>
                      )}
                      {entry.recomendaciones && (
                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                          <p className="text-xs font-semibold text-amber-700 mb-1 flex items-center gap-1.5">
                            <RiLightbulbLine className="h-3.5 w-3.5" />
                            Recomendaciones
                          </p>
                          <div className="text-amber-800">{renderMarkdown(entry.recomendaciones)}</div>
                        </div>
                      )}
                      {entry.proximos_pasos && (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                          <p className="text-xs font-semibold text-emerald-700 mb-1 flex items-center gap-1.5">
                            <RiCheckboxCircleLine className="h-3.5 w-3.5" />
                            Proximos Pasos
                          </p>
                          <div className="text-emerald-800">{renderMarkdown(entry.proximos_pasos)}</div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
