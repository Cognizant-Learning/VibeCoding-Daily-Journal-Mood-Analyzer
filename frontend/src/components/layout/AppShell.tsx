import { NavLink, Outlet } from 'react-router-dom'

const navItems = [
  { to: '/new', label: 'Write' },
  { to: '/history', label: 'History' },
  { to: '/dashboard', label: 'Trends' },
]

export default function AppShell() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <header style={{
        background: 'var(--color-surface)',
        borderBottom: '1px solid var(--color-border)',
        padding: '0 var(--spacing-lg)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 56,
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}>
        <span style={{
          fontFamily: 'var(--font-sans)',
          fontSize: 18,
          color: 'var(--color-accent)',
          fontWeight: 600,
        }}>
          Daily Journal
        </span>
        <nav style={{ display: 'flex', gap: 'var(--spacing-md)' }}>
          {navItems.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              style={({ isActive }) => ({
                fontSize: 14,
                fontFamily: 'var(--font-ui)',
                color: isActive ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                fontWeight: isActive ? 600 : 400,
                padding: '4px 0',
                borderBottom: isActive ? '2px solid var(--color-accent)' : '2px solid transparent',
              })}
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main style={{ flex: 1, padding: 'var(--spacing-lg)', maxWidth: 720, margin: '0 auto', width: '100%' }}>
        <Outlet />
      </main>
    </div>
  )
}
