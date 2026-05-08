import React, { useState, useRef } from 'react';
import { FileText, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import TimeFilter from '@/components/reports/TimeFilter';
import HRTab from '@/components/reports/HRTab';
import PayrollTab from '@/components/reports/PayrollTab';
import AttendanceTab from '@/components/reports/AttendanceTab';
import DividendTab from '@/components/reports/DividendTab';
import { exportToPDF, exportToExcel, buildExportFilename } from '@/services/exportService';
import { getPayrollReport, getAttendanceReport, getDividendReport } from '@/api/reportsApi';

const TAB_LABELS: Record<string, string> = {
  hr: 'nhan-su',
  payroll: 'tien-luong',
  attendance: 'cham-cong',
  dividend: 'co-tuc',
};

const Reports: React.FC = () => {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [activeTab, setActiveTab] = useState('hr');
  const [exporting, setExporting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const handleTimeChange = (m: number, y: number) => {
    setMonth(m);
    setYear(y);
  };

  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    setExporting(true);
    try {
      const filename = buildExportFilename(TAB_LABELS[activeTab], month, year);
      await exportToPDF(reportRef.current, filename);
      toast.success('Xuất PDF thành công');
    } catch {
      toast.error('Xuất PDF thất bại. Vui lòng thử lại.');
    } finally {
      setExporting(false);
    }
  };

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      const filename = buildExportFilename(TAB_LABELS[activeTab], month, year);
      let tableData: Record<string, unknown>[] = [];

      if (activeTab === 'payroll') {
        const res = await getPayrollReport(month, year);
        tableData = res.data.data.byEmployee.map((e, i) => ({
          'Hạng': i + 1,
          'Họ tên': e.name,
          'Phòng ban': e.department,
          'Lương CB': e.baseSalary,
          'Thưởng': e.bonus,
          'Khấu trừ': e.deduction,
          'Thực nhận': e.netSalary,
        }));
      } else if (activeTab === 'attendance') {
        const res = await getAttendanceReport(month, year);
        tableData = res.data.data.byEmployee.map(e => ({
          'Họ tên': e.name,
          'Ngày công': e.workDays,
          'Ngày nghỉ': e.absentDays,
          'Ngày phép': e.leaveDays,
        }));
      } else if (activeTab === 'dividend') {
        const res = await getDividendReport(month, year);
        tableData = res.data.data.byEmployee.map((e, i) => ({
          'STT': i + 1,
          'Họ tên': e.name,
          'Số cổ phần': e.shares,
          'Tỷ lệ (%)': e.percentage,
          'Số tiền': e.amount,
          'Ngày chi trả': e.paymentDate,
        }));
      } else {
        tableData = [{ 'Thông tin': 'Xem biểu đồ trong tab Nhân sự' }];
      }

      exportToExcel(tableData, filename);
      toast.success('Xuất Excel thành công');
    } catch {
      toast.error('Xuất Excel thất bại. Vui lòng thử lại.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold">Báo cáo & Phân tích</h1>
        <div className="flex flex-wrap items-center gap-2">
          <TimeFilter month={month} year={year} onChange={handleTimeChange} />
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportPDF}
            disabled={exporting}
          >
            <FileText className="h-4 w-4 mr-2" />
            Xuất PDF
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportExcel}
            disabled={exporting}
          >
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Xuất Excel
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="hr">Nhân sự</TabsTrigger>
          <TabsTrigger value="payroll">Tiền lương</TabsTrigger>
          <TabsTrigger value="attendance">Chấm công</TabsTrigger>
          <TabsTrigger value="dividend">Cổ tức</TabsTrigger>
        </TabsList>

        <div ref={reportRef} className="mt-4">
          <TabsContent value="hr">
            <HRTab month={month} year={year} />
          </TabsContent>
          <TabsContent value="payroll">
            <PayrollTab month={month} year={year} />
          </TabsContent>
          <TabsContent value="attendance">
            <AttendanceTab month={month} year={year} />
          </TabsContent>
          <TabsContent value="dividend">
            <DividendTab month={month} year={year} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
};

export default Reports;
