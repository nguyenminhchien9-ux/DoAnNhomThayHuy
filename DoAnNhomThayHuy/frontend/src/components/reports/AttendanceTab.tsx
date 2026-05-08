import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ScatterChart, Scatter, ZAxis,
} from 'recharts';
import { Calendar, CalendarX, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import StatCard from './StatCard';
import { getAttendanceReport } from '@/api/reportsApi';

// Chuyển chuỗi "HH:MM" thành số thực (ví dụ "08:15" → 8.25)
const timeToFloat = (t: string): number => {
  const [h, m] = t.split(':').map(Number);
  return h + m / 60;
};

// Chuyển số thực thành chuỗi "HH:MM"
const floatToTime = (f: number): string => {
  const h = Math.floor(f);
  const m = Math.round((f - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

interface AttendanceTabProps {
  month: number;
  year: number;
}

// Custom dot cho Scatter Chart
const CustomDot = (props: { cx?: number; cy?: number; payload?: { isAnomaly: boolean } }) => {
  const { cx = 0, cy = 0, payload } = props;
  const color = payload?.isAnomaly ? '#ef4444' : '#22c55e';
  return <circle cx={cx} cy={cy} r={6} fill={color} fillOpacity={0.8} stroke="white" strokeWidth={1} />;
};

const AttendanceTab: React.FC<AttendanceTabProps> = ({ month, year }) => {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['reports-attendance', month, year],
    queryFn: () => getAttendanceReport(month, year).then(r => r.data.data),
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-28 rounded-lg" />)}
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
  const byEmployee = data?.byEmployee ?? [];
  const checkInOut = data?.checkInOut ?? [];

  // Scatter data: chuyển giờ thành số thực, đánh dấu bất thường
  const scatterData = checkInOut.map(e => {
    const checkIn = timeToFloat(e.avgCheckIn);
    const checkOut = timeToFloat(e.avgCheckOut);
    const isAnomaly = checkIn > 8.5 || checkOut < 17.5;
    return { name: e.name, checkIn, checkOut, isAnomaly };
  });

  return (
    <div className="space-y-6">
      {/* 3 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Tổng ngày công"
          value={current?.totalWorkDays ?? 0}
          icon={<Calendar className="h-5 w-5" />}
        />
        <StatCard
          label="Tổng ngày nghỉ"
          value={current?.totalAbsentDays ?? 0}
          icon={<CalendarX className="h-5 w-5" />}
        />
        <StatCard
          label="Tỷ lệ đi đúng giờ"
          value={`${current?.onTimeRate?.toFixed(1) ?? 0}%`}
          icon={<Clock className="h-5 w-5" />}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Stacked Bar Chart — ngày công/nghỉ/phép từng nhân viên */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ngày công / Nghỉ / Phép từng nhân viên</CardTitle>
          </CardHeader>
          <CardContent>
            {byEmployee.length === 0 ? (
              <div className="flex items-center justify-center h-56 text-muted-foreground">Không có dữ liệu</div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart
                  data={byEmployee}
                  margin={{ top: 5, right: 10, left: 0, bottom: 40 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 10 }}
                    angle={-30}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="workDays" name="Ngày công" stackId="a" fill="#22c55e" />
                  <Bar dataKey="absentDays" name="Ngày nghỉ" stackId="a" fill="#ef4444" />
                  <Bar dataKey="leaveDays" name="Ngày phép" stackId="a" fill="#f59e0b" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Scatter Chart — giờ vào vs giờ ra */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Giờ vào vs Giờ ra (phát hiện bất thường)</CardTitle>
          </CardHeader>
          <CardContent>
            {scatterData.length === 0 ? (
              <div className="flex items-center justify-center h-56 text-muted-foreground">Không có dữ liệu</div>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={240}>
                  <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      type="number"
                      dataKey="checkIn"
                      name="Giờ vào"
                      domain={[7, 10]}
                      tickFormatter={floatToTime}
                      label={{ value: 'Giờ vào', position: 'insideBottom', offset: -10 }}
                    />
                    <YAxis
                      type="number"
                      dataKey="checkOut"
                      name="Giờ ra"
                      domain={[16, 20]}
                      tickFormatter={floatToTime}
                      label={{ value: 'Giờ ra', angle: -90, position: 'insideLeft' }}
                    />
                    <ZAxis range={[60, 60]} />
                    <Tooltip
                      cursor={{ strokeDasharray: '3 3' }}
                      content={({ payload }) => {
                        if (!payload?.length) return null;
                        const d = payload[0].payload as {
                          name: string;
                          checkIn: number;
                          checkOut: number;
                        };
                        return (
                          <div className="bg-white border rounded p-2 text-sm shadow">
                            <p className="font-medium">{d.name}</p>
                            <p>Giờ vào: {floatToTime(d.checkIn)}</p>
                            <p>Giờ ra: {floatToTime(d.checkOut)}</p>
                          </div>
                        );
                      }}
                    />
                    <Scatter data={scatterData} shape={<CustomDot />} />
                  </ScatterChart>
                </ResponsiveContainer>
                {/* Legend màu sắc */}
                <div className="flex gap-4 mt-2 text-xs text-muted-foreground justify-center">
                  <span className="flex items-center gap-1">
                    <span className="inline-block w-3 h-3 rounded-full bg-green-500" />
                    Đúng giờ
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="inline-block w-3 h-3 rounded-full bg-red-500" />
                    Bất thường (vào sau 08:30 hoặc ra trước 17:30)
                  </span>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bảng chấm công chi tiết */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Chi tiết chấm công</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Legend giải thích màu đỏ nhạt */}
          <div className="flex items-center gap-2 mb-3 text-sm text-muted-foreground">
            <span className="inline-block w-4 h-4 rounded bg-red-50 border border-red-200" />
            <span>Nhân viên nghỉ hơn 2 ngày trong kỳ</span>
          </div>
          {byEmployee.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">Không có dữ liệu</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Họ tên</TableHead>
                  <TableHead className="text-right">Ngày công</TableHead>
                  <TableHead className="text-right">Ngày nghỉ</TableHead>
                  <TableHead className="text-right">Ngày phép</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {byEmployee.map((emp, idx) => (
                  <TableRow
                    key={idx}
                    className={emp.absentDays > 2 ? 'bg-red-50' : ''}
                  >
                    <TableCell>{emp.name}</TableCell>
                    <TableCell className="text-right">{emp.workDays}</TableCell>
                    <TableCell className="text-right">{emp.absentDays}</TableCell>
                    <TableCell className="text-right">{emp.leaveDays}</TableCell>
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

export default AttendanceTab;
