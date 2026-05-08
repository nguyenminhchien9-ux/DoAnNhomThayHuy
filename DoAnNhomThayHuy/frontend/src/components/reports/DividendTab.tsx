import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import { DollarSign, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import StatCard from './StatCard';
import { getDividendReport } from '@/api/reportsApi';
import { format } from 'date-fns';

const CHART_COLORS = [
  '#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6',
  '#06b6d4', '#ec4899', '#84cc16', '#f97316', '#14b8a6',
];

const formatVND = (val: number) =>
  new Intl.NumberFormat('vi-VN').format(val) + ' VNĐ';

const formatDate = (dateStr: string): string => {
  try {
    return format(new Date(dateStr), 'dd/MM/yyyy');
  } catch {
    return dateStr;
  }
};

interface DividendTabProps {
  month: number;
  year: number;
}

interface TooltipPayloadItem {
  payload: {
    name: string;
    amount: number;
    percentage: number;
  };
}

const CustomTooltip = ({ payload }: { payload?: TooltipPayloadItem[] }) => {
  if (!payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-white border rounded p-2 text-sm shadow">
      <p className="font-medium">{d.name}</p>
      <p>Số tiền: {formatVND(d.amount)}</p>
      <p>Tỷ lệ: {d.percentage.toFixed(1)}%</p>
    </div>
  );
};

const DividendTab: React.FC<DividendTabProps> = ({ month, year }) => {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['reports-dividend', month, year],
    queryFn: () => getDividendReport(month, year).then(r => r.data.data),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[...Array(2)].map((_, i) => (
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

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <p className="text-muted-foreground">Không thể tải dữ liệu. Vui lòng thử lại sau.</p>
        <Button onClick={() => refetch()}>Thử lại</Button>
      </div>
    );
  }

  const current = data?.current;
  const byEmployee = data?.byEmployee ?? [];
  const isEmpty = byEmployee.length === 0;

  return (
    <div className="space-y-6">
      {/* 2 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard
          label="Tổng cổ tức đã chi"
          value={formatVND(current?.totalDividend ?? 0)}
          icon={<DollarSign className="h-5 w-5" />}
        />
        <StatCard
          label="Số người nhận"
          value={current?.recipientCount ?? 0}
          icon={<Users className="h-5 w-5" />}
        />
      </div>

      {isEmpty ? (
        /* Empty state */
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 gap-3">
            <DollarSign className="h-12 w-12 text-muted-foreground/40" />
            <p className="text-muted-foreground text-center">
              Không có dữ liệu cổ tức trong kỳ này
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pie Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Tỷ lệ cổ tức theo nhân viên</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={280}>
                <PieChart>
                  <Pie
                    data={byEmployee}
                    dataKey="amount"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    paddingAngle={2}
                  >
                    {byEmployee.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Bảng chi tiết */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Chi tiết cổ tức</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">STT</TableHead>
                    <TableHead>Họ tên</TableHead>
                    <TableHead className="text-right">Số cổ phần</TableHead>
                    <TableHead className="text-right">Tỷ lệ (%)</TableHead>
                    <TableHead className="text-right">Số tiền</TableHead>
                    <TableHead className="text-right">Ngày chi trả</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {byEmployee.map((emp, idx) => (
                    <TableRow key={idx}>
                      <TableCell className="text-center">{idx + 1}</TableCell>
                      <TableCell>{emp.name}</TableCell>
                      <TableCell className="text-right">
                        {emp.shares.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        {emp.percentage.toFixed(2)}%
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatVND(emp.amount)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatDate(emp.paymentDate)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default DividendTab;
