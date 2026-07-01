import initSqlJs, { Database as SqlJsDatabase } from 'sql.js'

let db: SqlJsDatabase | null = null

export async function initDatabase(): Promise<void> {
  if (db) return

  const SQL = await initSqlJs({
    locateFile: (file: string) => `https://sql.js.org/dist/${file}`
  })

  const saved = localStorage.getItem('quickbite_db')
  if (saved) {
    const binaryStr = atob(saved)
    const bytes = new Uint8Array(binaryStr.length)
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i)
    }
    db = new SQL.Database(bytes)
  } else {
    db = new SQL.Database()
    initializeSchema(db)
    seedData(db)
  }

  ;(window as any).__db = db
}

function saveDb() {
  if (!db) return
  const data = db.export()
  const bytes = new Uint8Array(data)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  localStorage.setItem('quickbite_db', btoa(binary))
}

function initializeSchema(db: SqlJsDatabase) {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('admin', 'employee')),
      pin TEXT,
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now', 'localtime')),
      created_by INTEGER REFERENCES users(id)
    );
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      icon TEXT NOT NULL,
      color TEXT DEFAULT '#FF6B35',
      is_active INTEGER DEFAULT 1,
      "order" INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      category_id INTEGER REFERENCES categories(id),
      image_path TEXT,
      is_active INTEGER DEFAULT 1,
      stock INTEGER DEFAULT -1,
      sku TEXT UNIQUE,
      created_at TEXT DEFAULT (datetime('now', 'localtime'))
    );
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL UNIQUE,
      customer_name TEXT,
      customer_nit TEXT,
      service_type TEXT NOT NULL CHECK(service_type IN ('mesa', 'para_llevar', 'delivery')),
      table_number INTEGER,
      subtotal REAL NOT NULL,
      discount REAL DEFAULT 0,
      total REAL NOT NULL,
      payment_method TEXT CHECK(payment_method IN ('efectivo', 'tarjeta', 'qr', 'transferencia')),
      amount_paid REAL,
      "change" REAL DEFAULT 0,
      status TEXT DEFAULT 'completed' CHECK(status IN ('pending', 'preparing', 'ready', 'completed', 'cancelled')),
      employee_id INTEGER REFERENCES users(id),
      created_at TEXT DEFAULT (datetime('now', 'localtime')),
      completed_at TEXT
    );
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER REFERENCES products(id),
      product_name TEXT NOT NULL,
      product_price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      subtotal REAL NOT NULL,
      notes TEXT,
      category_name TEXT DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cash_shifts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employee_id INTEGER REFERENCES users(id),
      opening_amount REAL NOT NULL DEFAULT 0,
      closing_amount REAL,
      opened_at TEXT DEFAULT (datetime('now', 'localtime')),
      closed_at TEXT,
      status TEXT DEFAULT 'open' CHECK(status IN ('open', 'closed')),
      notes TEXT
    );
  `)
}

function seedData(db: SqlJsDatabase) {
  const existing = db.exec("SELECT id FROM users WHERE email = 'admin@quickbite.com'")
  if (existing.length > 0 && existing[0].values.length > 0) return

  db.run("INSERT INTO users (name, email, password, role, pin) VALUES (?, ?, ?, ?, ?)",
    ['Administrador', 'admin@quickbite.com', 'admin123', 'admin', null])

  const cats = [
    { name: 'Hamburguesas', icon: 'Beef', color: '#FF6B35', order: 1 },
    { name: 'Pizzas', icon: 'Pizza', color: '#E91E63', order: 2 },
    { name: 'Bebidas', icon: 'Coffee', color: '#2196F3', order: 3 },
    { name: 'Postres', icon: 'Cookie', color: '#9C27B0', order: 4 },
    { name: 'Ensaladas', icon: 'Salad', color: '#4CAF50', order: 5 },
    { name: 'Papas y Acompañantes', icon: 'CookingPot', color: '#FF9800', order: 6 },
  ]
  for (const c of cats) {
    db.run('INSERT OR IGNORE INTO categories (name, icon, color, "order") VALUES (?, ?, ?, ?)',
      [c.name, c.icon, c.color, c.order])
  }

  const products = [
    { name: 'Combo Clásico', desc: 'Hamburguesa con queso, papas y gaseosa', price: 35.00, cat: 1, stock: 50, sku: 'COM-001' },
    { name: 'Doble Carne', desc: 'Doble hamburguesa con queso, tocino y papas', price: 45.00, cat: 1, stock: 40, sku: 'COM-002' },
    { name: 'Hamburguesa BBQ', desc: 'Hamburguesa con salsa BBQ, aros de cebolla', price: 42.00, cat: 1, stock: 35, sku: 'COM-003' },
    { name: 'Pizza Personal', desc: 'Pizza personal de mozzarella', price: 30.00, cat: 2, stock: 25, sku: 'PIZ-001' },
    { name: 'Pizza Familiar', desc: 'Pizza grande de mozzarella y pepperoni', price: 65.00, cat: 2, stock: 20, sku: 'PIZ-002' },
    { name: 'Pizza Suprema', desc: 'Pizza grande con ingredientes variados', price: 75.00, cat: 2, stock: 15, sku: 'PIZ-003' },
    { name: 'Coca Cola 500ml', desc: 'Gaseosa Coca Cola personal', price: 8.00, cat: 3, stock: 100, sku: 'BEB-001' },
    { name: 'Jugo Natural', desc: 'Jugo natural de naranja o papaya', price: 12.00, cat: 3, stock: 30, sku: 'BEB-002' },
    { name: 'Batido de Fresa', desc: 'Batido cremoso de fresa', price: 18.00, cat: 3, stock: 25, sku: 'BEB-003' },
    { name: 'Brownie con Helado', desc: 'Brownie de chocolate con helado vainilla', price: 15.00, cat: 4, stock: 20, sku: 'POS-001' },
    { name: 'Pastel de Chocolate', desc: 'Porción de pastel de chocolate', price: 18.00, cat: 4, stock: 15, sku: 'POS-002' },
    { name: 'Helado 3 Sabores', desc: 'Helado artesanal 3 sabores', price: 12.00, cat: 4, stock: 40, sku: 'POS-003' },
    { name: 'Ensalada César', desc: 'Ensalada César con pollo', price: 28.00, cat: 5, stock: 20, sku: 'ENS-001' },
    { name: 'Ensalada Mix', desc: 'Ensalada mixta de la casa', price: 22.00, cat: 5, stock: 20, sku: 'ENS-002' },
    { name: 'Papas Fritas Grandes', desc: 'Porción grande de papas fritas crujientes', price: 15.00, cat: 6, stock: 80, sku: 'ACO-001' },
    { name: 'Aros de Cebolla', desc: 'Porción de aros de cebolla empanizados', price: 18.00, cat: 6, stock: 40, sku: 'ACO-002' },
  ]
  for (const p of products) {
    db.run('INSERT OR IGNORE INTO products (name, description, price, category_id, stock, sku) VALUES (?, ?, ?, ?, ?, ?)',
      [p.name, p.desc, p.price, p.cat, p.stock, p.sku])
  }

  const settings = [
    ['business_name', 'QUICKBITE S.R.L.'],
    ['app_name', 'QuickBite POS'],
    ['address', 'Av. Principal 1234'],
    ['phone', '2-1234567'],
    ['city', 'La Paz'],
    ['currency_symbol', 'Bs.'],
    ['print_mode', 'both'],
    ['stock_alert_threshold', '10'],
    ['thank_you_message', 'Gracias por su visita!'],
  ]
  for (const [k, v] of settings) {
    db.run('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)', [k, v])
  }

  saveDb()
}

function queryAll(sql: string, params: any[] = []): any[] {
  const d = (window as any).__db as SqlJsDatabase
  if (!d) return []
  const stmt = d.prepare(sql)
  if (params.length > 0) stmt.bind(params)
  const results: any[] = []
  while (stmt.step()) {
    results.push(stmt.getAsObject())
  }
  stmt.free()
  return results
}

function queryOne(sql: string, params: any[] = []): any | null {
  const results = queryAll(sql, params)
  return results.length > 0 ? results[0] : null
}

function run(sql: string, params: any[] = []) {
  const d = (window as any).__db as SqlJsDatabase
  if (!d) return
  d.run(sql, params)
  saveDb()
}

function generateOrderNumber(): string {
  const year = new Date().getFullYear()
  const r = queryOne("SELECT COUNT(*) as count FROM orders WHERE strftime('%Y', created_at) = ?", [String(year)])
  const seq = ((r?.count || 0) + 1).toString().padStart(3, '0')
  return `QB-${year}-${seq}`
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
      run('INSERT INTO products (name, description, price, category_id, stock, sku) VALUES (?, ?, ?, ?, ?, ?)',
        [data.name, data.description || '', data.price, data.category_id, data.stock || -1, data.sku || null])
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
      run(`INSERT INTO orders (order_number, customer_name, customer_nit, service_type, table_number, subtotal, discount, total, payment_method, amount_paid, "change", employee_id, status, completed_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'completed', datetime('now', 'localtime'))`,
        [orderNumber, data.customerName || 'Consumidor Final', data.customerNIT || null, data.serviceType, data.tableNumber || null,
         data.subtotal, data.discount || 0, data.total, data.paymentMethod, data.amountPaid || data.total, data.change || 0, data.employeeId])
      const order = queryOne('SELECT id FROM orders WHERE order_number = ?', [orderNumber])
      const orderId = order!.id

      for (const item of data.items) {
        run('INSERT INTO order_items (order_id, product_id, product_name, product_price, quantity, subtotal, notes, category_name) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          [orderId, item.productId, item.productName, item.productPrice, item.quantity, item.subtotal, item.notes || null, item.categoryName || ''])
        if (item.productId) {
          run('UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= 0', [item.quantity, item.productId])
        }
      }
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
      sql += ' ORDER BY o.created_at DESC'
      if (filters?.limit) sql += ' LIMIT ?'
      return queryAll(sql, filters?.limit ? [...params, filters.limit] : params)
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
  app: {
    checkActivation: () => {
      const r = queryOne("SELECT value FROM settings WHERE key = 'app_activation'")
      return r?.value === 'activated'
    },
    activate: (key: string) => {
      if (key === 'denys123') {
        run("INSERT OR REPLACE INTO settings (key, value) VALUES ('app_activation', 'activated')")
        return true
      }
      return false
    },
  },
}
