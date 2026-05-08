import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { Users, UserCheck, UserCog, UserMinus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import StatCard from './StatCard';
import { getHRReport } from '@/api/reportsApi';

const CHART_COLORS = [
  '#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6',
  '#06b6d4', '#ec4899', '#84cc16', '#f97316', '#14b8a6',
];

interface HRTabProps {
  month: number;
  year: number;
}

const HRTab: React.FC<HRTabProps> = ({ month, year }) => {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['reports-hr', month, year],
    queryFn: () => getHRReport(month, year).then(r => r.data.data),
  });

  // Loading state — Skeleton cho 4 cards + 2 charts
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-lg" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-72 rounded-lg" />
          <Skeleton className="h-72 rounded-lg" />
        </div>
      </div>
    );
  }

  // Error state — alert + nút Thử lại
  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <p className="text-muted-foreground">Không thể tải dữ liệu. Vui lòng thử lại sau.</p>
        <Button onClick={() => refetch()}>Thử lại</Button>
      </div>
    );
  }

  const current = data?.current;
  const previous = data?.previous;
  const byDepartment = data?.byDepartment ?? [];
  // Sắp xếp byPosition giảm dần theo count
  const byPosition = [...(data?.byPosition ?? [])].sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-6">
      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Tổng nhân viên"
          value={current?.totalEmployees ?? 0}
          currentValue={current?.totalEmployees}
          previousValue={previous?.totalEmployees}
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Đang làm việc"
          value={current?.activeEmployees ?? 0}
          currentValue={current?.activeEmployees}
          previousValue={previous?.activeEmployees}
          icon={<UserCheck className="h-5 w-5" />}
        />
        <StatCard
          label="Thử việc/Thực tập"
          value={current?.probationEmployees ?? 0}
          currentValue={current?.probationEmployees}
          previousValue={previous?.probationEmployees}
          icon={<UserCog className="h-5 w-5" />}
        />
        <StatCard
          label="Nghỉ phép"
          value={current?.onLeaveEmployees ?? 0}
          currentValue={current?.onLeaveEmployees}
          previousValue={previous?.onLeaveEmployees}
          icon={<UserMinus className="h-5 w-5" />}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Donut Chart — Phân bố theo phòng ban */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Phân bố theo phòng ban</CardTitle>
          </CardHeader>
          <CardContent>
            {byDepartment.length === 0 ? (
              <div className="flex items-center justify-center h-56 text-muted-foreground">
                Không có dữ liệu
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={byDepartment}
                    dataKey="count"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={3}
                  >
                    {byDepartment.map((_, index) => (
                      <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number, name: string) => [`${value} nhân viên`, name]}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Horizontal Bar Chart — Số nhân viên theo chức vụ */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Số nhân viên theo chức vụ</CardTitle>
          </CardHeader>
          <CardContent>
            {byPosition.length === 0 ? (
              <div className="flex items-center justify-center h-56 text-muted-foreground">
                Không có dữ liệu
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={byPosition} layout="vertical" margin={{ left: 20, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(value: number) => [`${value} nhân viên`]} />
                  <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default HRTab;
