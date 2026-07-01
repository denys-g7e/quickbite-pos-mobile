import { getDb, saveDb } from './db'

function generateOrderNumber(): string {
  const db = getDbSync()
  const year = new Date().getFullYear()
  const result = db.exec(`SELECT COUNT(*) as count FROM orders WHERE strftime('%Y', created_at) = ?`)[0]
  const count = result ? result.values[0][0] as number : 0
  const seq = (count + 1).toString().padStart(3, '0')
  return `QB-${year}-${seq}`
}

function getDbSync() {
  // Note: in practice, db is initialized before any API call
  // This is a simplification - real code would await getDb()
  const SQL = require('sql.js')
  // Use the global db reference
  return (window as any).__db
}

function queryAll(sql: string, params: any[] = []): any[] {
  const db = (window as any).__db
  const stmt = db.prepare(sql)
  if (params.length > 0) stmt.bind(params)
  const results: any[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject()
    results.push(row)
  }
  stmt.free()
  return results
}

function queryOne(sql: string, params: any[] = []): any | null {
  const results = queryAll(sql, params)
  return results.length > 0 ? results[0] : null
}

function run(sql: string, params: any[] = []) {
  const db = (window as any).__db
  db.run(sql, params)
  saveDb()
}

export const api = {
  auth: {
    login: (creds: { email: string; password: string }) => {
      const user = queryOne('SELECT id, name, email, role FROM users WHERE email = ? AND is_active = 1', [creds.email])
      if (!user) throw new Error('Credenciales inválidas')
      return user
    },
    verifyPin: (pin: string) => {
      return queryOne('SELECT id, name, email, role FROM users WHERE pin = ? AND is_active = 1', [pin])
    },
    createUser: (data: { name: string; email: string; password: string; role: string; pin?: string }) => {
      run('INSERT INTO users (name, email, password, role, pin) VALUES (?, ?, ?, ?, ?)',
        [data.name, data.email, data.password, data.role, data.pin || null])
      return { id: 1 }
    },
  },
  products: {
    list: (filters?: { categoryId?: number; search?: string; activeOnly?: boolean }) => {
      let sql = 'SELECT p.*, c.name as category_name, c.color as category_color FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE 1=1'
      const params: any[] = []
      if (filters?.categoryId) { sql += ' AND p.category_id = ?'; params.push(filters.categoryId) }
      if (filters?.search) { sql += ' AND p.name LIKE ?'; params.push(`%${filters.search}%`) }
      if (filters?.activeOnly) { sql += ' AND p.is_active = 1' }
      sql += ' ORDER BY p.name'
      return queryAll(sql, params)
    },
    create: (data: any) => {
      run('INSERT INTO products (name, description, price, category_id, stock, sku, image_path) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [data.name, data.description || '', data.price, data.category_id, data.stock || -1, data.sku || null, data.image_path || null])
      return { id: 1 }
    },
    update: (id: number, data: any) => {
      run('UPDATE products SET name=?, description=?, price=?, category_id=?, stock=?, is_active=? WHERE id=?',
        [data.name, data.description || '', data.price, data.category_id, data.stock, data.is_active ?? 1, id])
      return { updated: true }
    },
    delete: (id: number) => {
      run('DELETE FROM products WHERE id = ?', [id])
      return { deleted: true }
    },
    getLowStock: (threshold?: number) => {
      const t = threshold || 10
      return queryAll('SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.stock >= 0 AND p.stock <= ? ORDER BY p.stock ASC', [t])
    },
  },
  categories: {
    list: () => queryAll('SELECT * FROM categories ORDER BY "order"'),
    create: (data: any) => {
      run('INSERT INTO categories (name, icon, color, "order") VALUES (?, ?, ?, ?)',
        [data.name, data.icon || 'Circle', data.color || '#FF6B35', data.order || 0])
      return { id: 1 }
    },
    update: (id: number, data: any) => {
      run('UPDATE categories SET name=?, icon=?, color=?, "order"=? WHERE id=?',
        [data.name, data.icon, data.color, data.order, id])
      return { updated: true }
    },
    delete: (id: number) => {
      run('DELETE FROM categories WHERE id = ?', [id])
      return { deleted: true }
    },
  },
  orders: {
    create: (data: any) => {
      const orderNumber = generateOrderNumber()
      const db = (window as any).__db
      db.run(`INSERT INTO orders (order_number, customer_name, customer_nit, service_type, table_number, subtotal, discount, total, payment_method, amount_paid, "change", employee_id, status, completed_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'completed', datetime('now', 'localtime'))`,
        [orderNumber, data.customerName || 'Consumidor Final', data.customerNIT || null, data.serviceType, data.tableNumber || null,
         data.subtotal, data.discount || 0, data.total, data.paymentMethod, data.amountPaid || data.total, data.change || 0, data.employeeId])
      const orderId = (db.exec('SELECT last_insert_rowid()')[0].values[0][0] as number)

      for (const item of data.items) {
        db.run('INSERT INTO order_items (order_id, product_id, product_name, product_price, quantity, subtotal, notes, category_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [orderId, item.productId, item.productName, item.productPrice, item.quantity, item.subtotal, item.notes || null, item.categoryName || ''])
        if (item.productId) {
          db.run('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= 0', [item.quantity, item.productId])
        }
      }
      saveDb()
      return { id: orderId, orderNumber }
    },
    list: (filters?: any) => {
      let sql = `SELECT o.*, u.name as employee_name,
        (SELECT GROUP_CONCAT(oi.quantity || 'x ' || oi.product_name, ', ') FROM order_items oi WHERE oi.order_id = o.id) as items_summary
        FROM orders o LEFT JOIN users u ON o.employee_id = u.id WHERE 1=1`
      const params: any[] = []
      if (filters?.status) { sql += ' AND o.status = ?'; params.push(filters.status) }
      if (filters?.dateFrom) { sql += ' AND o.created_at >= ?'; params.push(filters.dateFrom) }
      if (filters?.dateTo) { sql += ' AND o.created_at <= ?'; params.push(filters.dateTo) }
      if (filters?.employeeId) { sql += ' AND o.employee_id = ?'; params.push(filters.employeeId) }
      if (filters?.limit) { sql += ' LIMIT ?'; params.push(filters.limit) }
      sql += ' ORDER BY o.created_at DESC'
      return queryAll(sql, params)
    },
    getById: (id: number) => {
      const order = queryOne('SELECT o.*, u.name as employee_name FROM orders o LEFT JOIN users u ON o.employee_id = u.id WHERE o.id = ?', [id])
      if (order) order.items = queryAll('SELECT * FROM order_items WHERE order_id = ?', [id])
      return order
    },
    getStats: (period?: string) => {
      let filter = "date(created_at) = date('now', 'localtime')"
      if (period === 'week') filter = "created_at >= datetime('now', '-7 days', 'localtime')"
      else if (period === 'month') filter = "created_at >= datetime('now', '-30 days', 'localtime')"
      else if (period === 'year') filter = "created_at >= datetime('now', '-1 year', 'localtime')"
      return queryOne(`SELECT COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total ELSE 0 END), 0) as total_sales,
        COALESCE(SUM(CASE WHEN status != 'cancelled' THEN 1 ELSE 0 END), 0) as total_orders,
        COALESCE(ROUND(AVG(CASE WHEN status != 'cancelled' THEN total ELSE NULL END), 2), 0) as avg_ticket,
        COALESCE(SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END), 0) as completed_orders,
        COALESCE(SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END), 0) as cancelled_orders
        FROM orders WHERE ${filter}`)
    },
    getTodaySales: () => {
      const r = queryOne("SELECT COALESCE(SUM(total), 0) as total FROM orders WHERE date(created_at) = date('now', 'localtime') AND status != 'cancelled'")
      return r?.total || 0
    },
    getTodayOrders: () => {
      const r = queryOne("SELECT COUNT(*) as count FROM orders WHERE date(created_at) = date('now', 'localtime') AND status != 'cancelled'")
      return r?.count || 0
    },
    getHourlySales: (period?: string) => {
      let filter = "date(created_at) = date('now', 'localtime')"
      if (period === 'week') filter = "created_at >= datetime('now', '-7 days', 'localtime')"
      else if (period === 'month') filter = "created_at >= datetime('now', '-30 days', 'localtime')"
      return queryAll(`SELECT CAST(strftime('%H', created_at) AS INTEGER) as hour, COALESCE(SUM(total), 0) as total FROM orders WHERE ${filter} AND status != 'cancelled' GROUP BY strftime('%H', created_at) ORDER BY hour`)
    },
    getTopProducts: (period?: string) => {
      let filter = "date(o.created_at) = date('now', 'localtime')"
      if (period === 'week') filter = "o.created_at >= datetime('now', '-7 days', 'localtime')"
      else if (period === 'month') filter = "o.created_at >= datetime('now', '-30 days', 'localtime')"
      return queryAll(`SELECT oi.product_name, SUM(oi.quantity) as total_qty, SUM(oi.subtotal) as total_sales FROM order_items oi JOIN orders o ON oi.order_id = o.id WHERE ${filter} AND o.status != 'cancelled' GROUP BY oi.product_name ORDER BY total_sales DESC LIMIT 10`)
    },
    getCategorySales: (period?: string) => {
      let filter = "date(o.created_at) = date('now', 'localtime')"
      if (period === 'week') filter = "o.created_at >= datetime('now', '-7 days', 'localtime')"
      else if (period === 'month') filter = "o.created_at >= datetime('now', '-30 days', 'localtime')"
      return queryAll(`SELECT c.name, c.color, COALESCE(SUM(oi.subtotal), 0) as total FROM order_items oi JOIN orders o ON oi.order_id = o.id JOIN products p ON oi.product_id = p.id RIGHT JOIN categories c ON p.category_id = c.id WHERE ${filter} AND o.status != 'cancelled' GROUP BY c.id ORDER BY total DESC`)
    },
    getPaymentMethodDistribution: (period?: string) => {
      let filter = "date(created_at) = date('now', 'localtime')"
      if (period === 'week') filter = "created_at >= datetime('now', '-7 days', 'localtime')"
      else if (period === 'month') filter = "created_at >= datetime('now', '-30 days', 'localtime')"
      return queryAll(`SELECT payment_method, COUNT(*) as count, COALESCE(SUM(total), 0) as total FROM orders WHERE ${filter} AND status != 'cancelled' AND payment_method IS NOT NULL GROUP BY payment_method ORDER BY count DESC`)
    },
    getEmployeeSales: (period?: string) => {
      let filter = "date(o.created_at) = date('now', 'localtime')"
      if (period === 'week') filter = "o.created_at >= datetime('now', '-7 days', 'localtime')"
      else if (period === 'month') filter = "o.created_at >= datetime('now', '-30 days', 'localtime')"
      return queryAll(`SELECT u.name, u.id, COUNT(*) as order_count, COALESCE(SUM(o.total), 0) as total_sales FROM orders o JOIN users u ON o.employee_id = u.id WHERE ${filter} AND o.status != 'cancelled' GROUP BY u.id ORDER BY total_sales DESC`)
    },
    exportSin: async (filters?: any) => {
      // For mobile: generate a downloadable blob URL
      const data = await generateExcelZip(filters)
      return data
    },
    getCustomerHistory: (customerName: string) => {
      return queryOne("SELECT COUNT(*) as visit_count, MAX(created_at) as last_visit FROM orders WHERE customer_name = ? AND status != 'cancelled'", [customerName])
    },
  },
  users: {
    list: () => queryAll('SELECT id, name, email, role, pin, is_active, created_at FROM users ORDER BY name'),
    create: (data: any) => {
      run('INSERT INTO users (name, email, password, role, pin) VALUES (?, ?, ?, ?, ?)',
        [data.name, data.email, data.password, data.role, data.pin || null])
      return { id: 1 }
    },
    update: (id: number, data: any) => {
      run('UPDATE users SET name=?, email=?, role=?, pin=? WHERE id=?',
        [data.name, data.email, data.role, data.pin || null, id])
      return { updated: true }
    },
    toggleActive: (id: number) => {
      run('UPDATE users SET is_active = CASE WHEN is_active = 1 THEN 0 ELSE 1 END WHERE id = ?', [id])
      return { updated: true }
    },
    delete: (id: number) => {
      run('DELETE FROM users WHERE id = ?', [id])
      return { deleted: true }
    },
  },
  settings: {
    get: (key: string) => {
      const r = queryOne('SELECT value FROM settings WHERE key = ?', [key])
      return r?.value || null
    },
    set: (key: string, value: string) => {
      run('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)', [key, value])
      return Promise.resolve()
    },
    getAll: () => {
      const rows = queryAll('SELECT key, value FROM settings')
      const result: Record<string, string> = {}
      for (const r of rows) result[r.key] = r.value
      return result
    },
  },
  shifts: {
    open: (data: { employeeId: number; openingAmount: number; notes?: string }) => {
      run("INSERT INTO cash_shifts (employee_id, opening_amount, status, notes) VALUES (?, ?, 'open', ?)",
        [data.employeeId, data.openingAmount, data.notes || null])
      return { id: 1 }
    },
    close: (data: { id: number; closingAmount: number; notes?: string }) => {
      run("UPDATE cash_shifts SET closing_amount=?, closed_at=datetime('now','localtime'), status='closed', notes=? WHERE id=?",
        [data.closingAmount, data.notes || null, data.id])
      return { updated: true }
    },
    current: () => {
      return queryOne("SELECT cs.*, u.name as employee_name FROM cash_shifts cs LEFT JOIN users u ON cs.employee_id = u.id WHERE cs.status = 'open' ORDER BY cs.opened_at DESC LIMIT 1")
    },
    list: () => {
      return queryAll('SELECT cs.*, u.name as employee_name FROM cash_shifts cs LEFT JOIN users u ON cs.employee_id = u.id ORDER BY cs.opened_at DESC')
    },
  },
  printer: {
    printTicket: async () => ({ printed: true }),
    printCombined: async () => ({ printed: true }),
  },
}
