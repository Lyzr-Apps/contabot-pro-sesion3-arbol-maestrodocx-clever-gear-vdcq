'use client'

import React from 'react'
import { RiDashboardLine, RiChat3Line, RiAlertLine, RiHistoryLine, RiMoneyDollarCircleLine, RiFileList3Line, RiGroupLine, RiArchiveLine, RiBarChartLine, RiMenuLine, RiCloseLine } from 'react-icons/ri'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'

export type ViewType = 'dashboard' | 'chat' | 'alerts' | 'history'

interface SidebarProps {
  activeView: ViewType
  onNavigate: (view: ViewType) => void
  collapsed: boolean
  onToggleCollapse: () => void
  activeAgentModule: string
}

const NAV_ITEMS: { id: ViewType; label: string; icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: RiDashboardLine },
  { id: 'chat', label: 'Chat Contable', icon: RiChat3Line },
  { id: 'alerts', label: 'Alertas', icon: RiAlertLine },
  { id: 'history', label: 'Historial', icon: RiHistoryLine },
]

const MODULE_ITEMS = [
  { label: 'Tributario', icon: RiMoneyDollarCircleLine, color: 'text-emerald-400' },
  { label: 'Contabilidad', icon: RiFileList3Line, color: 'text-blue-400' },
  { label: 'Nomina', icon: RiGroupLine, color: 'text-violet-400' },
  { label: 'Inventarios', icon: RiArchiveLine, color: 'text-amber-400' },
  { label: 'Analitica', icon: RiBarChartLine, color: 'text-rose-400' },
]

export default function Sidebar({ activeView, onNavigate, collapsed, onToggleCollapse, activeAgentModule }: SidebarProps) {
  return (
    <aside className={cn(
      "flex flex-col h-full bg-[#0f2440] text-white transition-all duration-300 border-r border-[#1e3a5f]/50",
      collapsed ? "w-16" : "w-56"
    )}>
      <div className="flex items-center justify-between p-4">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-blue-500 flex items-center justify-center font-bold text-sm">
              CB
            </div>
            <span className="font-bold text-sm tracking-wide">CONTABOT PRO</span>
          </div>
        )}
        <Button variant="ghost" size="icon" onClick={onToggleCollapse} className="text-slate-300 hover:text-white hover:bg-white/10 shrink-0">
          {collapsed ? <RiMenuLine className="h-5 w-5" /> : <RiCloseLine className="h-5 w-5" />}
        </Button>
      </div>

      <nav className="flex-1 px-2 space-y-1 mt-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = activeView === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-[#1e3a5f] text-white shadow-md"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
              )}
              title={collapsed ? item.label : undefined}
            >
              <Icon className={cn("h-5 w-5 shrink-0", isActive && "text-emerald-400")} />
              {!collapsed && <span>{item.label}</span>}
            </button>
          )
        })}
      </nav>

      <div className="px-2 pb-4">
        <Separator className="bg-[#1e3a5f]/50 mb-3" />
        {!collapsed && (
          <p className="text-[10px] uppercase tracking-wider text-slate-500 px-3 mb-2 font-semibold">Modulos</p>
        )}
        <div className="space-y-0.5">
          {MODULE_ITEMS.map((mod) => {
            const Icon = mod.icon
            const isActive = activeAgentModule.toLowerCase().includes(mod.label.toLowerCase())
            return (
              <div
                key={mod.label}
                className={cn(
                  "flex items-center gap-3 px-3 py-1.5 rounded-md text-xs transition-all",
                  isActive ? "bg-white/10" : "opacity-60"
                )}
                title={collapsed ? mod.label : undefined}
              >
                <Icon className={cn("h-4 w-4 shrink-0", mod.color)} />
                {!collapsed && <span className="text-slate-300">{mod.label}</span>}
                {isActive && !collapsed && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                )}
              </div>
            )
          })}
        </div>
      </div>
    </aside>
  )
}
