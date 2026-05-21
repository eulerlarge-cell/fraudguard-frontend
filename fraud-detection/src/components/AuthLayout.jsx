import ColorSwipeCarousel from './ColorSwipeCarousel'

export default function AuthLayout({ children }) {
  return (
    <div className="auth-shell">
      <aside className="auth-shell-carousel">
        <ColorSwipeCarousel />
      </aside>
      <main className="auth-shell-main">
        {children}
      </main>
    </div>
  )
}
