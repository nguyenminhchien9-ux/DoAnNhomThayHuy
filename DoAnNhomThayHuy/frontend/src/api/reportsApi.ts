import api from '@/services/api';

// Types cho HR Report
export interface HRReportData {
  current: {
    totalEmployees: number;
    activeEmployees: number;
    probationEmployees: number;
    onLeaveEmployees: number;
  };
  previous: {
    totalEmployees: number;
    activeEmployees: number;
    probationEmployees: number;
    onLeaveEmployees: number;
  };
  byDepartment: { name: string; count: number }[];
  byPosition: { name: string; count: number }[];
}

// Types cho Payroll Report
export interface PayrollReportData {
  current: {
    totalFund: number;
    avgSalary: number;
    totalBonus: number;
    totalDeduction: number;
  };
  previous: {
    totalFund: number;
    avgSalary: number;
    totalBonus: number;
    totalDeduction: number;
  };
  byEmployee: {
    name: string;
    baseSalary: number;
    bonus: number;
    deduction: number;
    netSalary: number;
    prevNetSalary: number;
    department: string;
  }[];
  monthlyTrend: { month: number; totalFund: number }[];
}

// Types cho Attendance Report
export interface AttendanceReportData {
  current: {
    totalWorkDays: number;
    totalAbsentDays: number;
    onTimeRate: number;
  };
  byEmployee: {
    name: string;
    workDays: number;
    absentDays: number;
    leaveDays: number;
  }[];
  checkInOut: {
    name: string;
    avgCheckIn: string;
    avgCheckOut: string;
  }[];
}

// Types cho Dividend Report
export interface DividendReportData {
  current: {
    totalDividend: number;
    recipientCount: number;
  };
  byEmployee: {
    name: string;
    shares: number;
    percentage: number;
    amount: number;
    paymentDate: string;
  }[];
}

export const getHRReport = (month: number, year: number) =>
  api.get<{ success: boolean; data: HRReportData }>(`/reports/hr?month=${month}&year=${year}`);

export const getPayrollReport = (month: number, year: number) =>
  api.get<{ success: boolean; data: PayrollReportData }>(`/reports/payroll?month=${month}&year=${year}`);

export const getAttendanceReport = (month: number, year: number) =>
  api.get<{ success: boolean; data: AttendanceReportData }>(`/reports/attendance?month=${month}&year=${year}`);

export const getDividendReport = (month: number, year: number) =>
  api.get<{ success: boolean; data: DividendReportData }>(`/reports/dividend?month=${month}&year=${year}`);
