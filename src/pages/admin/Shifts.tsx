import React, { useState, useEffect } from 'react'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { api } from '../../lib/db'
import { useAuthStore } from '../../store/authStore'
import { DollarSign, Clock, Play, Square } from 'lucide-react'

export default function Shifts() {
  const { user } = useAuthStore()
  const [current, setCurrent] = useState<any | null>(null)
  const [shifts, setShifts] = useState<any[]>([])
  const [openModal, setOpenModal] = useState(false)
  const [closeModal, setCloseModal] = useState(false)
  const [amount, setAmount] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => { loadData() }, [])

  const loadData = () => {
    setCurrent(api.shifts.current())
    setShifts(api.shifts.list())
  }

  const handleOpen = () => {
    if (!user) return
    api.shifts.open({ employeeId: user.id, openingAmount: parseFloat(amount) || 0, notes })
    setOpenModal(false)
    setAmount('')
    setNotes('')
    loadData()
  }

  const handleClose = () => {
    if (!current) return
    api.shifts.close({ id: current.id, closingAmount: parseFloat(amount) || 0, notes })
    setCloseModal(false)
    setAmount('')
    setNotes('')
    loadData()
  }

  const formatDate = (d: string) => {
    if (!d) return '-'
    return d.slice(0, 16).replace('T', ' ')
  }

  return (
    <AdminLayout>
      <div className="space-y-4">
        <h1 className="text-h2 font-bold text-text-primary">Turnos</h1>

        {current ? (
          <Card className="border-accent/30">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-accent">
                <Play size={14} />
                <span className="text-body-sm font-medium">Turno abierto</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-body-sm">
                <div>
                  <p className="text-text-muted text-label">Abierto por</p>
                  <p className="text-text-primary font-medium">{current.employee_name}</p>
                </div>
                <div>
                  <p className="text-text-muted text-label">Monto apertura</p>
                  <p className="text-text-primary font-medium">Bs. {current.opening_amount.toFixed(2)}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-text-muted text-label">Inicio</p>
                  <p className="text-text-primary font-medium">{formatDate(current.opened_at)}</p>
                </div>
              </div>
              <Button className="w-full" variant="secondary" onClick={() => { setCloseModal(true); setAmount(''); setNotes('') }}>
                <Square size={16} className="mr-2" /> Cerrar turno
              </Button>
            </div>
          </Card>
        ) : (
          <Card>
            <div className="text-center py-4 space-y-3">
              <Clock size={32} className="text-text-muted mx-auto" />
              <p className="text-body-sm text-text-muted">No hay turno abierto</p>
              <Button onClick={() => { setOpenModal(true); setAmount(''); setNotes('') }}>
                <Play size={16} className="mr-2" /> Abrir turno
              </Button>
            </div>
          </Card>
        )}

        <div>
          <h2 className="text-title font-semibold text-text-primary mb-3">Historial de turnos</h2>
          <div className="space-y-2">
            {shifts.map((s) => (
              <Card key={s.id} padding="sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-bg-tertiary flex items-center justify-center flex-shrink-0">
                    <DollarSign size={18} className="text-text-muted" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-body-sm font-medium text-text-primary">{s.employee_name}</p>
                      <span className={`text-caption px-1.5 py-0.5 rounded ${s.status === 'open' ? 'bg-green-500/20 text-green-400' : 'bg-bg-tertiary text-text-muted'}`}>
                        {s.status}
                      </span>
                    </div>
                    <p className="text-caption text-text-muted">{formatDate(s.opened_at)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-body-sm font-medium text-text-primary">Bs. {s.opening_amount.toFixed(2)}</p>
                    {s.closing_amount && <p className="text-caption text-text-muted">→ Bs. {s.closing_amount.toFixed(2)}</p>}
                  </div>
                </div>
              </Card>
            ))}
            {shifts.length === 0 && (
              <p className="text-center text-caption text-text-muted py-4">Sin turnos registrados</p>
            )}
          </div>
        </div>
      </div>

      <Modal isOpen={openModal} onClose={() => setOpenModal(false)} title="Abrir turno" size="sm">
        <div className="space-y-4">
          <Input label="Monto inicial (Bs.)" type="number" step="0.01" value={amount}
            onChange={(e) => setAmount(e.target.value)} autoFocus />
          <Input label="Notas (opcional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setOpenModal(false)}>Cancelar</Button>
            <Button className="flex-1" onClick={handleOpen}>Abrir</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={closeModal} onClose={() => setCloseModal(false)} title="Cerrar turno" size="sm">
        <div className="space-y-4">
          <Input label="Monto de cierre (Bs.)" type="number" step="0.01" value={amount}
            onChange={(e) => setAmount(e.target.value)} autoFocus />
          <Input label="Notas (opcional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setCloseModal(false)}>Cancelar</Button>
            <Button className="flex-1" onClick={handleClose}>Cerrar</Button>
          </div>
        </div>
      </Modal>
    </AdminLayout>
  )
}
