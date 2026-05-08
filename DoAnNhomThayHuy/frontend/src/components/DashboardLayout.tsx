import React, { useState } from 'react';
import { AppSidebar } from '@/components/AppSidebar';
import { Bell, Menu, X, Moon, Sun, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/useTheme';

interface Props {
  children: React.ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
}

const DashboardLayout: React.FC<Props> = ({ children, currentPage, onNavigate }) => {
  const { isDark, toggle } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-50 
        ${collapsed ? 'w-16' : 'w-64'}
        ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        transition-all
      `}>
        <AppSidebar
          collapsed={collapsed}
          currentPage={currentPage}
          onNavigate={(p) => { onNavigate(p); setMobileOpen(false); }}
          onToggle={() => setCollapsed(!collapsed)}
        />
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col">

        {/* Header */}
        <header className="h-16 border-b flex items-center justify-between px-4">
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setMobileOpen(true)}>
              <Menu />
            </Button>
            <Button variant="ghost" onClick={() => setCollapsed(!collapsed)}>
              {collapsed ? <Menu /> : <X />}
            </Button>
          </div>

          <div className="flex gap-2 items-center">
            <Button variant="ghost" onClick={toggle}>
              {isDark ? <Sun /> : <Moon />}
            </Button>
            <Button variant="ghost">
              <Bell />
            </Button>
            <Button variant="ghost">
              <LogOut />
            </Button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;