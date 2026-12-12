'use client'

import { FormEvent, ReactNode, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  loginMerchant,
  logoutMerchant,
  registerMerchant,
  type AuthResult,
  type MerchantSession,
} from './auth-actions'

type Role = 'Administrador' | 'Vendedor' | 'Inventario'
type View =
  | 'Inicio'
  | 'Productos'
  | 'Clientes'
  | 'Pedidos'
  | 'Ventas'
  | 'Inventario'
  | 'Proveedores'
  | 'Presupuesto'
  | 'Reportes'
  | 'Configuración'
type Product = {
  id: number
  sku: string
  name: string
  category: string
  price: number
  stock: number
  min: number
  active: boolean
}
type Client = {
  id: number
  name: string
  document: string
  phone: string
  email: string
}
type Order = {
  id: number
  client: string
  product: string
  qty: number
  total: number
  status: 'Pendiente' | 'Confirmado' | 'Cancelado'
  date: string
}
type Sale = {
  id: number
  client: string
  product: string
  qty: number
  total: number
  date: string
}
type Expense = {
  id: number
  concept: string
  category: string
  amount: number
}
type Settings = {
  businessName: string
  ownerName: string
  city: string
  phone: string
  lowStockAlerts: boolean
  monthlySummary: boolean
  costPercentage: number
}

const seedProducts: Product[] = [
  {
    id: 1,
    sku: 'BEB-001',
    name: 'Café premium 500 g',
    category: 'Bebidas',
    price: 28500,
    stock: 6,
    min: 8,
    active: true,
  },
  {
    id: 2,
    sku: 'ALI-014',
    name: 'Granola artesanal',
    category: 'Alimentos',
    price: 18900,
    stock: 24,
    min: 10,
    active: true,
  },
  {
    id: 3,
    sku: 'ASE-008',
    name: 'Jabón líquido 1 L',
    category: 'Aseo',
    price: 16200,
    stock: 4,
    min: 5,
    active: true,
  },
  {
    id: 4,
    sku: 'BEB-019',
    name: 'Té verde caja x20',
    category: 'Bebidas',
    price: 13500,
    stock: 17,
    min: 7,
    active: true,
  },
  {
    id: 5,
    sku: 'ALI-021',
    name: 'Galletas integrales',
    category: 'Alimentos',
    price: 9800,
    stock: 32,
    min: 12,
    active: true,
  },
]

const seedClients: Client[] = [
  {
    id: 1,
    name: 'María González',
    document: '52.418.230',
    phone: '310 456 7890',
    email: 'maria.g@example.com',
  },
  {
    id: 2,
    name: 'Tienda El Portal',
    document: '901.245.789',
    phone: '601 702 1840',
    email: 'compras@elportal.co',
  },
  {
    id: 3,
    name: 'Carlos Ramírez',
    document: '79.520.416',
    phone: '315 802 1456',
    email: 'carlos.r@example.com',
  },
]

const seedOrders: Order[] = [
  {
    id: 1048,
    client: 'Tienda El Portal',
    product: 'Granola artesanal',
    qty: 4,
    total: 75600,
    status: 'Pendiente',
    date: 'Hoy, 9:42 a. m.',
  },
  {
    id: 1047,
    client: 'María González',
    product: 'Café premium 500 g',
    qty: 2,
    total: 57000,
    status: 'Confirmado',
    date: 'Ayer, 4:15 p. m.',
  },
  {
    id: 1046,
    client: 'Carlos Ramírez',
    product: 'Té verde caja x20',
    qty: 3,
    total: 40500,
    status: 'Pendiente',
    date: 'Ayer, 11:08 a. m.',
  },
]

const money = (value: number) =>
  new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value)
const today = () =>
  new Intl.DateTimeFormat('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date())

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    home: (
      <>
        <path d="m3 11 9-8 9 8" />
        <path d="M5 10v10h14V10M9 20v-6h6v6" />
      </>
    ),
    box: (
      <>
        <path d="m4 7 8-4 8 4-8 4-8-4Z" />
        <path d="M4 7v10l8 4 8-4V7M12 11v10" />
      </>
    ),
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    clipboard: (
      <>
        <rect x="5" y="4" width="14" height="17" rx="2" />
        <path d="M9 4V2h6v2M9 10h6M9 15h6" />
      </>
    ),
    cart: (
      <>
        <circle cx="9" cy="20" r="1" />
        <circle cx="19" cy="20" r="1" />
        <path d="M3 4h2l2.4 11h11l2-7H6" />
      </>
    ),
    chart: (
      <>
        <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    alert: (
      <>
        <path d="M10.3 3.7 2.5 18a2 2 0 0 0 1.8 3h15.4a2 2 0 0 0 1.8-3L13.7 3.7a2 2 0 0 0-3.4 0Z" />
        <path d="M12 9v4M12 17h.01" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14M13 6l6 6-6 6" />
      </>
    ),
    download: (
      <>
        <path d="M12 3v12M7 10l5 5 5-5" />
        <path d="M4 21h16" />
      </>
    ),
    logout: (
      <>
        <path d="M10 17l5-5-5-5M15 12H3" />
        <path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5" />
      </>
    ),
    eye: (
      <>
        <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" />
        <circle cx="12" cy="12" r="2.5" />
      </>
    ),
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    check: <path d="m5 12 4 4L19 6" />,
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />
      </>
    ),
    chevron: <path d="m9 18 6-6-6-6" />,
    edit: (
      <>
        <path d="m14 4 6 6L9 21H3v-6L14 4Z" />
        <path d="m12 6 6 6" />
      </>
    ),
    map: (
      <>
        <path d="m9 18-6 3V6l6-3 6 3 6-3v15l-6 3-6-3Z" />
        <path d="M9 3v15M15 6v15" />
      </>
    ),
    wallet: (
      <>
        <path d="M3 6h16v14H3a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14" />
        <path d="M15 10h7v6h-7a3 3 0 0 1 0-6Z" />
      </>
    ),
    bot: (
      <>
        <rect x="4" y="7" width="16" height="13" rx="3" />
        <path d="M12 3v4M8 12h.01M16 12h.01M8 16h8" />
      </>
    ),
    send: (
      <>
        <path d="m22 2-7 20-4-9-9-4Z" />
        <path d="M22 2 11 13" />
      </>
    ),
    route: (
      <>
        <circle cx="6" cy="19" r="3" />
        <circle cx="18" cy="5" r="3" />
        <path d="M6 16c0-6 12-2 12-8" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" />
      </>
    ),
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  )
}

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="logo-wrap">
      <div className="logo-mark">
        <span />
        <span />
        <span />
      </div>
      {!compact && (
        <div>
          <strong>NexoStock</strong>
          <small>Gestión comercial</small>
        </div>
      )}
    </div>
  )
}

const roleViews: Record<Role, View[]> = {
  Administrador: [
    'Inicio',
    'Productos',
    'Clientes',
    'Pedidos',
    'Ventas',
    'Inventario',
    'Proveedores',
    'Presupuesto',
    'Reportes',
    'Configuración',
  ],
  Vendedor: ['Inicio', 'Clientes', 'Pedidos', 'Ventas'],
  Inventario: ['Inicio', 'Productos', 'Inventario', 'Proveedores', 'Reportes'],
}

const viewIcon: Record<View, string> = {
  Inicio: 'home',
  Productos: 'box',
  Clientes: 'users',
  Pedidos: 'clipboard',
  Ventas: 'cart',
  Inventario: 'box',
  Proveedores: 'map',
  Presupuesto: 'wallet',
  Reportes: 'chart',
  Configuración: 'settings',
}

