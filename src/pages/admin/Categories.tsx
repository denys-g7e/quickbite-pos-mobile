import React, { useState, useEffect } from 'react'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { api } from '../../lib/db'
import { Plus, Pencil, Trash2 } from 'lucide-react'

const defaultForm = { name: '', icon: 'Circle', color: '#FF6B35', order: 0 }

export default function Categories() {
  const [categories, setCategories] = useState<any[]>([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(defaultForm)
  const [editing, setEditing] = useState<number | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)

  useEffect(() => { loadData() }, [])

  const loadData = () => setCategories(api.categories.list())

  const openAdd = () => {
    setForm(defaultForm)
    setEditing(null)
    setModal(true)
  }

  const openEdit = (c: any) => {
    setForm({ name: c.name, icon: c.icon, color: c.color, order: c.order })
    setEditing(c.id)
    setModal(true)
  }

  const handleSave = () => {
    if (editing) {
      api.categories.update(editing, form)
    } else {
      api.categories.create(form)
    }
    setModal(false)
    loadData()
  }

  const handleDelete = (id: number) => {
    api.categories.delete(id)
    setConfirmDelete(null)
    loadData()
  }

  return (
    <AdminLayout>
      <div className="space-y-4 pb-20">
        <h1 className="text-h2 font-bold text-text-primary">Categorías</h1>
        <div className="space-y-2">
          {categories.map((c) => (
            <Card key={c.id} padding="sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: c.color + '20' }}>
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: c.color }} />
                </div>
                <div className="flex-1">
                  <p className="text-body-sm font-medium text-text-primary">{c.name}</p>
                  <p className="text-caption text-text-muted">{c.icon}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => openEdit(c)} className="p-2.5 rounded-xl hover:bg-white/10 text-text-secondary min-w-[44px] min-h-[44px] flex items-center justify-center">
                    <Pencil size={16} />
                  </button>
                  <button onClick={() => setConfirmDelete(c.id)} className="p-2.5 rounded-xl hover:bg-white/10 text-status-error min-w-[44px] min-h-[44px] flex items-center justify-center">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </Card>
          ))}
          {categories.length === 0 && (
            <p className="text-center text-body-sm text-text-muted py-8">No hay categorías</p>
          )}
        </div>

        <button onClick={openAdd} className="fixed bottom-6 right-4 w-14 h-14 bg-accent text-white rounded-2xl shadow-lg flex items-center justify-center active:scale-95 transition-all z-10">
          <Plus size={24} />
        </button>
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Editar Categoría' : 'Nueva Categoría'}>
        <div className="space-y-4">
          <Input label="Nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Icono" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
          <div className="space-y-1.5">
            <label className="block text-label font-medium text-text-secondary">Color</label>
            <div className="flex items-center gap-3">
              <input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })}
                className="w-12 h-12 rounded-xl border border-border-light bg-bg-tertiary cursor-pointer" />
              <span className="text-caption text-text-muted">{form.color}</span>
            </div>
          </div>
          <Input label="Orden" type="number" value={form.order} onChange={(e) => setForm({ ...form, order: parseInt(e.target.value) || 0 })} />
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setModal(false)}>Cancelar</Button>
            <Button className="flex-1" onClick={handleSave}>Guardar</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Eliminar categoría" size="sm">
        <p className="text-body-sm text-text-secondary mb-4">¿Estás seguro de eliminar esta categoría?</p>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setConfirmDelete(null)}>Cancelar</Button>
          <Button className="flex-1 bg-status-error hover:bg-status-error/90" onClick={() => handleDelete(confirmDelete!)}>Eliminar</Button>
        </div>
      </Modal>
    </AdminLayout>
  )
}
