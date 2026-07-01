import React, { useState, useEffect } from 'react'
import { api } from '../../lib/db'

interface TableMapProps {
  selectedTable: number
  onSelectTable: (table: number) => void
}

export default function TableMap({ selectedTable, onSelectTable }: TableMapProps) {
  const [occupiedTables, setOccupiedTables] = useState<number[]>([])

  useEffect(() => {
    api.orders.getActiveTables()
      .then(setOccupiedTables)
      .catch(console.error)
  }, [])

  const tables = Array.from({ length: 16 }, (_, i) => i + 1)

  return (
    <div className="p-4">
      <h2 className="text-body font-bold text-text-primary mb-4">Seleccionar mesa</h2>
      <div className="grid grid-cols-4 gap-3">
        {tables.map((num) => {
          const isOccupied = occupiedTables.includes(num)
          const isSelected = selectedTable === num

          return (
            <button
              key={num}
              onClick={() => !isOccupied && onSelectTable(num)}
              disabled={isOccupied}
              className={`
                aspect-square rounded-xl text-body font-bold transition-all
                ${isSelected
                  ? 'bg-accent text-white shadow-lg scale-105'
                  : isOccupied
                    ? 'bg-status-error/20 text-status-error border border-status-error/30 cursor-not-allowed'
                    : 'bg-bg-secondary text-text-primary border border-border-subtle hover:border-accent/50 active:scale-95'
                }
              `}
            >
              <div className="flex flex-col items-center justify-center h-full">
                <span className="text-h3">{num}</span>
                <span className="text-caption mt-0.5">
                  {isOccupied ? 'Ocupada' : isSelected ? 'Seleccionada' : 'Libre'}
                </span>
              </div>
            </button>
          )
        })}
      </div>
      <div className="flex items-center justify-center gap-4 mt-4">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-bg-secondary border border-border-subtle" />
          <span className="text-caption text-text-muted">Libre</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-status-error/30 border border-status-error/50" />
          <span className="text-caption text-text-muted">Ocupada</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-accent" />
          <span className="text-caption text-text-muted">Seleccionada</span>
        </div>
      </div>
    </div>
  )
}
