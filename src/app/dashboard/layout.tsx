'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUser } from '@/hooks/useUser';

type NavItem = {
  href: string;
  label: string;
  icon: string;
};

function buildNav(role?: string | null): NavItem[] {
  if (role === 'artisan') {
    return [
      { href: '/dashboard', label: '總覽', icon: 'G' },
      { href: '/dashboard/inbox', label: '收件匣', icon: 'I' },
      { href: '/dashboard/slots', label: '時段', icon: 'S' },
      { href: '/dashboard/profile', label: '公開頁', icon: 'P' },
    ];
  }

  if (role === 'staff_admin') {
    return [
      { href: '/dashboard', label: '總覽', icon: 'G' },
      { href: '/admin', label: '平台管理', icon: 'A' },
      { href: '/dashboard/visits', label: '參訪總表', icon: 'V' },
      { href: '/dashboard/profile', label: '帳號', icon: 'P' },
    ];
  }

  return [
    { href: '/dashboard', label: '總覽', icon: 'G' },
    { href: '/dashboard/visits', label: '參訪案', icon: 'V' },
    { href: '/dashboard/profile', label: '帳號', icon: 'P' },
  ];
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { profile, organization, modeLabel } = useUser();
  const navItems = buildNav(profile?.role);

  return (
    <div className="min-h-screen bg-surface-50">
      <div className="flex">
        <aside className="sidebar-dark hidden min-h-screen w-[260px] flex-col md:flex">
          <div className="border-b border-white/[0.06] p-6 pb-5">
            <Link href="/map" className="group flex items-center gap-2.5">
              <div
                className="grid h-9 w-9 place-items-center rounded-[10px] text-xs font-extrabold"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(255,255,255,0.15), rgba(255,255,255,0.05))',
                  border: '1px solid rgba(255,255,255,0.1)',
                  color: 'white',
                }}
              >
                P
              </div>
              <span className="text-lg font-semibold tracking-tight text-white">Pathly</span>
            </Link>
            <p className="mt-2.5 text-xs text-white/30">
              {organization?.name || profile?.name || 'Pathly workspace'}
            </p>
          </div>

          <nav className="flex-1 space-y-1 p-4">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`nav-item flex items-center gap-3 rounded-[14px] px-4 py-3 text-sm font-medium transition-all duration-250 ${
                    isActive
                      ? 'active bg-white/[0.1] font-semibold text-white'
                      : 'text-white/50 hover:text-white/80'
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  {item.label}
                  {isActive && <div className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-white/[0.06] p-4">
            <div className="flex items-center gap-3 px-3 py-2">
              <div
                className="grid h-10 w-10 place-items-center rounded-xl text-sm"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(185,135,45,0.2), rgba(185,135,45,0.08))',
                }}
              >
                {profile?.name?.slice(0, 1) || 'P'}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-white/85">
                  {profile?.name || 'Guest'}
                </p>
                <p className="truncate text-xs text-white/30">{modeLabel}</p>
              </div>
            </div>
          </div>
        </aside>

        <main className="min-h-screen flex-1 pb-24 md:pb-0">{children}</main>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-surface-200/40 bg-white/90 backdrop-blur-3xl md:hidden">
        <div className="flex">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium transition-colors duration-200 ${
                  isActive ? 'text-dark-900' : 'text-dark-700/35'
                }`}
              >
                <span className="text-lg">{item.icon}</span>
                <span className={`text-[10px] ${isActive ? 'font-semibold' : ''}`}>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
