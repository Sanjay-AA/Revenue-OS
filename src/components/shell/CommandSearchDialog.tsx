import { ArrowRight, Building2, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogCallSheet } from '@/components/calls/LogCallSheet'
import { LeadDrawer } from '@/components/leads/LeadDrawer'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useApp } from '@/context/AppContext'
import { NAV_ITEMS } from '@/data/mockData'
import type { Lead } from '@/types/app'

export function CommandSearchDialog() {
  const { commandOpen, setCommandOpen, role, workspaceLabels, leads, getStage } =
    useApp()
  const [query, setQuery] = useState('')
  const [drawerLead, setDrawerLead] = useState<Lead | null>(null)
  const [callingLead, setCallingLead] = useState<Lead | null>(null)
  const navigate = useNavigate()

  const trimmed = query.trim().toLowerCase()

  const filteredPages = useMemo(
    () =>
      NAV_ITEMS.filter((item) => {
        if (item.adminOnly && role !== 'Admin') return false
        const label = item.id === 'leads' ? workspaceLabels.entityPlural : item.id === 'deals-mou' ? workspaceLabels.dealsLabel : item.label
        return label.toLowerCase().includes(trimmed)
      }),
    [role, workspaceLabels.entityPlural, workspaceLabels.dealsLabel, trimmed]
  )

  const filteredLeads = useMemo(() => {
    const pool = trimmed
      ? leads.filter(
          (l) =>
            l.college.toLowerCase().includes(trimmed) ||
            l.city.toLowerCase().includes(trimmed) ||
            l.state.toLowerCase().includes(trimmed)
        )
      : leads
    return pool.slice(0, 6)
  }, [leads, trimmed])

  const handleSelectPage = (path: string) => {
    setCommandOpen(false)
    setQuery('')
    navigate(path)
  }

  const handleSelectLead = (lead: Lead) => {
    setCommandOpen(false)
    setQuery('')
    setDrawerLead(lead)
  }

  return (
    <>
      <Dialog open={commandOpen} onOpenChange={setCommandOpen}>
        <DialogContent className="max-w-md rounded-[20px] border-border bg-card p-0 overflow-hidden">
          <DialogHeader className="sr-only">
            <DialogTitle>Quick search</DialogTitle>
            <DialogDescription>
              Jump to any page or {workspaceLabels.entitySingular.toLowerCase()} in
              Revenue OS.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-center border-b border-border px-4 py-3">
            <Search size={18} strokeWidth={1.5} className="mr-3 shrink-0 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search pages or ${workspaceLabels.entityPlural.toLowerCase()}...`}
              autoFocus
              className="w-full bg-transparent text-[14px] text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
          <div className="max-h-80 overflow-y-auto p-2 space-y-2">
            {filteredLeads.length > 0 && (
              <div>
                <p className="px-3 py-1 text-[11px] font-medium text-muted-foreground">
                  {workspaceLabels.entityPlural}
                </p>
                {filteredLeads.map((lead) => (
                  <button
                    key={lead.id}
                    type="button"
                    onClick={() => handleSelectLead(lead)}
                    className="flex w-full items-center justify-between gap-2 rounded-[10px] px-3 py-2 text-left text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Building2 size={15} strokeWidth={1.5} className="shrink-0 text-primary" />
                      <span className="truncate font-medium">{lead.college}</span>
                    </span>
                    <span className="shrink-0 text-[12px] text-muted-foreground">
                      {getStage(lead.stage).shortLabel}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {filteredPages.length > 0 && (
              <div>
                <p className="px-3 py-1 text-[11px] font-medium text-muted-foreground">
                  Pages
                </p>
                {filteredPages.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectPage(item.path)}
                    className="flex w-full items-center justify-between rounded-[10px] px-3 py-2 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                  >
                    <span className="font-medium">
                      {item.id === 'leads' ? workspaceLabels.entityPlural : item.id === 'deals-mou' ? workspaceLabels.dealsLabel : item.label}
                    </span>
                    <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
                      <ArrowRight size={14} strokeWidth={1.5} />
                    </span>
                  </button>
                ))}
              </div>
            )}

            {filteredLeads.length === 0 && filteredPages.length === 0 && (
              <p className="py-6 text-center text-[13px] text-muted-foreground">
                No matching pages or {workspaceLabels.entityPlural.toLowerCase()} found.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <LeadDrawer
        lead={
          drawerLead ? (leads.find((l) => l.id === drawerLead.id) ?? drawerLead) : null
        }
        open={drawerLead !== null}
        onOpenChange={(open) => {
          if (!open) setDrawerLead(null)
        }}
        onLogCall={(lead) => {
          setDrawerLead(null)
          setCallingLead(lead)
        }}
      />

      <LogCallSheet
        lead={callingLead}
        open={callingLead !== null}
        onOpenChange={(open) => {
          if (!open) setCallingLead(null)
        }}
        onCallLogged={() => {}}
      />
    </>
  )
}
