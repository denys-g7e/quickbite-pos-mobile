import React, { useState, useEffect } from 'react'
import { AdminLayout } from '../../components/layout/AdminLayout'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { api } from '../../lib/db'
import { Plus, Search, Pencil, Trash2, Package } from 'lucide-react'

const defaultForm = { name: '', description: '', price: 0, category_id: 0, stock: -1, sku: '' }

export default function Products() {
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(defaultForm)
  const [editing, setEditing] = useState<number | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null)

  useEffect(() => { loadData() }, [])

  const loadData = () => {
    setProducts(api.products.list({ search }))
    setCategories(api.categories.list())
  }

  const openAdd = () => {
    setForm(defaultForm)
    setEditing(null)
    setModal(true)
  }

  const openEdit = (p: any) => {
    setForm({ name: p.name, description: p.description || '', price: p.price, category_id: p.category_id || 0, stock: p.stock, sku: p.sku || '' })
    setEditing(p.id)
    setModal(true)
  }

  const handleSave = () => {
    if (editing) {
      api.products.update(editing, form)
    } else {
      api.products.create(form)
    }
    setModal(false)
    loadData()
  }

  const handleDelete = (id: number) => {
    api.products.delete(id)
    setConfirmDelete(null)
    loadData()
  }

  const filtered = products.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <AdminLayout>
      <div className="space-y-4 pb-20">
        <h1 className="text-h2 font-bold text-text-primary">Productos</h1>
        <Input
          placeholder="Buscar productos..."
          icon={<Search size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="space-y-2">
          {filtered.map((p) => (
            <Card key={p.id} padding="sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center flex-shrink-0">
                  <Package size={18} className="text-accent" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-body-sm font-medium text-text-primary truncate">{p.name}</p>
                  <p className="text-caption text-text-muted">
                    Bs. {p.price.toFixed(2)}
                    {p.category_name && ` · ${p.category_name}`}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {p.stock >= 0 && (
                    <span className={`text-caption font-medium px-2 py-1 rounded-lg ${p.stock <= 5 ? 'bg-status-error/20 text-status-error' : 'bg-green-500/20 text-green-400'}`}>
                      {p.stock}
                    </span>
                  )}
                  <button onClick={() => openEdit(p)} className="p-2.5 rounded-xl hover:bg-white/10 text-text-secondary min-w-[44px] min-h-[44px] flex items-center justify-center">
                    <Pencil size={16} />
                  </button>
                  <button onClick={() => setConfirmDelete(p.id)} className="p-2.5 rounded-xl hover:bg-white/10 text-status-error min-w-[44px] min-h-[44px] flex items-center justify-center">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </Card>
          ))}
          {filtered.length === 0 && (
            <p className="text-center text-body-sm text-text-muted py-8">No hay productos</p>
          )}
        </div>

        <button onClick={openAdd} className="fixed bottom-6 right-4 w-14 h-14 bg-accent text-white rounded-2xl shadow-lg flex items-center justify-center active:scale-95 transition-all z-10">
          <Plus size={24} />
        </button>
      </div>

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Editar Producto' : 'Nuevo Producto'}>
        <div className="space-y-4">
          <Input label="Nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Descripción" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Input label="Precio (Bs.)" type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })} />
          <div className="space-y-1.5">
            <label className="block text-label font-medium text-text-secondary">Categoría</label>
            <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: parseInt(e.target.value) })}
              className="w-full bg-bg-tertiary border border-border-light rounded-xl px-4 py-3 text-body-sm text-text-primary focus:outline-none focus:border-accent">
              <option value={0}>Sin categoría</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <Input label="Stock (-1 = ilimitado)" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: parseInt(e.target.value) || -1 })} />
          <Input label="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" className="flex-1" onClick={() => setModal(false)}>Cancelar</Button>
            <Button className="flex-1" onClick={handleSave}>Guardar</Button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Eliminar producto" size="sm">
        <p className="text-body-sm text-text-secondary mb-4">¿Estás seguro de eliminar este producto?</p>
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={() => setConfirmDelete(null)}>Cancelar</Button>
          <Button className="flex-1 bg-status-error hover:bg-status-error/90" onClick={() => handleDelete(confirmDelete!)}>Eliminar</Button>
        </div>
      </Modal>
    </AdminLayout>
  )
}
