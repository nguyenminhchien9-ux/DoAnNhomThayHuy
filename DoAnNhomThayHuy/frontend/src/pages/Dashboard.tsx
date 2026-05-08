import React, { useEffect, useState } from 'react';
import { Users, DollarSign, TrendingUp, UserPlus, CalendarDays } from 'lucide-react';
import api from '@/services/api';

const StatCard: React.FC<{
  title: string;
  value: string;
  icon: React.ElementType;
  color: string;
  subtitle?: string;
}> = ({ title, value, icon: Icon, color, subtitle }) => (
  <div className="stat-card">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-sm text-muted-foreground">{title}</p>
        <p className="text-2xl font-bold mt-1">{value}</p>
        {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
      </div>
      <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${color}`}>
        <Icon className="h-5 w-5" />
      </div>
    </div>
  </div>
);

/* ================= MANAGER DASHBOARD ================= */

const ManagerDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard')
      .then(res => {
        setData(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error('API ERROR:', err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="p-6">Đang tải dữ liệu...</div>;
  }

  if (!data) {
    return <div className="p-6 text-red-500">Không load được dữ liệu</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Tổng quan (Real Data)</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Tổng nhân viên"
          value={data.totalEmployees?.toString() || '0'}
          icon={Users}
          color="bg-accent/10 text-accent"
        />
        <StatCard
          title="Quỹ lương tháng"
          value={(data.totalPayroll || 0).toLocaleString('vi-VN') + ' VNĐ'}
          icon={DollarSign}
          color="bg-success/10 text-success"
        />
        <StatCard
          title="Lương trung bình"
          value={(data.avgSalary || 0).toLocaleString('vi-VN') + ' VNĐ'}
          icon={TrendingUp}
          color="bg-warning/10 text-warning"
        />
        <StatCard
          title="Nhân viên mới"
          value={data.newEmployees?.toString() || '0'}
          icon={UserPlus}
          color="bg-info/10 text-info"
        />
      </div>

      <div className="stat-card text-center p-10">
        <p className="text-muted-foreground">
          (Bạn có thể thêm biểu đồ sau khi API ổn định)
        </p>
      </div>
    </div>
  );
};

/* ================= EMPLOYEE DASHBOARD ================= */

const EmployeeDashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Xin chào!</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Phòng ban" value="-" icon={Users} color="bg-accent/10 text-accent" />
        <StatCard title="Chức vụ" value="-" icon={TrendingUp} color="bg-success/10 text-success" />
        <StatCard title="Lương tháng này" value="0 VNĐ" icon={DollarSign} color="bg-warning/10 text-warning" />
        <StatCard title="Ngày phép còn lại" value="0 ngày" icon={CalendarDays} color="bg-info/10 text-info" />
      </div>

      <div className="stat-card text-center p-10">
        <p className="text-muted-foreground">Không có dữ liệu cá nhân</p>
      </div>
    </div>
  );
};

/* ================= MAIN ================= */

const Dashboard: React.FC = () => {
  // 👉 Tạm fake user để test
  const user = { role: 'admin' };

  return user.role === 'employee'
    ? <EmployeeDashboard />
    : <ManagerDashboard />;
};

export default Dashboard;