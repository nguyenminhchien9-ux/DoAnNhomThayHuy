// ===== ROLE =====
export type Role = "admin" | "hr_manager" | "payroll_manager" | "employee";

// ===== USER =====
export type User = {
  id: number;
  name: string;
  email: string;
  role: Role;
};

// ===== DEPARTMENT =====
export type Department = {
  id: number;
  name: string;
  manager: string;
  description: string;
};

// ===== POSITION =====
export type Position = {
  id: number;
  name: string;
  departmentId: number;
  level: string;
  description: string;
};

// ===== ALERT =====
export type Alert = {
  id: number;
  title: string;
  message: string;
  type: "info" | "warning" | "error";
  date: string;
};

// ===== AUDIT LOG =====
export type AuditLog = {
  id: number;
  timestamp: string;
  userName: string;
  action: string;
  detail: string;
  ip: string;
};

// ================= MOCK DATA =================

// USERS
export const mockEmployees: User[] = [
  {
    id: 1,
    name: "Admin",
    email: "admin@gmail.com",
    role: "admin",
  },
  {
    id: 2,
    name: "HR Manager",
    email: "hr@gmail.com",
    role: "hr_manager",
  },
];

// DEPARTMENTS
export const mockDepartments: Department[] = [
  {
    id: 1,
    name: "IT",
    manager: "Nguyễn Văn A",
    description: "Phòng công nghệ thông tin",
  },
  {
    id: 2,
    name: "HR",
    manager: "Trần Thị B",
    description: "Phòng nhân sự",
  },
];

// POSITIONS
export const mockPositions: Position[] = [
  {
    id: 1,
    name: "Developer",
    departmentId: 1,
    level: "Junior",
    description: "Lập trình viên",
  },
  {
    id: 2,
    name: "HR Manager",
    departmentId: 2,
    level: "Senior",
    description: "Quản lý nhân sự",
  },
];

// ALERTS
export const mockAlerts: Alert[] = [
  {
    id: 1,
    title: "Thiếu dữ liệu",
    message: "Thiếu dữ liệu chấm công",
    type: "warning",
    date: "2026-05-07",
  },
];

// AUDIT LOGS
export const mockAuditLogs: AuditLog[] = [
  {
    id: 1,
    timestamp: "2026-05-07 10:00",
    userName: "Admin",
    action: "Tạo tài khoản",
    detail: "Tạo user HR",
    ip: "192.168.1.1",
  },
];

// OTHER
export const mockLeaveRequests: any[] = [];

// ===== ROLE LABEL =====
export const roleLabels: Record<Role, string> = {
  admin: "Admin",
  hr_manager: "HR Manager",
  payroll_manager: "Payroll Manager",
  employee: "Nhân viên",
};