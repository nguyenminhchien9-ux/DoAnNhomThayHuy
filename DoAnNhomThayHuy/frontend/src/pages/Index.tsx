import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';

import Dashboard from '@/pages/Dashboard';
import Employees from '@/pages/Employees';
import Payroll from '@/pages/Payroll';
import PayrollCalculator from '@/pages/PayrollCalculator';
import Departments from '@/pages/Departments';
import Attendance from '@/pages/Attendance';
import Reports from '@/pages/Reports';
import Alerts from '@/pages/Alerts';
import AdminPanel from '@/pages/AdminPanel';
import Profile from '@/pages/Profile';

const pages: Record<string, React.FC> = {
  dashboard: Dashboard,
  employees: Employees,
  payroll: Payroll,
  'payroll-calc': PayrollCalculator,
  departments: Departments,
  attendance: Attendance,
  reports: Reports,
  alerts: Alerts,
  admin: AdminPanel,
  profile: Profile,
};

const Index: React.FC = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');

  const PageComponent = pages[currentPage] || Dashboard;

  return (
    <DashboardLayout currentPage={currentPage} onNavigate={setCurrentPage}>
      <PageComponent />
    </DashboardLayout>
  );
};

export default Index;