function Login() {
  const router = useRouter()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [show, setShow] = useState(false)
  const [pending, setPending] = useState(false)
  const [result, setResult] = useState<AuthResult | null>(null)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPending(true)
    setResult(null)
    const data = new FormData(event.currentTarget)
    const response =
      mode === 'login'
        ? await loginMerchant({
            email: String(data.get('email') || ''),
            password: String(data.get('password') || ''),
          })
        : await registerMerchant({
            name: String(data.get('name') || ''),
            businessName: String(data.get('businessName') || ''),
            phone: String(data.get('phone') || ''),
            email: String(data.get('email') || ''),
            password: String(data.get('password') || ''),
            confirmPassword: String(data.get('confirmPassword') || ''),
          })
    setPending(false)
    setResult(response)
    if (response.ok) router.refresh()
  }

  const fieldError = (name: string) => (result && !result.ok ? result.fields?.[name] : undefined)

  return (
    <main className="login-page">
      <section className="login-brand-panel">
        <Logo />
        <div className="brand-copy">
          <span className="eyebrow light">Control simple. Decisiones claras.</span>
          <h1>
            Tu negocio,
            <br />
            siempre bajo control.
          </h1>
          <p>Organiza productos, pedidos y ventas con una herramienta pensada para comerciantes.</p>
          <div className="feature-list">
            <div>
              <Icon name="check" />
              <span>
                <b>Cuenta propia y segura</b>
                <small>Tu sesión se mantiene separada del panel administrativo.</small>
              </span>
            </div>
            <div>
              <Icon name="check" />
              <span>
                <b>Inventario actualizado</b>
                <small>Consulta existencias y recibe alertas a tiempo.</small>
              </span>
            </div>
            <div>
              <Icon name="check" />
              <span>
                <b>Decisiones con información</b>
                <small>Ventas, presupuesto y proveedores siempre a la mano.</small>
              </span>
            </div>
          </div>
        </div>
        <div className="brand-footer">
          <span>NexoStock para comerciantes</span>
          <span>Datos protegidos</span>
        </div>
      </section>

      <section className="login-form-panel merchant-auth-panel">
        <div className="login-mobile-logo">
          <Logo />
        </div>
        <div className="login-card merchant-auth-card">
          <span className="eyebrow">Bienvenido a NexoStock</span>
          <h2>{mode === 'login' ? 'Inicia sesión' : 'Crea tu cuenta'}</h2>
          <p className="muted">
            {mode === 'login'
              ? 'Accede al espacio de trabajo de tu negocio.'
              : 'Empieza a organizar tu negocio en pocos pasos.'}
          </p>

          <div className="auth-tabs" role="tablist" aria-label="Acceso a NexoStock">
            <button
              type="button"
              className={mode === 'login' ? 'active' : ''}
              onClick={() => {
                setMode('login')
                setResult(null)
              }}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              className={mode === 'register' ? 'active' : ''}
              onClick={() => {
                setMode('register')
                setResult(null)
              }}
            >
              Crear cuenta
            </button>
          </div>

          <form className="merchant-auth-form" onSubmit={submit}>
            {mode === 'register' && (
              <div className="signup-grid">
                <label>
                  Nombre del responsable
                  <input
                    name="name"
                    autoComplete="name"
                    placeholder="Ej. Diana Pachón"
                    aria-invalid={Boolean(fieldError('name'))}
                  />
                  {fieldError('name') && (
                    <small className="field-error">{fieldError('name')}</small>
                  )}
                </label>
                <label>
                  Nombre del negocio
                  <input
                    name="businessName"
                    autoComplete="organization"
                    placeholder="Ej. Tienda El Portal"
                    aria-invalid={Boolean(fieldError('businessName'))}
                  />
                  {fieldError('businessName') && (
                    <small className="field-error">{fieldError('businessName')}</small>
                  )}
                </label>
                <label className="signup-full">
                  Teléfono de contacto <span>(opcional)</span>
                  <input name="phone" autoComplete="tel" placeholder="300 000 0000" />
                </label>
              </div>
            )}
            <label>
              Correo electrónico
              <input
                required
                name="email"
                type="email"
                autoComplete="email"
                placeholder="comerciante@negocio.com"
                aria-invalid={Boolean(fieldError('email'))}
              />
              {fieldError('email') && <small className="field-error">{fieldError('email')}</small>}
            </label>
            <label>
              Contraseña
              <div className="password-field">
                <input
                  required
                  name="password"
                  minLength={mode === 'register' ? 8 : undefined}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  type={show ? 'text' : 'password'}
                  placeholder={mode === 'register' ? 'Mínimo 8 caracteres' : 'Tu contraseña'}
                  aria-invalid={Boolean(fieldError('password'))}
                />
                <button
                  type="button"
                  onClick={() => setShow(!show)}
                  aria-label="Mostrar contraseña"
                >
                  <Icon name="eye" />
                </button>
              </div>
              {fieldError('password') && (
                <small className="field-error">{fieldError('password')}</small>
              )}
            </label>
            {mode === 'register' && (
              <label>
                Confirmar contraseña
                <input
                  required
                  name="confirmPassword"
                  minLength={8}
                  autoComplete="new-password"
                  type={show ? 'text' : 'password'}
                  placeholder="Repite tu contraseña"
                  aria-invalid={Boolean(fieldError('confirmPassword'))}
                />
                {fieldError('confirmPassword') && (
                  <small className="field-error">{fieldError('confirmPassword')}</small>
                )}
              </label>
            )}
            {mode === 'register' && (
              <label className="terms-check">
                <input required type="checkbox" />{' '}
                <span>
                  Acepto usar información comercial autorizada y comprendo que esta es una versión
                  académica.
                </span>
              </label>
            )}
            {result && !result.ok && (
              <div className="form-error">
                <Icon name="alert" size={16} />
                {result.error}
              </div>
            )}
            <button className="primary wide" type="submit" disabled={pending}>
              {pending
                ? 'Procesando...'
                : mode === 'login'
                  ? 'Ingresar a mi negocio'
                  : 'Crear cuenta de comerciante'}
              {!pending && <Icon name="arrow" />}
            </button>
          </form>
          <div className="secure-note">
            <Icon name="check" />
            <span>
              <b>Sesión protegida</b>Tu contraseña se procesa de forma segura y nunca se guarda en
              el navegador.
            </span>
          </div>
        </div>
        <small className="login-help">NexoStock v1.0 · Gestión comercial</small>
      </section>
    </main>
  )
}

function Modal({
  title,
  subtitle,
  children,
  onClose,
}: {
  title: string
  subtitle?: string
  children: ReactNode
  onClose: () => void
}) {
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-head">
          <div>
            <h3>{title}</h3>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button className="icon-button" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="empty">
      <Icon name="search" size={28} />
      <p>{text}</p>
    </div>
  )
}

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const value = window.localStorage.getItem(key)
    return value ? (JSON.parse(value) as T) : fallback
  } catch {
    return fallback
  }
}

function readNumber(key: string, fallback: number) {
  if (typeof window === 'undefined') return fallback
  const value = Number(window.localStorage.getItem(key))
  return Number.isFinite(value) && value > 0 ? value : fallback
}

