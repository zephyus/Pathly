'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
  { href: '/dashboard', label: '預約管理', icon: '📋' },
  { href: '/dashboard/profile', label: '個人資料', icon: '👤' },
  { href: '/dashboard/slots', label: '時段設定', icon: '📅' },
  { href: '/artisan/art-chen/impact', label: '影響力', icon: '✨' },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-surface-50">
      {/* Desktop sidebar + content */}
      <div className="flex">
        {/* Sidebar (desktop) — Dark premium */}
        <aside className="hidden md:flex flex-col w-[260px] min-h-screen sidebar-dark">
          {/* Logo */}
          <div className="p-6 pb-5 border-b border-white/[0.06]">
            <Link href="/map" className="flex items-center gap-2.5 group">
              <div
                className="h-9 w-9 text-xs rounded-[10px] grid place-items-center font-extrabold"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.15), rgba(255,255,255,0.05))',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'white',
                }}
              >
                P
              </div>
              <span className="font-semibold tracking-tight text-white text-lg">Pathly</span>
            </Link>
            <p className="text-xs mt-2.5" style={{ color: 'rgba(255,255,255,0.3)' }}>職人後台</p>
          </div>

          {/* Nav */}
          <nav className="flex-1 p-4 space-y-1">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-item flex items-center gap-3 px-4 py-3 rounded-[14px] text-sm font-medium transition-all duration-250 ${
                    isActive
                      ? 'active bg-white/[0.1] text-white font-semibold'
                      : 'text-white/50 hover:text-white/80'
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  {item.label}
                  {isActive && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* User info */}
          <div className="p-4 border-t border-white/[0.06]">
            <div className="flex items-center gap-3 px-3 py-2">
              <div
                className="grid h-10 w-10 place-items-center rounded-xl text-sm"
                style={{
                  background: 'linear-gradient(135deg, rgba(185,135,45,0.2), rgba(185,135,45,0.08))',
                }}
              >
                🎨
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white/85 truncate">
                  職人 Demo
                </p>
                <p className="text-xs truncate" style={{ color: 'rgba(255,255,255,0.3)' }}>local demo mode</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 min-h-screen pb-24 md:pb-0">
          {children}
        </main>
      </div>

      {/* Mobile bottom nav — Apple Tab Bar style */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-3xl border-t border-surface-200/40">
        <div className="flex">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium transition-colors duration-200 ${
                  isActive ? 'text-dark-900' : 'text-dark-700/35'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span className={`text-[10px] ${isActive ? 'font-semibold' : ''}`}>{item.label}</span>
              </Link>
            );
          })}
          <Link
            href="/map"
            className="flex-1 flex flex-col items-center gap-1 py-3 text-xs font-medium text-dark-700/35"
          >
            <span className="text-lg">🗺️</span>
            <span className="text-[10px]">地圖</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
