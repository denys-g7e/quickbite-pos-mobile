import React, { useState, useEffect } from 'react'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { api } from '../../lib/db'
import { Plus, Pencil, Trash2, User as UserIcon, ToggleLeft, ToggleRight } from 'lucide-react'

const defaultForm = { name: '', email: '', password: '', role: 'employee', pin: '' }

export default function Users() {
  const [users, setUsers] = useState<any[]>([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(defaultForm)
  const [editing, setEditing] = useState<number | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)

  useEffect(() => { loadData() }, [])

  const loadData = () => setUsers(api.users.list())

  const openAdd = () => {
    setForm(defaultForm)
    setEditing(null)
    setModal(true)
  }

  const openEdit = (u: any) => {
    setForm({ name: u.name, email: u.email, password: '', role: u.role, pin: u.pin || '' })
    setEditing(u.id)
    setModal(true)
  }

  const handleSave = () => {
    if (editing) {
      api.users.update(editing, { name: form.name, email: form.email, role: form.role, pin: form.pin })
    } else {
      api.users.create(form)
    }
    setModal(false)
    loadData()
  }

  const handleToggleActive = (id: number) => {
    api.users.toggleActive(id)
    loadData()
  }

  const handleDelete = (id: number) => {
    api.users.delete(id)
    setConfirmDelete(null)
    loadData()
  }

  return (
    <AdminLayout>
      <div className="space-y-4 pb-20">
        <h1 className="text-h2 font-bold text-text-primary">Usuarios</h1>
        <div className="space-y-2">
          {users.map((u) => (
            <Card key={u.id} padding="sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center flex-shrink-0">
                  <UserIcon size={18} className="text-accent" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-body-sm font-medium text-text-primary truncate">{u.name}</p>
                    <span className={`text-caption px-1.5 py-0.5 rounded ${u.role === 'admin' ? 'bg-accent/20 text-accent' : 'bg-blue-500/20 text-blue-400'}`}>
                      {u.role}
                    </span>
                  </div>
                  <p className="text-caption text-text-muted truncate">{u.email}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => handleToggleActive(u.id)}
                    className={`p-2.5 rounded-xl min-w-[44px] min-h-[44px] flex items-center justify-center ${u.is_active ? 'text-green-400' : 'text-text-muted'}`}>
                    {u.is_active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                  </button>
                  <button onClick={() => openEdit(u)} className="p-2.5 rounded-xl hover:bg-white/10 text-text-secondary min-w-[44px] min-h-[44px] flex items-center justify-center">
                    <Pencil size={16} />
                  </button>
                  <button onClick={() => setConfirmDelete(u.id)} className="p-2.5 rounded-xl hover:bg-white/10 text-status-error min-w-[44px] min-h-[44px] flex items-center justify-center">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </Card>
          ))}
          {users.length === 0 && (
            <p className="text-center text-body-sm text-text-muted py-8">No hay usuarios</p>
          )}
        </div>

        <button onClick={openAdd} className="fixed bottom-6 right-4 w-14 h-14 bg-accent text-white rounded-2xl shadow-lg flex items-center justify-center active:scale-95 transition-all z-10">
          <Plus size={24} />
        </button>
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Editar Usuario' : 'Nuevo Usuario'}>
        <div className="space-y-4">
          <Input label="Nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label={editing ? 'Nueva contraseña (dejar vacío para mantener)' : 'Contraseña'} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <div className="space-y-1.5">
            <label className="block text-label font-medium text-text-secondary">Rol</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full bg-bg-tertiary border border-border-light rounded-xl px-4 py-3 text-body-sm text-text-primary focus:outline-none focus:border-accent">
              <option value="employee">Empleado</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <Input label="PIN (4 dígitos)" type="number" maxLength={4} value={form.pin} onChange={(e) => setForm({ ...form, pin: e.target.value })} />
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setModal(false)}>Cancelar</Button>
            <Button className="flex-1" onClick={handleSave}>Guardar</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Eliminar usuario" size="sm">
        <p className="text-body-sm text-text-secondary mb-4">¿Estás seguro de eliminar este usuario?</p>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setConfirmDelete(null)}>Cancelar</Button>
          <Button className="flex-1 bg-status-error hover:bg-status-error/90" onClick={() => handleDelete(confirmDelete!)}>Eliminar</Button>
        </div>
      </Modal>
    </AdminLayout>
  )
}