export default function App({ initialUser }: { initialUser: MerchantSession | null }) {
  const router = useRouter()
  const [mounted, setMounted] = useState(false)
  const [session, setSession] = useState<{
    id: string
    role: Role
    name: string
    businessName: string
    email: string
  } | null>(initialUser ? { ...initialUser, role: 'Administrador' } : null)
  const [view, setView] = useState<View>('Inicio')
  const [mobileNav, setMobileNav] = useState(false)
  const [modal, setModal] = useState<'product' | 'client' | 'order' | 'sale' | 'adjust' | null>(
    null,
  )
  const [search, setSearch] = useState('')
  const [toast, setToast] = useState('')
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [products, setProducts] = useState<Product[]>(() =>
    readStorage(`${initialUser?.id || 'signed-out'}:nexostock-products`, seedProducts),
  )
  const [clients, setClients] = useState<Client[]>(() =>
    readStorage(`${initialUser?.id || 'signed-out'}:nexostock-clients`, seedClients),
  )
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage(`${initialUser?.id || 'signed-out'}:nexostock-orders`, seedOrders),
  )
  const [sales, setSales] = useState<Sale[]>(() =>
    readStorage(`${initialUser?.id || 'signed-out'}:nexostock-sales`, [
      {
        id: 2041,
        client: 'María González',
        product: 'Granola artesanal',
        qty: 2,
        total: 37800,
        date: 'Hoy',
      },
      {
        id: 2040,
        client: 'Carlos Ramírez',
        product: 'Galletas integrales',
        qty: 3,
        total: 29400,
        date: 'Ayer',
      },
    ]),
  )
  const [expenses, setExpenses] = useState<Expense[]>(() =>
    readStorage(`${initialUser?.id || 'signed-out'}:nexostock-expenses`, [
      {
        id: 1,
        concept: 'Arriendo del local',
        category: 'Fijo',
        amount: 850000,
      },
      {
        id: 2,
        concept: 'Servicios públicos',
        category: 'Fijo',
        amount: 210000,
      },
      {
        id: 3,
        concept: 'Publicidad local',
        category: 'Variable',
        amount: 120000,
      },
    ]),
  )
  const [monthlyGoal, setMonthlyGoal] = useState(() =>
    readNumber(`${initialUser?.id || 'signed-out'}:nexostock-monthly-goal`, 2500000),
  )
  const [settings, setSettings] = useState<Settings>(() =>
    readStorage(`${initialUser?.id || 'signed-out'}:nexostock-settings`, {
      businessName: initialUser?.businessName || 'Negocio Demo',
      ownerName: 'Diana Pachón',
      city: 'Bogotá, Colombia',
      phone: '300 000 0000',
      lowStockAlerts: true,
      monthlySummary: true,
      costPercentage: 60,
    }),
  )

  useEffect(() => {
    setMounted(true)
  }, [])
  useEffect(() => {
    localStorage.setItem(
      `${session?.id || initialUser?.id || 'signed-out'}:nexostock-products`,
      JSON.stringify(products),
    )
  }, [products])
  useEffect(() => {
    localStorage.setItem(
      `${session?.id || initialUser?.id || 'signed-out'}:nexostock-clients`,
      JSON.stringify(clients),
    )
  }, [clients])
  useEffect(() => {
    localStorage.setItem(
      `${session?.id || initialUser?.id || 'signed-out'}:nexostock-orders`,
      JSON.stringify(orders),
    )
  }, [orders])
  useEffect(() => {
    localStorage.setItem(
      `${session?.id || initialUser?.id || 'signed-out'}:nexostock-sales`,
      JSON.stringify(sales),
    )
  }, [sales])
  useEffect(() => {
    localStorage.setItem(
      `${session?.id || initialUser?.id || 'signed-out'}:nexostock-expenses`,
      JSON.stringify(expenses),
    )
  }, [expenses])
  useEffect(() => {
    localStorage.setItem(
      `${session?.id || initialUser?.id || 'signed-out'}:nexostock-monthly-goal`,
      String(monthlyGoal),
    )
  }, [monthlyGoal])
  useEffect(() => {
    localStorage.setItem(
      `${session?.id || initialUser?.id || 'signed-out'}:nexostock-settings`,
      JSON.stringify(settings),
    )
  }, [settings])
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(''), 2800)
      return () => clearTimeout(t)
    }
  }, [toast])

  const alertProducts = products.filter((p) => p.active && p.stock <= p.min)
  const totalSales = sales.reduce((sum, s) => sum + s.total, 0)
  const filteredProducts = products.filter((p) =>
    `${p.name} ${p.sku} ${p.category}`.toLowerCase().includes(search.toLowerCase()),
  )
  const filteredClients = clients.filter((c) =>
    `${c.name} ${c.document} ${c.email}`.toLowerCase().includes(search.toLowerCase()),
  )

  const notify = (message: string) => {
    setToast(message)
    setModal(null)
  }
  const navigate = (next: View) => {
    setView(next)
    setSearch('')
    setMobileNav(false)
  }

  if (!session) return <Login />
  if (!mounted)
    return (
      <main className="session-loading">
        <Logo />
        <span />
        <p>Preparando el espacio de tu negocio...</p>
      </main>
    )

  const addProduct = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const sku = String(data.get('sku')).trim().toUpperCase()
    const price = Number(data.get('price')),
      stock = Number(data.get('stock')),
      min = Number(data.get('min'))
    if (products.some((p) => p.sku === sku)) return setToast('No se guardó: el SKU ya existe.')
    if (price <= 0 || stock < 0 || min < 0)
      return setToast('Revisa precio, existencias y stock mínimo.')
    setProducts([
      ...products,
      {
        id: Date.now(),
        sku,
        name: String(data.get('name')),
        category: String(data.get('category')),
        price,
        stock,
        min,
        active: true,
      },
    ])
    notify('Producto creado correctamente.')
  }

  const addClient = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const d = new FormData(e.currentTarget)
    setClients([
      ...clients,
      {
        id: Date.now(),
        name: String(d.get('name')),
        document: String(d.get('document')),
        phone: String(d.get('phone')),
        email: String(d.get('email')),
      },
    ])
    notify('Cliente registrado correctamente.')
  }

  const addOrder = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const d = new FormData(e.currentTarget),
      product = products.find((p) => p.id === Number(d.get('product')))!
    const qty = Number(d.get('qty'))
    setOrders([
      {
        id: Math.max(...orders.map((o) => o.id), 1000) + 1,
        client: String(d.get('client')),
        product: product.name,
        qty,
        total: product.price * qty,
        status: 'Pendiente',
        date: 'Ahora',
      },
      ...orders,
    ])
    notify('Pedido creado. El inventario no fue descontado.')
  }

  const addSale = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const d = new FormData(e.currentTarget),
      product = products.find((p) => p.id === Number(d.get('product')))!
    const qty = Number(d.get('qty'))
    if (qty > product.stock)
      return setToast(`Venta rechazada: solo hay ${product.stock} unidades disponibles.`)
    setProducts(products.map((p) => (p.id === product.id ? { ...p, stock: p.stock - qty } : p)))
    setSales([
      {
        id: Math.max(...sales.map((s) => s.id), 2000) + 1,
        client: String(d.get('client')),
        product: product.name,
        qty,
        total: product.price * qty,
        date: 'Ahora',
      },
      ...sales,
    ])
    notify('Venta registrada e inventario actualizado.')
  }

  const adjustStock = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const d = new FormData(e.currentTarget),
      id = Number(d.get('product')),
      stock = Number(d.get('stock'))
    if (stock < 0) return setToast('Las existencias no pueden ser negativas.')
    setProducts(products.map((p) => (p.id === id ? { ...p, stock } : p)))
    notify('Existencias actualizadas.')
  }

  const exportFile = (type: 'csv' | 'json') => {
    const csv = `SKU,Producto,Categoria,Precio,Existencias,Minimo\n${products.map((p) => `${p.sku},"${p.name}",${p.category},${p.price},${p.stock},${p.min}`).join('\n')}`
    const content =
      type === 'csv'
        ? csv
        : JSON.stringify(
            {
              exportedAt: new Date().toISOString(),
              products,
              clients,
              orders,
              sales,
            },
            null,
            2,
          )
    const blob = new Blob([content], {
      type: type === 'csv' ? 'text/csv' : 'application/json',
    })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `nexostock-${type === 'csv' ? 'reporte.csv' : 'respaldo.json'}`
    a.click()
    URL.revokeObjectURL(a.href)
    setToast(type === 'csv' ? 'Reporte CSV descargado.' : 'Copia de respaldo descargada.')
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? 'open' : ''}`}>
        <div className="sidebar-top">
          <Logo />
          <button className="mobile-close" onClick={() => setMobileNav(false)}>
            <Icon name="close" />
          </button>
        </div>
        <nav>
          <span className="nav-label">Menú principal</span>
          {roleViews[session.role].map((item) => (
            <button
              key={item}
              className={view === item ? 'active' : ''}
              onClick={() => navigate(item)}
            >
              <Icon name={viewIcon[item]} />
              <span>{item}</span>
              {item === 'Productos' && alertProducts.length > 0 && (
                <small>{alertProducts.length}</small>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="user-chip">
            <span>
              {session.name
                .split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('')}
            </span>
            <div>
              <b>{session.name}</b>
              <small>{session.role}</small>
            </div>
          </div>
          <button
            className="logout"
            onClick={async () => {
              await logoutMerchant()
              setSession(null)
              setView('Inicio')
              router.refresh()
            }}
          >
            <Icon name="logout" />
            Cerrar sesión
          </button>
          <p>Cuenta de comerciante · Sesión protegida</p>
        </div>
      </aside>
      {mobileNav && <div className="nav-scrim" onClick={() => setMobileNav(false)} />}

      <main className="main-area">
        <header className="topbar">
          <button className="menu-button" onClick={() => setMobileNav(true)}>
            <Icon name="menu" />
          </button>
          <div className="mobile-brand">
            <Logo compact />
          </div>
          <div className="topbar-date">
            <span>{today()}</span>
            <b>{settings.businessName}</b>
          </div>
          <button
            className="notification"
            aria-label="Abrir alertas del asistente"
            onClick={() => setAssistantOpen(true)}
          >
            <Icon name="bell" />
            {settings.lowStockAlerts && alertProducts.length > 0 && <span />}
          </button>
        </header>

        <div className="content">
          {view === 'Inicio' && (
            <Dashboard
              session={session}
              products={products}
              orders={orders}
              sales={sales}
              alerts={alertProducts}
              totalSales={totalSales}
              onNavigate={navigate}
              onAction={setModal}
            />
          )}
          {view === 'Productos' && (
            <Products
              products={filteredProducts}
              alerts={alertProducts.length}
              search={search}
              setSearch={setSearch}
              setModal={setModal}
              toggle={(id) =>
                setProducts(products.map((p) => (p.id === id ? { ...p, active: !p.active } : p)))
              }
            />
          )}
          {view === 'Clientes' && (
            <Clients
              clients={filteredClients}
              search={search}
              setSearch={setSearch}
              setModal={setModal}
            />
          )}
          {view === 'Pedidos' && (
            <Orders
              orders={orders}
              setModal={setModal}
              update={(id, status) => {
                setOrders(orders.map((o) => (o.id === id ? { ...o, status } : o)))
                setToast(`Pedido #${id} actualizado.`)
              }}
            />
          )}
          {view === 'Ventas' && <Sales sales={sales} setModal={setModal} />}
          {view === 'Inventario' && (
            <Inventory products={products} sales={sales} setModal={setModal} />
          )}
          {view === 'Proveedores' && <Suppliers products={products} />}
          {view === 'Presupuesto' && (
            <Budget
              sales={sales}
              expenses={expenses}
              goal={monthlyGoal}
              costPercentage={settings.costPercentage}
              enabled={settings.monthlySummary}
              setGoal={setMonthlyGoal}
              addExpense={(expense) => {
                setExpenses([...expenses, expense])
                setToast('Gasto agregado al presupuesto del mes.')
              }}
              removeExpense={(id) => setExpenses(expenses.filter((expense) => expense.id !== id))}
            />
          )}
          {view === 'Reportes' && (
            <Reports
              products={products}
              sales={sales}
              alerts={alertProducts}
              onExport={exportFile}
            />
          )}
          {view === 'Configuración' && (
            <Configuration
              settings={settings}
              setSettings={setSettings}
              onSaved={() => setToast('Configuración guardada correctamente.')}
            />
          )}
        </div>
      </main>

      <Assistant
        open={assistantOpen}
        setOpen={setAssistantOpen}
        role={session.role}
        products={products}
        sales={sales}
        expenses={expenses}
        settings={settings}
        navigate={navigate}
      />

      {toast && (
        <div className="toast">
          <Icon
            name={
              toast.includes('rechazada') || toast.includes('No se') || toast.includes('Revisa')
                ? 'alert'
                : 'check'
            }
          />
          {toast}
        </div>
      )}

      {modal === 'product' && (
        <Modal
          title="Nuevo producto"
          subtitle="Agrega una referencia al catálogo."
          onClose={() => setModal(null)}
        >
          <form className="modal-form" onSubmit={addProduct}>
            <div className="field-row">
              <label>
                SKU
                <input required name="sku" placeholder="Ej. ALI-025" />
              </label>
              <label>
                Categoría
                <select name="category">
                  <option>Alimentos</option>
                  <option>Bebidas</option>
                  <option>Aseo</option>
                  <option>Otros</option>
                </select>
              </label>
            </div>
            <label>
              Nombre del producto
              <input required name="name" placeholder="Nombre descriptivo" />
            </label>
            <div className="field-row three">
              <label>
                Precio
                <input required name="price" type="number" min="1" placeholder="$ 0" />
              </label>
              <label>
                Existencias
                <input required name="stock" type="number" min="0" defaultValue="0" />
              </label>
              <label>
                Stock mínimo
                <input required name="min" type="number" min="0" defaultValue="5" />
              </label>
            </div>
            <ModalActions close={() => setModal(null)} submit="Guardar producto" />
          </form>
        </Modal>
      )}

      {modal === 'client' && (
        <Modal
          title="Nuevo cliente"
          subtitle="Registra sus datos básicos de contacto."
          onClose={() => setModal(null)}
        >
          <form className="modal-form" onSubmit={addClient}>
            <label>
              Nombre o razón social
              <input required name="name" placeholder="Ej. Distribuidora Central" />
            </label>
            <div className="field-row">
              <label>
                Documento
                <input required name="document" placeholder="NIT o cédula" />
              </label>
              <label>
                Teléfono
                <input required name="phone" placeholder="300 000 0000" />
              </label>
            </div>
            <label>
              Correo electrónico
              <input required name="email" type="email" placeholder="correo@ejemplo.com" />
            </label>
            <ModalActions close={() => setModal(null)} submit="Guardar cliente" />
          </form>
        </Modal>
      )}

      {modal === 'order' && (
        <Modal
          title="Crear pedido"
          subtitle="Los pedidos no reservan ni descuentan inventario."
          onClose={() => setModal(null)}
        >
          <form className="modal-form" onSubmit={addOrder}>
            <label>
              Cliente
              <select required name="client">
                {clients.map((c) => (
                  <option key={c.id}>{c.name}</option>
                ))}
              </select>
            </label>
            <div className="field-row">
              <label>
                Producto
                <select required name="product">
                  {products
                    .filter((p) => p.active)
                    .map((p) => (
                      <option value={p.id} key={p.id}>
                        {p.name} · {money(p.price)}
                      </option>
                    ))}
                </select>
              </label>
              <label>
                Cantidad
                <input required name="qty" type="number" min="1" defaultValue="1" />
              </label>
            </div>
            <div className="inline-note">
              <Icon name="alert" />
              Al confirmar, el pedido cambiará de estado pero no afectará las existencias.
            </div>
            <ModalActions close={() => setModal(null)} submit="Crear pedido" />
          </form>
        </Modal>
      )}

      {modal === 'sale' && (
        <Modal
          title="Registrar venta"
          subtitle="Validaremos las existencias antes de guardar."
          onClose={() => setModal(null)}
        >
          <form className="modal-form" onSubmit={addSale}>
            <label>
              Cliente
              <select required name="client">
                {clients.map((c) => (
                  <option key={c.id}>{c.name}</option>
                ))}
              </select>
            </label>
            <div className="field-row">
              <label>
                Producto
                <select required name="product">
                  {products
                    .filter((p) => p.active)
                    .map((p) => (
                      <option value={p.id} key={p.id}>
                        {p.name} · {p.stock} disponibles
                      </option>
                    ))}
                </select>
              </label>
              <label>
                Cantidad
                <input required name="qty" type="number" min="1" defaultValue="1" />
              </label>
            </div>
            <div className="inline-note success">
              <Icon name="check" />
              Una venta válida descuenta automáticamente las unidades del inventario.
            </div>
            <ModalActions close={() => setModal(null)} submit="Registrar venta" />
          </form>
        </Modal>
      )}

      {modal === 'adjust' && (
        <Modal
          title="Ajustar existencias"
          subtitle="Registra el conteo físico actual del producto."
          onClose={() => setModal(null)}
        >
          <form className="modal-form" onSubmit={adjustStock}>
            <label>
              Producto
              <select required name="product">
                {products
                  .filter((p) => p.active)
                  .map((p) => (
                    <option value={p.id} key={p.id}>
                      {p.name} · actual: {p.stock}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Nueva cantidad disponible
              <input required name="stock" type="number" min="0" defaultValue="0" />
            </label>
            <ModalActions close={() => setModal(null)} submit="Actualizar existencias" />
          </form>
        </Modal>
      )}
    </div>
  )
}

function ModalActions({ close, submit }: { close: () => void; submit: string }) {
  return (
    <div className="modal-actions">
      <button type="button" className="secondary" onClick={close}>
        Cancelar
      </button>
      <button className="primary" type="submit">
        {submit}
      </button>
    </div>
  )
}

function PageHead({
  eyebrow,
  title,
  text,
  action,
  actionLabel,
}: {
  eyebrow: string
  title: string
  text: string
  action?: () => void
  actionLabel?: string
}) {
  return (
    <div className="page-head">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
      {action && (
        <button className="primary" onClick={action}>
          <Icon name="plus" />
          {actionLabel}
        </button>
      )}
    </div>
  )
}

function Dashboard({
  session,
  products,
  orders,
  sales,
  alerts,
  totalSales,
  onNavigate,
  onAction,
}: {
  session: { role: Role; name: string }
  products: Product[]
  orders: Order[]
  sales: Sale[]
  alerts: Product[]
  totalSales: number
  onNavigate: (v: View) => void
  onAction: (v: 'product' | 'client' | 'order' | 'sale' | 'adjust') => void
}) {
  const pending = orders.filter((o) => o.status === 'Pendiente').length
  return (
    <>
      <PageHead
        eyebrow={`Panel de ${session.role.toLowerCase()}`}
        title={`Hola, ${session.name.split(' ')[0]}`}
        text="Aquí tienes un resumen de lo que está pasando en tu negocio."
      />
      <section className="stats-grid">
        <article>
          <div className="stat-icon blue">
            <Icon name="box" />
          </div>
          <span>Productos activos</span>
          <strong>{products.filter((p) => p.active).length}</strong>
          <small>{products.reduce((s, p) => s + p.stock, 0)} unidades en total</small>
        </article>
        <article>
          <div className="stat-icon amber">
            <Icon name="clipboard" />
          </div>
          <span>Pedidos pendientes</span>
          <strong>{pending}</strong>
          <small>{orders.length} pedidos registrados</small>
        </article>
        <article>
          <div className="stat-icon green">
            <Icon name="cart" />
          </div>
          <span>Ventas acumuladas</span>
          <strong>{money(totalSales)}</strong>
          <small>{sales.length} ventas en la demo</small>
        </article>
        <article className={alerts.length ? 'alert-stat' : ''}>
          <div className="stat-icon red">
            <Icon name="alert" />
          </div>
          <span>Alertas de stock</span>
          <strong>{alerts.length}</strong>
          <small>Requieren tu atención</small>
        </article>
      </section>
      <section className="dashboard-grid">
        <div className="panel">
          <div className="panel-head">
            <div>
              <h2>Pedidos recientes</h2>
              <p>Últimos movimientos registrados</p>
            </div>
            <button className="link-button" onClick={() => onNavigate('Pedidos')}>
              Ver todos <Icon name="arrow" size={16} />
            </button>
          </div>
          <div className="order-list">
            {orders.slice(0, 4).map((o) => (
              <div className="order-row" key={o.id}>
                <div className="order-id">#{o.id}</div>
                <div className="grow">
                  <b>{o.client}</b>
                  <small>
                    {o.qty} × {o.product}
                  </small>
                </div>
                <div className="order-total">
                  <b>{money(o.total)}</b>
                  <Status status={o.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="panel">
          <div className="panel-head">
            <div>
              <h2>Inventario bajo</h2>
              <p>Productos en nivel mínimo</p>
            </div>
            <button className="link-button" onClick={() => onNavigate('Productos')}>
              Revisar <Icon name="arrow" size={16} />
            </button>
          </div>
          {alerts.length ? (
            <div className="alert-list">
              {alerts.map((p) => (
                <div key={p.id}>
                  <span className="product-dot">{p.name[0]}</span>
                  <div className="grow">
                    <b>{p.name}</b>
                    <small>
                      {p.sku} · mínimo {p.min}
                    </small>
                  </div>
                  <strong>
                    {p.stock} <small>uds.</small>
                  </strong>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState text="No hay alertas de inventario." />
          )}
        </div>
      </section>
      <section className="quick-section">
        <div>
          <h2>Acciones rápidas</h2>
          <p>Empieza una tarea frecuente</p>
        </div>
        <div className="quick-grid">
          {session.role !== 'Inventario' && (
            <button onClick={() => onAction('sale')}>
              <span className="quick-icon green">
                <Icon name="cart" />
              </span>
              <span>
                <b>Registrar venta</b>
                <small>Descuenta el inventario</small>
              </span>
              <Icon name="chevron" />
            </button>
          )}
          {session.role !== 'Inventario' && (
            <button onClick={() => onAction('order')}>
              <span className="quick-icon amber">
                <Icon name="clipboard" />
              </span>
              <span>
                <b>Crear pedido</b>
                <small>Registra una solicitud</small>
              </span>
              <Icon name="chevron" />
            </button>
          )}
          {session.role !== 'Vendedor' && (
            <button onClick={() => onAction('adjust')}>
              <span className="quick-icon blue">
                <Icon name="box" />
              </span>
              <span>
                <b>Ajustar inventario</b>
                <small>Actualiza existencias</small>
              </span>
              <Icon name="chevron" />
            </button>
          )}
        </div>
      </section>
    </>
  )
}

function Toolbar({
  search,
  setSearch,
  placeholder,
}: {
  search: string
  setSearch: (s: string) => void
  placeholder: string
}) {
  return (
    <div className="toolbar">
      <div className="search-box">
        <Icon name="search" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={placeholder}
        />
      </div>
    </div>
  )
}

function Products({
  products,
  alerts,
  search,
  setSearch,
  setModal,
  toggle,
}: {
  products: Product[]
  alerts: number
  search: string
  setSearch: (s: string) => void
  setModal: (m: 'product' | 'adjust') => void
  toggle: (id: number) => void
}) {
  return (
    <>
      <PageHead
        eyebrow="Catálogo e inventario"
        title="Productos"
        text="Consulta, crea y controla las existencias de tu catálogo."
        action={() => setModal('product')}
        actionLabel="Nuevo producto"
      />
      {alerts > 0 && (
        <div className="warning-banner">
          <Icon name="alert" />
          <div>
            <b>{alerts} productos necesitan atención</b>
            <span>Su existencia alcanzó o bajó del nivel mínimo.</span>
          </div>
          <button onClick={() => setSearch('')}>Revisar ahora</button>
        </div>
      )}
      <div className="panel table-panel">
        <div className="table-toolbar">
          <Toolbar
            search={search}
            setSearch={setSearch}
            placeholder="Buscar por nombre, SKU o categoría..."
          />
          <button className="secondary" onClick={() => setModal('adjust')}>
            <Icon name="edit" />
            Ajustar stock
          </button>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Existencias</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>
                    <div className="product-cell">
                      <span>{p.name[0]}</span>
                      <div>
                        <b>{p.name}</b>
                        <small>{p.sku}</small>
                      </div>
                    </div>
                  </td>
                  <td>{p.category}</td>
                  <td>
                    <b>{money(p.price)}</b>
                  </td>
                  <td>
                    <div className="stock-cell">
                      <b className={p.stock <= p.min ? 'low' : ''}>{p.stock}</b>
                      <small>Mín. {p.min}</small>
                    </div>
                  </td>
                  <td>
                    <span className={`pill ${p.active ? 'active-pill' : 'inactive-pill'}`}>
                      {p.active ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>
                    <button className="text-action" onClick={() => toggle(p.id)}>
                      {p.active ? 'Desactivar' : 'Activar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!products.length && <EmptyState text="No encontramos productos con esa búsqueda." />}
        </div>
      </div>
    </>
  )
}

function Clients({
  clients,
  search,
  setSearch,
  setModal,
}: {
  clients: Client[]
  search: string
  setSearch: (s: string) => void
  setModal: (m: 'client') => void
}) {
  return (
    <>
      <PageHead
        eyebrow="Directorio comercial"
        title="Clientes"
        text="Mantén organizada la información de tus compradores."
        action={() => setModal('client')}
        actionLabel="Nuevo cliente"
      />
      <div className="panel table-panel">
        <div className="table-toolbar">
          <Toolbar
            search={search}
            setSearch={setSearch}
            placeholder="Buscar por nombre, documento o correo..."
          />
          <span className="record-count">{clients.length} registros</span>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Documento</th>
                <th>Teléfono</th>
                <th>Correo</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {clients.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div className="client-cell">
                      <span>
                        {c.name
                          .split(' ')
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join('')}
                      </span>
                      <b>{c.name}</b>
                    </div>
                  </td>
                  <td>{c.document}</td>
                  <td>{c.phone}</td>
                  <td>{c.email}</td>
                  <td>
                    <span className="pill active-pill">Activo</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!clients.length && <EmptyState text="No encontramos clientes con esa búsqueda." />}
        </div>
      </div>
    </>
  )
}

function Status({ status }: { status: Order['status'] }) {
  return <span className={`pill status-${status.toLowerCase()}`}>{status}</span>
}

function Orders({
  orders,
  setModal,
  update,
}: {
  orders: Order[]
  setModal: (m: 'order') => void
  update: (id: number, s: Order['status']) => void
}) {
  return (
    <>
      <PageHead
        eyebrow="Seguimiento comercial"
        title="Pedidos"
        text="Crea y consulta las solicitudes de tus clientes."
        action={() => setModal('order')}
        actionLabel="Crear pedido"
      />
      <div className="info-banner">
        <Icon name="alert" />
        <span>
          <b>Recuerda:</b> los pedidos no reservan inventario. Solo una venta registrada descuenta
          existencias.
        </span>
      </div>
      <div className="panel table-panel">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Cliente</th>
                <th>Detalle</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <b>#{o.id}</b>
                    <small className="block">{o.date}</small>
                  </td>
                  <td>
                    <b>{o.client}</b>
                  </td>
                  <td>
                    {o.qty} × {o.product}
                  </td>
                  <td>
                    <b>{money(o.total)}</b>
                  </td>
                  <td>
                    <Status status={o.status} />
                  </td>
                  <td>
                    <div className="row-actions">
                      {o.status === 'Pendiente' ? (
                        <>
                          <button onClick={() => update(o.id, 'Confirmado')}>Confirmar</button>
                          <button className="danger-text" onClick={() => update(o.id, 'Cancelado')}>
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <span>—</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

function Sales({ sales, setModal }: { sales: Sale[]; setModal: (m: 'sale') => void }) {
  return (
    <>
      <PageHead
        eyebrow="Movimientos de caja"
        title="Ventas"
        text="Registra ventas con validación automática de existencias."
        action={() => setModal('sale')}
        actionLabel="Registrar venta"
      />
      <div className="mini-stats">
        <div>
          <span>Ventas registradas</span>
          <strong>{sales.length}</strong>
        </div>
        <div>
          <span>Valor acumulado</span>
          <strong>{money(sales.reduce((s, x) => s + x.total, 0))}</strong>
        </div>
        <div>
          <span>Unidades vendidas</span>
          <strong>{sales.reduce((s, x) => s + x.qty, 0)}</strong>
        </div>
      </div>
      <div className="panel table-panel">
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Venta</th>
                <th>Cliente</th>
                <th>Producto</th>
                <th>Cantidad</th>
                <th>Total</th>
                <th>Fecha</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((s) => (
                <tr key={s.id}>
                  <td>
                    <b>#{s.id}</b>
                  </td>
                  <td>{s.client}</td>
                  <td>{s.product}</td>
                  <td>{s.qty} unidades</td>
                  <td>
                    <b>{money(s.total)}</b>
                  </td>
                  <td>{s.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}

function Reports({
  products,
  sales,
  alerts,
  onExport,
}: {
  products: Product[]
  sales: Sale[]
  alerts: Product[]
  onExport: (t: 'csv' | 'json') => void
}) {
  const categories = useMemo(() => [...new Set(products.map((p) => p.category))], [products])
  const max = Math.max(
    ...categories.map((c) =>
      products.filter((p) => p.category === c).reduce((s, p) => s + p.stock, 0),
    ),
    1,
  )
  return (
    <>
      <PageHead
        eyebrow="Datos para decidir"
        title="Reportes"
        text="Consulta el estado general y descarga una copia de tu información."
      />
      <section className="report-grid">
        <div className="panel report-card">
          <div className="panel-head">
            <div>
              <h2>Inventario por categoría</h2>
              <p>Unidades disponibles actualmente</p>
            </div>
            <span className="stat-icon blue">
              <Icon name="chart" />
            </span>
          </div>
          <div className="bar-list">
            {categories.map((c) => {
              const total = products
                .filter((p) => p.category === c)
                .reduce((s, p) => s + p.stock, 0)
              return (
                <div key={c}>
                  <div>
                    <span>{c}</span>
                    <b>{total} uds.</b>
                  </div>
                  <div className="bar">
                    <span style={{ width: `${(total / max) * 100}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        <div className="panel report-card">
          <div className="panel-head">
            <div>
              <h2>Resumen de operación</h2>
              <p>Indicadores de la sesión local</p>
            </div>
            <span className="stat-icon green">
              <Icon name="cart" />
            </span>
          </div>
          <div className="summary-list">
            <div>
              <span>Valor del inventario</span>
              <b>{money(products.reduce((s, p) => s + p.price * p.stock, 0))}</b>
            </div>
            <div>
              <span>Ventas acumuladas</span>
              <b>{money(sales.reduce((s, v) => s + v.total, 0))}</b>
            </div>
            <div>
              <span>Referencias con alerta</span>
              <b className="red-text">{alerts.length}</b>
            </div>
          </div>
        </div>
      </section>
      <section className="panel export-panel">
        <div>
          <span className="eyebrow">Exportar información</span>
          <h2>Lleva tus datos contigo</h2>
          <p>Descarga un reporte de inventario o una copia completa de respaldo.</p>
        </div>
        <div className="export-actions">
          <button className="secondary" onClick={() => onExport('csv')}>
            <Icon name="download" />
            <span>
              <b>Reporte CSV</b>
              <small>Inventario para hoja de cálculo</small>
            </span>
          </button>
          <button className="primary" onClick={() => onExport('json')}>
            <Icon name="download" />
            <span>
              <b>Copia JSON</b>
              <small>Respaldo completo de la demo</small>
            </span>
          </button>
        </div>
      </section>
      <div className="privacy-note">
        <Icon name="alert" />
        <span>
          Los archivos exportados contienen únicamente los datos demostrativos guardados en este
          navegador. No uses información sensible real.
        </span>
      </div>
    </>
  )
}

function Inventory({
  products,
  sales,
  setModal,
}: {
  products: Product[]
  sales: Sale[]
  setModal: (modal: 'adjust') => void
}) {
  const totalUnits = products.reduce((sum, product) => sum + product.stock, 0)
  const lowStock = products.filter((product) => product.stock <= product.min)
  const outOfStock = products.filter((product) => product.stock === 0)
  const value = products.reduce((sum, product) => sum + product.stock * product.price, 0)

  return (
    <>
      <PageHead
        eyebrow="Control de existencias"
        title="Inventario"
        text="Supervisa niveles, productos agotados y movimientos recientes."
        action={() => setModal('adjust')}
        actionLabel="Ajustar existencias"
      />
      <section className="inventory-stats">
        <article>
          <span className="stat-icon blue">
            <Icon name="box" />
          </span>
          <div>
            <small>Unidades disponibles</small>
            <strong>{totalUnits}</strong>
            <p>En {products.filter((product) => product.active).length} referencias activas</p>
          </div>
        </article>
        <article>
          <span className="stat-icon green">
            <Icon name="wallet" />
          </span>
          <div>
            <small>Valor comercial</small>
            <strong>{money(value)}</strong>
            <p>Calculado con precios de venta</p>
          </div>
        </article>
        <article className={lowStock.length ? 'warning' : ''}>
          <span className="stat-icon amber">
            <Icon name="alert" />
          </span>
          <div>
            <small>Stock bajo</small>
            <strong>{lowStock.length}</strong>
            <p>Referencias por reponer</p>
          </div>
        </article>
        <article className={outOfStock.length ? 'danger' : ''}>
          <span className="stat-icon red">
            <Icon name="close" />
          </span>
          <div>
            <small>Productos agotados</small>
            <strong>{outOfStock.length}</strong>
            <p>Requieren atención inmediata</p>
          </div>
        </article>
      </section>
      <section className="inventory-layout">
        <div className="panel inventory-levels">
          <div className="panel-head">
            <div>
              <h2>Niveles de inventario</h2>
              <p>Existencias frente al nivel mínimo</p>
            </div>
            <span className="inventory-legend">
              <i /> Saludable <i /> Bajo
            </span>
          </div>
          <div className="level-list">
            {products
              .filter((product) => product.active)
              .map((product) => {
                const target = Math.max(product.min * 2, 1)
                const percent = Math.min((product.stock / target) * 100, 100)
                const low = product.stock <= product.min
                return (
                  <div className="level-row" key={product.id}>
                    <span className="product-dot">{product.name[0]}</span>
                    <div className="level-info">
                      <div>
                        <b>{product.name}</b>
                        <small>
                          {product.sku} · mín. {product.min}
                        </small>
                      </div>
                      <div className={`stock-bar ${low ? 'low' : ''}`}>
                        <span style={{ width: `${percent}%` }} />
                      </div>
                    </div>
                    <strong className={low ? 'red-text' : ''}>
                      {product.stock}
                      <small> uds.</small>
                    </strong>
                  </div>
                )
              })}
          </div>
        </div>
        <div className="panel movement-panel">
          <div className="panel-head">
            <div>
              <h2>Movimientos recientes</h2>
              <p>Salidas generadas por ventas</p>
            </div>
          </div>
          <div className="movement-list">
            {sales.slice(0, 6).map((sale) => (
              <div key={sale.id}>
                <span className="movement-icon">
                  <Icon name="arrow" size={16} />
                </span>
                <div>
                  <b>{sale.product}</b>
                  <small>
                    Venta #{sale.id} · {sale.client}
                  </small>
                </div>
                <strong>-{sale.qty} uds.</strong>
              </div>
            ))}
            {!sales.length && <EmptyState text="Aún no hay movimientos de salida." />}
          </div>
        </div>
      </section>
      {lowStock.length > 0 && (
        <div className="inventory-action-banner">
          <Icon name="bot" />
          <div>
            <b>Nexo recomienda reponer {lowStock.length} productos</b>
            <span>Consulta Proveedores para comparar precios y encontrar una ruta.</span>
          </div>
        </div>
      )}
    </>
  )
}

function Configuration({
  settings,
  setSettings,
  onSaved,
}: {
  settings: Settings
  setSettings: (settings: Settings) => void
  onSaved: () => void
}) {
  const [draft, setDraft] = useState(settings)
  const update = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    setDraft((current) => ({ ...current, [key]: value }))

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSettings(draft)
    onSaved()
  }

  return (
    <>
      <PageHead
        eyebrow="Preferencias del sistema"
        title="Configuración"
        text="Personaliza los datos del negocio, las alertas y los cálculos financieros."
      />
      <form className="settings-layout" onSubmit={save}>
        <section className="panel settings-section">
          <div className="settings-heading">
            <span className="settings-icon">
              <Icon name="home" />
            </span>
            <div>
              <h2>Información del negocio</h2>
              <p>Estos datos identifican tu espacio de trabajo.</p>
            </div>
          </div>
          <div className="settings-fields">
            <label>
              Nombre del negocio
              <input
                value={draft.businessName}
                onChange={(event) => update('businessName', event.target.value)}
                required
              />
            </label>
            <label>
              Propietario o responsable
              <input
                value={draft.ownerName}
                onChange={(event) => update('ownerName', event.target.value)}
                required
              />
            </label>
            <div className="field-row">
              <label>
                Ciudad
                <input
                  value={draft.city}
                  onChange={(event) => update('city', event.target.value)}
                />
              </label>
              <label>
                Teléfono
                <input
                  value={draft.phone}
                  onChange={(event) => update('phone', event.target.value)}
                />
              </label>
            </div>
          </div>
        </section>
        <section className="panel settings-section">
          <div className="settings-heading">
            <span className="settings-icon">
              <Icon name="bell" />
            </span>
            <div>
              <h2>Notificaciones</h2>
              <p>Elige qué avisos quieres recibir del asistente.</p>
            </div>
          </div>
          <div className="toggle-list">
            <label className="toggle-row">
              <span>
                <b>Alertas de inventario bajo</b>
                <small>Muestra avisos en la campana y el Asistente Nexo.</small>
              </span>
              <input
                type="checkbox"
                checked={draft.lowStockAlerts}
                onChange={(event) => update('lowStockAlerts', event.target.checked)}
              />
              <i />
            </label>
            <label className="toggle-row">
              <span>
                <b>Resumen financiero mensual</b>
                <small>Mantiene activo el seguimiento de la meta y el balance.</small>
              </span>
              <input
                type="checkbox"
                checked={draft.monthlySummary}
                onChange={(event) => update('monthlySummary', event.target.checked)}
              />
              <i />
            </label>
          </div>
        </section>
        <section className="panel settings-section">
          <div className="settings-heading">
            <span className="settings-icon">
              <Icon name="wallet" />
            </span>
            <div>
              <h2>Parámetros financieros</h2>
              <p>Ajusta la estimación utilizada en pérdidas y ganancias.</p>
            </div>
          </div>
          <div className="cost-setting">
            <div>
              <b>Costo estimado de mercancía</b>
              <small>Porcentaje promedio sobre el valor de cada venta.</small>
            </div>
            <div className="percentage-input">
              <input
                type="number"
                min="1"
                max="99"
                value={draft.costPercentage}
                onChange={(event) => update('costPercentage', Number(event.target.value))}
              />
              <span>%</span>
            </div>
          </div>
          <div className="settings-note">
            <Icon name="alert" />
            Este valor afecta inmediatamente el cálculo de ganancias y pérdidas del presupuesto.
          </div>
        </section>
        <div className="settings-actions">
          <span>Los cambios se guardan únicamente en este navegador.</span>
          <button className="primary" type="submit">
            <Icon name="check" /> Guardar configuración
          </button>
        </div>
      </form>
    </>
  )
}

const supplierData = [
  {
    name: 'Distribuciones Andina',
    category: 'Alimentos',
    rating: 4.8,
    distance: '3,2 km',
    delivery: 'Entrega en 24 h',
    price: 12400,
    saving: 18,
    address: 'Paloquemao, Bogotá',
  },
  {
    name: 'Central de Bebidas',
    category: 'Bebidas',
    rating: 4.7,
    distance: '5,8 km',
    delivery: 'Entrega el mismo día',
    price: 10500,
    saving: 14,
    address: 'Los Mártires, Bogotá',
  },
  {
    name: 'Aseo Mayorista Capital',
    category: 'Aseo',
    rating: 4.9,
    distance: '7,1 km',
    delivery: 'Entrega en 48 h',
    price: 11800,
    saving: 22,
    address: 'Puente Aranda, Bogotá',
  },
]

function Suppliers({ products }: { products: Product[] }) {
  const [category, setCategory] = useState('Todos')
  const lowCategories = new Set(
    products.filter((product) => product.stock <= product.min).map((product) => product.category),
  )
  const suppliers =
    category === 'Todos'
      ? supplierData
      : supplierData.filter((supplier) => supplier.category === category)

  const openRoute = (supplier: (typeof supplierData)[number]) => {
    const destination = encodeURIComponent(`${supplier.name}, ${supplier.address}`)
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${destination}`,
      '_blank',
      'noopener,noreferrer',
    )
  }

  return (
    <>
      <PageHead
        eyebrow="Abastecimiento inteligente"
        title="Proveedores recomendados"
        text="Compara opciones demostrativas y encuentra una ruta para abastecer tu negocio."
      />
      <div className="supplier-disclaimer">
        <Icon name="alert" />
        <span>
          <b>Verifica antes de comprar.</b> Precios, calificaciones y tiempos son ejemplos del
          prototipo; confirma la información directamente con cada proveedor.
        </span>
      </div>
      <div className="supplier-filters">
        {['Todos', 'Alimentos', 'Bebidas', 'Aseo'].map((item) => (
          <button
            key={item}
            className={category === item ? 'active' : ''}
            onClick={() => setCategory(item)}
          >
            {item}
            {lowCategories.has(item) && <span />}
          </button>
        ))}
      </div>
      <section className="supplier-grid">
        {suppliers.map((supplier, index) => (
          <article className="panel supplier-card" key={supplier.name}>
            <div className="supplier-card-top">
              <span className="supplier-avatar">{supplier.name[0]}</span>
              <div>
                <span className="supplier-rank">
                  {index === 0 ? 'Mejor opción' : 'Proveedor verificado'}
                </span>
                <h2>{supplier.name}</h2>
                <p>{supplier.address}</p>
              </div>
              <span className="rating">★ {supplier.rating}</span>
            </div>
            <div className="supplier-offer">
              <div>
                <small>Precio de referencia desde</small>
                <strong>{money(supplier.price)}</strong>
                <span>por unidad</span>
              </div>
              <div className="saving-badge">
                Ahorro estimado
                <b>{supplier.saving}%</b>
              </div>
            </div>
            <div className="supplier-meta">
              <span>
                <Icon name="route" size={16} /> {supplier.distance}
              </span>
              <span>
                <Icon name="box" size={16} /> {supplier.delivery}
              </span>
            </div>
            <div className="supplier-actions">
              <button className="primary" onClick={() => openRoute(supplier)}>
                <Icon name="map" size={17} /> Ver ruta en Maps
              </button>
              <button
                className="secondary"
                onClick={() =>
                  window.open(
                    `https://www.google.com/search?q=${encodeURIComponent(`${supplier.name} proveedor ${supplier.category} Bogotá precios`)}`,
                    '_blank',
                    'noopener,noreferrer',
                  )
                }
              >
                Comparar precios
              </button>
            </div>
          </article>
        ))}
      </section>
      <section className="panel reorder-panel">
        <div>
          <span className="eyebrow">Lista sugerida de compra</span>
          <h2>Productos que necesitan reposición</h2>
          <p>Calculada para recuperar el doble del nivel mínimo.</p>
        </div>
        <div className="reorder-list">
          {products
            .filter((product) => product.stock <= product.min)
            .map((product) => (
              <div key={product.id}>
                <span className="product-dot">{product.name[0]}</span>
                <div>
                  <b>{product.name}</b>
                  <small>
                    {product.sku} · {product.category}
                  </small>
                </div>
                <strong>Comprar {Math.max(product.min * 2 - product.stock, 1)} uds.</strong>
              </div>
            ))}
        </div>
      </section>
    </>
  )
}

function Budget({
  sales,
  expenses,
  goal,
  costPercentage,
  enabled,
  setGoal,
  addExpense,
  removeExpense,
}: {
  sales: Sale[]
  expenses: Expense[]
  goal: number
  costPercentage: number
  enabled: boolean
  setGoal: (value: number) => void
  addExpense: (expense: Expense) => void
  removeExpense: (id: number) => void
}) {
  const income = sales.reduce((sum, sale) => sum + sale.total, 0)
  const estimatedCost = Math.round(income * (costPercentage / 100))
  const operatingExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0)
  const profit = income - estimatedCost - operatingExpenses
  const progress = Math.min((income / Math.max(goal, 1)) * 100, 100)

  const submitExpense = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    addExpense({
      id: Date.now(),
      concept: String(data.get('concept')),
      category: String(data.get('category')),
      amount: Number(data.get('amount')),
    })
    event.currentTarget.reset()
  }

  return (
    <>
      <PageHead
        eyebrow="Salud financiera"
        title="Presupuesto del mes"
        text="Controla ingresos, gastos y el balance estimado de tu negocio."
      />
      {!enabled && (
        <div className="finance-disabled">
          <Icon name="alert" />
          <span>
            El resumen financiero mensual está desactivado en Configuración. Los datos permanecen
            disponibles, pero Nexo no enviará recordatorios sobre esta meta.
          </span>
        </div>
      )}
      <section className="budget-hero panel">
        <div>
          <span>Meta de ventas mensual</span>
          <div className="goal-input">
            <span>$</span>
            <input
              aria-label="Meta mensual"
              type="number"
              min="1"
              value={goal}
              onChange={(event) => setGoal(Number(event.target.value))}
            />
          </div>
          <div className="goal-progress">
            <span style={{ width: `${progress}%` }} />
          </div>
          <small>
            {progress.toFixed(0)}% alcanzado · faltan {money(Math.max(goal - income, 0))}
          </small>
        </div>
        <div className="budget-health">
          <span className={profit >= 0 ? 'positive' : 'negative'}>
            <Icon name={profit >= 0 ? 'chart' : 'alert'} />
          </span>
          <div>
            <small>Resultado estimado</small>
            <strong>{profit >= 0 ? 'Ganancia' : 'Pérdida'}</strong>
            <b className={profit >= 0 ? 'positive-text' : 'red-text'}>{money(Math.abs(profit))}</b>
          </div>
        </div>
      </section>
      <section className="finance-grid">
        <article className="finance-card income">
          <span>
            <Icon name="arrow" /> Ingresos por ventas
          </span>
          <strong>{money(income)}</strong>
          <small>{sales.length} ventas registradas</small>
        </article>
        <article className="finance-card costs">
          <span>
            <Icon name="box" /> Costo estimado de mercancía
          </span>
          <strong>{money(estimatedCost)}</strong>
          <small>Estimación del {costPercentage}% de las ventas</small>
        </article>
        <article className="finance-card expenses">
          <span>
            <Icon name="wallet" /> Gastos operativos
          </span>
          <strong>{money(operatingExpenses)}</strong>
          <small>{expenses.length} gastos del mes</small>
        </article>
      </section>
      <section className="budget-layout">
        <div className="panel expense-list">
          <div className="panel-head">
            <div>
              <h2>Detalle de gastos</h2>
              <p>Costos fijos y variables del mes</p>
            </div>
          </div>
          {expenses.map((expense) => (
            <div className="expense-row" key={expense.id}>
              <span className="expense-icon">
                <Icon name="wallet" size={17} />
              </span>
              <div>
                <b>{expense.concept}</b>
                <small>{expense.category}</small>
              </div>
              <strong>{money(expense.amount)}</strong>
              <button
                onClick={() => removeExpense(expense.id)}
                aria-label={`Eliminar ${expense.concept}`}
              >
                <Icon name="close" size={15} />
              </button>
            </div>
          ))}
        </div>
        <form className="panel expense-form" onSubmit={submitExpense}>
          <div>
            <span className="eyebrow">Nuevo movimiento</span>
            <h2>Agregar gasto</h2>
            <p>Inclúyelo para mantener actualizado el balance.</p>
          </div>
          <label>
            Concepto
            <input name="concept" required placeholder="Ej. Transporte" />
          </label>
          <label>
            Categoría
            <select name="category">
              <option>Fijo</option>
              <option>Variable</option>
              <option>Imprevisto</option>
            </select>
          </label>
          <label>
            Valor
            <input name="amount" required min="1" type="number" placeholder="$ 0" />
          </label>
          <button className="primary" type="submit">
            <Icon name="plus" /> Agregar al presupuesto
          </button>
        </form>
      </section>
      <div className="calculation-note">
        <Icon name="alert" />
        <span>
          El costo de mercancía es una estimación demostrativa del {costPercentage}% de las ventas,
          valor definido en Configuración. Para un resultado contable real, registra el costo de
          compra de cada producto y consulta a un profesional.
        </span>
      </div>
    </>
  )
}

function Assistant({
  open,
  setOpen,
  role,
  products,
  sales,
  expenses,
  settings,
  navigate,
}: {
  open: boolean
  setOpen: (value: boolean) => void
  role: Role
  products: Product[]
  sales: Sale[]
  expenses: Expense[]
  settings: Settings
  navigate: (view: View) => void
}) {
  const alerts = settings.lowStockAlerts
    ? products.filter((product) => product.stock <= product.min)
    : []
  const outOfStock = products.filter((product) => product.stock === 0)
  const income = sales.reduce((sum, sale) => sum + sale.total, 0)
  const balance =
    income -
    income * (settings.costPercentage / 100) -
    expenses.reduce((sum, expense) => sum + expense.amount, 0)
  const [messages, setMessages] = useState<
    {
      from: 'bot' | 'user'
      text: string
    }[]
  >([])
  const [input, setInput] = useState('')

  useEffect(() => {
    if (open && messages.length === 0) {
      const stockMessage = outOfStock.length
        ? `${outOfStock.length} producto(s) están agotados y requieren reposición inmediata.`
        : alerts.length
          ? `${alerts.length} producto(s) están en nivel mínimo. Puedo ayudarte a encontrar proveedores.`
          : 'Tu inventario está saludable: no hay productos en nivel mínimo.'
      setMessages([
        {
          from: 'bot',
          text: `Hola, soy Nexo, tu asistente. ${stockMessage}`,
        },
      ])
    }
  }, [open, messages.length, alerts.length, outOfStock.length])

  const answer = (question: string) => {
    const normalized = question.toLowerCase()
    let response =
      'Puedo ayudarte con inventario, proveedores, presupuesto y ventas. Prueba preguntando “¿qué debo reponer?”.'
    if (
      normalized.includes('stock') ||
      normalized.includes('reponer') ||
      normalized.includes('agot')
    ) {
      response = alerts.length
        ? `Debes reponer ${alerts.map((product) => `${product.name} (${product.stock} uds.)`).join(', ')}. Te recomiendo comprar hasta alcanzar el doble de su mínimo.`
        : 'No hay productos por debajo del mínimo en este momento.'
    } else if (
      normalized.includes('proveedor') ||
      normalized.includes('precio') ||
      normalized.includes('ruta')
    ) {
      response =
        'Tengo 3 opciones demostrativas comparadas por precio, distancia y calificación. Abre Proveedores para revisar las rutas y verificar los precios actuales.'
    } else if (
      normalized.includes('presupuesto') ||
      normalized.includes('ganancia') ||
      normalized.includes('pérdida') ||
      normalized.includes('balance')
    ) {
      response = settings.monthlySummary
        ? `Tu balance estimado es ${money(balance)}. Incluye ingresos por ${money(income)}, costo de mercancía estimado al ${settings.costPercentage}% y los gastos registrados.`
        : 'El resumen financiero mensual está desactivado. Puedes activarlo desde Configuración.'
    } else if (normalized.includes('venta')) {
      response = `Llevas ${sales.length} ventas por ${money(income)}. Cada venta válida descuenta automáticamente el inventario.`
    }
    setMessages((current) => [
      ...current,
      { from: 'user', text: question },
      { from: 'bot', text: response },
    ])
    setInput('')
  }

  const goTo = (target: View) => {
    navigate(target)
    setOpen(false)
  }

  return (
    <>
      {!open && (
        <button className="assistant-fab" onClick={() => setOpen(true)}>
          <Icon name="bot" />
          <span>Asistente Nexo</span>
          {alerts.length > 0 && <b>{alerts.length}</b>}
        </button>
      )}
      {open && (
        <aside className="assistant-panel" aria-label="Asistente Nexo">
          <div className="assistant-head">
            <span className="assistant-avatar">
              <Icon name="bot" />
            </span>
            <div>
              <b>Asistente Nexo</b>
              <small>
                <span /> Activo · Respuestas de la demo
              </small>
            </div>
            <button onClick={() => setOpen(false)}>
              <Icon name="close" />
            </button>
          </div>
          {alerts.length > 0 && (
            <div className="assistant-alert">
              <Icon name="alert" />
              <span>
                <b>{outOfStock.length ? `${outOfStock.length} agotados` : 'Stock bajo'}</b>
                {alerts.length} referencias requieren atención
              </span>
              <button onClick={() => goTo('Productos')}>Ver</button>
            </div>
          )}
          <div className="assistant-messages">
            {messages.map((message, index) => (
              <div className={`message ${message.from}`} key={`${message.from}-${index}`}>
                {message.text}
              </div>
            ))}
          </div>
          <div className="assistant-suggestions">
            <button onClick={() => answer('¿Qué debo reponer?')}>¿Qué debo reponer?</button>
            <button onClick={() => goTo('Proveedores')}>Buscar proveedores</button>
            {role === 'Administrador' && (
              <button onClick={() => goTo('Presupuesto')}>Ver balance del mes</button>
            )}
          </div>
          <form
            className="assistant-input"
            onSubmit={(event) => {
              event.preventDefault()
              if (input.trim()) answer(input.trim())
            }}
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Escribe una pregunta..."
            />
            <button aria-label="Enviar pregunta">
              <Icon name="send" size={17} />
            </button>
          </form>
          <p className="assistant-foot">Asistente basado en reglas y datos locales de la demo.</p>
        </aside>
      )}
    </>
  )
}
