import React, { useState, useEffect } from 'react'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { api } from '../../lib/db'
import { ChevronDown, ChevronUp, Bell, Printer, Clock, Store, MessageSquare, Sun, Smartphone } from 'lucide-react'
import clsx from 'clsx'

interface CollapsibleSectionProps {
  title: string
  icon: React.ReactNode
  defaultOpen?: boolean
  children: React.ReactNode
}

function CollapsibleSection({ title, icon, defaultOpen = false, children }: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <Card padding="sm">
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between min-h-[44px]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
            {icon}
          </div>
          <span className="text-body-sm font-medium text-text-primary">{title}</span>
        </div>
        {open ? <ChevronUp size={18} className="text-text-muted" /> : <ChevronDown size={18} className="text-text-muted" />}
      </button>
      {open && <div className="pt-3 space-y-3">{children}</div>}
    </Card>
  )
}

export default function Settings() {
  const [settings, setSettings] = useState<Record<string, string>>({})
  const [happyHour, setHappyHour] = useState({ enabled: false, start: '14:00', end: '17:00', discount: 20 })

  useEffect(() => { loadSettings() }, [])

  const loadSettings = () => {
    const all = api.settings.getAll()
    setSettings(all)
    const hh = all['happy_hour']
    if (hh) {
      try {
        const parsed = JSON.parse(hh)
        setHappyHour(parsed)
      } catch {}
    }
  }

  const update = (key: string, value: string) => {
    api.settings.set(key, value)
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  const toggleHappyHour = () => {
    const next = { ...happyHour, enabled: !happyHour.enabled }
    setHappyHour(next)
    update('happy_hour', JSON.stringify(next))
  }

  const updateHappyHour = (key: string, value: any) => {
    const next = { ...happyHour, [key]: value }
    setHappyHour(next)
    update('happy_hour', JSON.stringify(next))
  }

  return (
    <AdminLayout>
      <div className="space-y-4 pb-8">
        <h1 className="text-h2 font-bold text-text-primary">Ajustes</h1>

        <CollapsibleSection title="Información del negocio" icon={<Store size={16} className="text-accent" />} defaultOpen>
          <Input label="Nombre" value={settings.business_name || ''} onChange={(e) => update('business_name', e.target.value)} />
          <Input label="Dirección" value={settings.address || ''} onChange={(e) => update('address', e.target.value)} />
          <Input label="Teléfono" value={settings.phone || ''} onChange={(e) => update('phone', e.target.value)} />
          <Input label="Ciudad" value={settings.city || ''} onChange={(e) => update('city', e.target.value)} />
        </CollapsibleSection>

        <CollapsibleSection title="Impresión" icon={<Printer size={16} className="text-accent" />}>
          <div className="space-y-1.5">
            <label className="block text-label font-medium text-text-secondary">Modo de impresión</label>
            <select value={settings.print_mode || 'both'}
              onChange={(e) => update('print_mode', e.target.value)}
              className="w-full bg-bg-tertiary border border-border-light rounded-xl px-4 py-3 text-body-sm text-text-primary focus:outline-none focus:border-accent">
              <option value="ticket">Solo ticket</option>
              <option value="both">Ticket + Cocina</option>
              <option value="none">Sin impresión</option>
            </select>
          </div>
        </CollapsibleSection>

        <CollapsibleSection title="Alertas de stock" icon={<Bell size={16} className="text-accent" />}>
          <Input label="Stock mínimo para alerta" type="number"
            value={settings.stock_alert_threshold || '10'}
            onChange={(e) => update('stock_alert_threshold', e.target.value)} />
        </CollapsibleSection>

        <CollapsibleSection title="Mensaje de agradecimiento" icon={<MessageSquare size={16} className="text-accent" />}>
          <Input label="Mensaje" value={settings.thank_you_message || 'Gracias por su visita!'}
            onChange={(e) => update('thank_you_message', e.target.value)} />
        </CollapsibleSection>

        <CollapsibleSection title="Happy Hour" icon={<Clock size={16} className="text-accent" />}>
          <div className="flex items-center justify-between">
            <span className="text-body-sm text-text-primary">Activar Happy Hour</span>
            <button onClick={toggleHappyHour}
              className={clsx('w-12 h-7 rounded-full transition-colors relative', happyHour.enabled ? 'bg-accent' : 'bg-bg-tertiary border border-border-light')}>
              <div className={clsx('w-5 h-5 bg-white rounded-full absolute top-1 transition-all', happyHour.enabled ? 'left-6' : 'left-1')} />
            </button>
          </div>
          {happyHour.enabled && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <Input label="Inicio" type="time" value={happyHour.start} onChange={(e) => updateHappyHour('start', e.target.value)} />
                <Input label="Fin" type="time" value={happyHour.end} onChange={(e) => updateHappyHour('end', e.target.value)} />
              </div>
              <Input label="Descuento (%)" type="number" value={happyHour.discount}
                onChange={(e) => updateHappyHour('discount', parseInt(e.target.value) || 0)} />
            </>
          )}
        </CollapsibleSection>

        <CollapsibleSection title="Modo Demo" icon={<Smartphone size={16} className="text-accent" />}>
          <div className="flex items-center justify-between">
            <span className="text-body-sm text-text-primary">Activar modo demostración</span>
            <button onClick={() => update('demo_mode', settings.demo_mode === '1' ? '0' : '1')}
              className={clsx('w-12 h-7 rounded-full transition-colors relative', settings.demo_mode === '1' ? 'bg-accent' : 'bg-bg-tertiary border border-border-light')}>
              <div className={clsx('w-5 h-5 bg-white rounded-full absolute top-1 transition-all', settings.demo_mode === '1' ? 'left-6' : 'left-1')} />
            </button>
          </div>
          <p className="text-caption text-text-muted">En modo demo se muestran datos de ejemplo</p>
        </CollapsibleSection>
      </div>
    </AdminLayout>
  )
}
