import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line,
} from 'recharts';
import { DollarSign, TrendingUp, Gift, Minus, ArrowUp, ArrowDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import StatCard from './StatCard';
import { getPayrollReport } from '@/api/reportsApi';

const MONTH_NAMES = ['T1','T2','T3','T4','T5','T6','T7','T8','T9','T10','T11','T12'];

const formatVND = (val: number) =>
  new Intl.NumberFormat('vi-VN').format(val) + ' VNĐ';

const formatVNDShort = (val: number) => {
  if (val >= 1_000_000) return (val / 1_000_000).toFixed(1) + 'tr';
  return new Intl.NumberFormat('vi-VN').format(val);
};

interface PayrollTabProps {
  month: number;
  year: number;
}

const PayrollTab: React.FC<PayrollTabProps> = ({ month, year }) => {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['reports-payroll', month, year],
    queryFn: () => getPayrollReport(month, year).then(r => r.data.data),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-28 rounded-lg" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-72 rounded-lg" />
          <Skeleton className="h-72 rounded-lg" />
        </div>
        <Skeleton className="h-64 rounded-lg" />
      </div>
    );
  }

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
  const byEmployee = (data?.byEmployee ?? []).slice(0, 20);
  const monthlyTrend = (data?.monthlyTrend ?? []).map(t => ({
    ...t,
    name: MONTH_NAMES[t.month - 1],
  }));

  // Top 10 lương thực nhận
  const top10 = [...(data?.byEmployee ?? [])]
    .sort((a, b) => b.netSalary - a.netSalary)
    .slice(0, 10);

  const renderChangeCell = (currentVal: number, previousVal: number) => {
    if (!previousVal) return <span className="text-gray-400">–</span>;
    const diff = currentVal - previousVal;
    const pct = ((diff / previousVal) * 100).toFixed(1);
    if (diff > 0) return <span className="flex items-center gap-1 text-green-600"><ArrowUp className="h-3 w-3" />+{pct}%</span>;
    if (diff < 0) return <span className="flex items-center gap-1 text-red-500"><ArrowDown className="h-3 w-3" />{pct}%</span>;
    return <span className="text-gray-400">0%</span>;
  };

  return (
    <div className="space-y-6">
      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Tổng quỹ lương"
          value={formatVND(current?.totalFund ?? 0)}
          currentValue={current?.totalFund}
          previousValue={previous?.totalFund}
          icon={<DollarSign className="h-5 w-5" />}
        />
        <StatCard
          label="Lương trung bình"
          value={formatVND(current?.avgSalary ?? 0)}
          currentValue={current?.avgSalary}
          previousValue={previous?.avgSalary}
          icon={<TrendingUp className="h-5 w-5" />}
        />
        <StatCard
          label="Tổng thưởng"
          value={formatVND(current?.totalBonus ?? 0)}
          currentValue={current?.totalBonus}
          previousValue={previous?.totalBonus}
          icon={<Gift className="h-5 w-5" />}
        />
        <StatCard
          label="Tổng khấu trừ"
          value={formatVND(current?.totalDeduction ?? 0)}
          currentValue={current?.totalDeduction}
          previousValue={previous?.totalDeduction}
          icon={<Minus className="h-5 w-5" />}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Grouped Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">So sánh lương từng nhân viên</CardTitle>
          </CardHeader>
          <CardContent>
            {byEmployee.length === 0 ? (
              <div className="flex items-center justify-center h-56 text-muted-foreground">Không có dữ liệu</div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={byEmployee} margin={{ bottom: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" interval={0} />
                  <YAxis tickFormatter={formatVNDShort} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(v: number) => formatVND(v)} />
                  <Legend />
                  <Bar dataKey="baseSalary" name="Lương CB" fill="#6366f1" />
                  <Bar dataKey="bonus" name="Thưởng" fill="#22c55e" />
                  <Bar dataKey="deduction" name="Khấu trừ" fill="#ef4444" />
                  <Bar dataKey="netSalary" name="Thực nhận" fill="#f59e0b" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Line Chart - xu hướng 12 tháng */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Xu hướng quỹ lương {year}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={formatVNDShort} tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: number) => formatVND(v)} />
                <Line type="monotone" dataKey="totalFund" name="Quỹ lương" stroke="#6366f1" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top 10 bảng lương */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Top 10 lương thực nhận cao nhất</CardTitle>
        </CardHeader>
        <CardContent>
          {top10.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Không có dữ liệu</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">Hạng</TableHead>
                  <TableHead>Họ tên</TableHead>
                  <TableHead>Phòng ban</TableHead>
                  <TableHead className="text-right">Lương thực nhận</TableHead>
                  <TableHead className="text-right">Thay đổi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {top10.map((emp, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="font-bold text-center">{idx + 1}</TableCell>
                    <TableCell>{emp.name}</TableCell>
                    <TableCell>{emp.department}</TableCell>
                    <TableCell className="text-right font-medium">{formatVND(emp.netSalary)}</TableCell>
                    <TableCell className="text-right">{renderChangeCell(emp.netSalary, emp.prevNetSalary)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PayrollTab;
