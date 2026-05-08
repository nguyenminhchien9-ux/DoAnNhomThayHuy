import React from 'react';
import {
  LayoutDashboard,
  Users,
  DollarSign,
  Building2,
  Calendar,
  BarChart3,
  Bell,
  Settings,
  ChevronLeft,
  ChevronRight,
  UserCircle,
  Calculator
} from 'lucide-react';

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ElementType;
}

const menuItems: SidebarItem[] = [
  { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'employees', label: 'Nhân viên', icon: Users },
  { id: 'payroll', label: 'Tiền lương', icon: DollarSign },
  { id: 'payroll-calc', label: 'Tính lương', icon: Calculator },
  { id: 'departments', label: 'Phòng ban', icon: Building2 },
  { id: 'attendance', label: 'Chấm công', icon: Calendar },
  { id: 'reports', label: 'Báo cáo', icon: BarChart3 },
  { id: 'alerts', label: 'Cảnh báo', icon: Bell },
  { id: 'profile', label: 'Hồ sơ', icon: UserCircle },
  { id: 'admin', label: 'Quản trị', icon: Settings },
];

interface AppSidebarProps {
  collapsed: boolean;
  currentPage: string;
  onNavigate: (page: string) => void;
  onToggle: () => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({
  collapsed,
  currentPage,
  onNavigate,
  onToggle,
}) => {
  return (
    <div className="h-full bg-sidebar flex flex-col">
      
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b">
        <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center text-white font-bold">
          HR
        </div>
        {!collapsed && (
          <div className="ml-3">
            <h1 className="text-sm font-bold">HR & Payroll</h1>
          </div>
        )}
      </div>

      {/* Menu */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {menuItems.map(item => {
          const Icon = item.icon;
          const active = currentPage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex items-center gap-2 px-3 py-2 rounded-md w-full text-left transition
                ${active ? 'bg-primary text-white' : 'hover:bg-gray-100'}
              `}
            >
              <Icon className="h-5 w-5" />
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Toggle */}
      <div className="p-2 border-t hidden lg:block">
        <button
          onClick={onToggle}
          className="w-full flex justify-center p-2 hover:bg-gray-100 rounded"
        >
          {collapsed ? <ChevronRight /> : <ChevronLeft />}
        </button>
      </div>
    </div>
  );
};