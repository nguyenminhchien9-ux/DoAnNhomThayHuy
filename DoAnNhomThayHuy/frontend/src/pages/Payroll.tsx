import React, { useState, useEffect } from 'react';
import { Search, Download, Eye, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import api from '@/services/api';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const formatCurrency = (val: number) => `${val.toLocaleString()} VNĐ`;

const Payroll: React.FC = () => {
  const [month, setMonth] = useState(1);
  const [year, setYear] = useState(2025);
  const [search, setSearch] = useState('');
  const [showDetail, setShowDetail] = useState<string | null>(null);
  const [showAdjust, setShowAdjust] = useState<string | null>(null);
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // ===== FETCH DATA =====
  useEffect(() => {
    const fetchPayroll = async () => {
      try {
        const response = await api.get('/payroll');
        if (response.data?.data) {
          setRecords(response.data.data);
        }
      } catch (error) {
        console.error('Failed to fetch payroll:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPayroll();
  }, []);

  const filtered = records.filter(r =>
    r.employee_name?.toLowerCase().includes(search.toLowerCase()) ||
    r.id?.toString().includes(search)
  );

  const totalPayroll = records.reduce((sum, r) => sum + (r.net_salary || 0), 0);
  const detailRecord = records.find(r => r.id?.toString() === showDetail);
  const adjustRecord = records.find(r => r.id?.toString() === showAdjust);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold">Quản lý Tiền lương</h1>
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4 mr-2" />Xuất báo cáo
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm..."
            className="pl-9"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <Select value={month.toString()} onValueChange={v => setMonth(Number(v))}>
          <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
          <SelectContent>
            {Array.from({ length: 12 }, (_, i) => (
              <SelectItem key={i} value={(i + 1).toString()}>
                Tháng {i + 1}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={year.toString()} onValueChange={v => setYear(Number(v))}>
          <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
          <SelectContent>
            {[2024, 2025].map(y => (
              <SelectItem key={y} value={y.toString()}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Summary */}
      <div className="stat-card flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            Tổng quỹ lương tháng {month}/{year}
          </p>
          <p className="text-xl font-bold text-accent">
            {formatCurrency(totalPayroll)}
          </p>
        </div>
        <p className="text-sm text-muted-foreground">
          {filtered.length} nhân viên
        </p>
      </div>

      {/* Table */}
      <div className="bg-card rounded-lg border overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-secondary">
              <th className="p-3">Mã NV</th>
              <th className="p-3">Họ tên</th>
              <th className="p-3">Phòng ban</th>
              <th className="p-3 text-right">Lương CB</th>
              <th className="p-3 text-right">Thưởng</th>
              <th className="p-3 text-right">Khấu trừ</th>
              <th className="p-3 text-right">Thực nhận</th>
              <th className="p-3 text-right">Thao tác</th>
            </tr>
          </thead>

          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center p-4">
                  Không có dữ liệu
                </td>
              </tr>
            ) : (
              filtered.map(r => (
                <tr key={r.id}>
                  <td className="p-3">{r.employee_id}</td>
                  <td className="p-3">{r.employee_name}</td>
                  <td className="p-3">IT</td>
                  <td className="p-3 text-right">{formatCurrency(r.salary || 0)}</td>
                  <td className="p-3 text-right">{formatCurrency(r.bonus || 0)}</td>
                  <td className="p-3 text-right">{formatCurrency(r.deduction || 0)}</td>
                  <td className="p-3 text-right">{formatCurrency(r.net_salary || 0)}</td>
                  <td className="p-3 text-right">
                    <Button size="sm"><Eye className="h-4 w-4" /></Button>
                    <Button size="sm"><Edit className="h-4 w-4" /></Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal rỗng */}
      <Dialog open={!!showDetail} onOpenChange={() => setShowDetail(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Chi tiết lương</DialogTitle>
          </DialogHeader>
          <p className="text-center text-muted-foreground">Không có dữ liệu</p>
        </DialogContent>
      </Dialog>

      <Dialog open={!!showAdjust} onOpenChange={() => setShowAdjust(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Điều chỉnh lương</DialogTitle>
          </DialogHeader>
          <p className="text-center text-muted-foreground">Không có dữ liệu</p>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Payroll;