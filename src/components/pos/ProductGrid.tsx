import React, { useState, useMemo } from 'react'
import { useCartStore } from '../../store/cartStore'
import { Search, Plus, AlertTriangle } from 'lucide-react'

interface Product {
  id: string
  name: string
  category: string
  price: number
  stock: number
}

interface ProductGridProps {
  products: Product[]
}

export default function ProductGrid({ products }: ProductGridProps) {
  const addItem = useCartStore((s) => s.addItem)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('')

  const categories = useMemo(() => {
    const cats = [...new Set(products.map((p) => p.category))]
    return cats
  }, [products])

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
      const matchCat = !selectedCategory || p.category === selectedCategory
      return matchSearch && matchCat
    })
  }, [products, search, selectedCategory])

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 pt-4 pb-2 space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
          <input
            type="text"
            placeholder="Buscar productos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-bg-secondary border border-border-light rounded-xl pl-9 pr-4 py-2.5 text-body-sm text-text-primary placeholder:text-text-hint focus:outline-none focus:border-accent"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <button
            onClick={() => setSelectedCategory('')}
            className={`shrink-0 px-3 py-1.5 rounded-full text-caption font-medium transition-colors ${!selectedCategory ? 'bg-accent text-white' : 'bg-bg-tertiary text-text-muted'}`}
          >
            Todos
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-caption font-medium transition-colors ${selectedCategory === cat ? 'bg-accent text-white' : 'bg-bg-tertiary text-text-muted'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 pb-4">
        <div className="grid grid-cols-2 gap-3">
          {filtered.map((product) => (
            <button
              key={product.id}
              onClick={() => addItem({ ...product, quantity: 1 })}
              className="bg-bg-secondary rounded-xl border border-border-subtle p-3 text-left hover:border-accent/50 transition-colors active:scale-[0.97]"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-body-sm text-text-primary font-medium truncate">{product.name}</p>
                  <p className="text-caption text-text-muted mt-0.5">{product.category}</p>
                </div>
                <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center shrink-0 ml-2">
                  <Plus size={14} className="text-accent" />
                </div>
              </div>
              <div className="flex items-center justify-between mt-2">
                <span className="text-body font-bold text-accent">${product.price.toFixed(2)}</span>
                {product.stock <= 5 && product.stock > 0 && (
                  <span className="flex items-center gap-1 text-caption text-status-warning">
                    <AlertTriangle size={12} />
                    {product.stock}
                  </span>
                )}
                {product.stock === 0 && (
                  <span className="text-caption text-status-error">Agotado</span>
                )}
              </div>
            </button>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="text-center text-body-sm text-text-muted py-12">No se encontraron productos</p>
        )}
      </div>
    </div>
  )
}
