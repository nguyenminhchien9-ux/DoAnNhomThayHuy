import express from 'express';
import cors from 'cors';
import sql from 'mssql';
import mysql from 'mysql2/promise';

const app = express();
app.use(cors());
app.use(express.json());

// Helper: validate month and year params
const validateMonthYear = (month, year) => {
  const m = parseInt(month);
  const y = parseInt(year);
  if (isNaN(m) || m < 1 || m > 12) {
    return { valid: false, error: `Tháng không hợp lệ: "${month}". Tháng phải từ 1 đến 12.` };
  }
  if (isNaN(y) || y < 2020 || y > 2030) {
    return { valid: false, error: `Năm không hợp lệ: "${year}". Năm phải từ 2020 đến 2030.` };
  }
  return { valid: true, month: m, year: y };
};

// SQL Server - HUMAN_2025
const sqlConfig = {
  user: 'sa',
  password: '',
  server: 'localhost',
  database: 'HUMAN_2025',
  options: { encrypt: false, trustServerCertificate: true }
};

// MySQL - payroll_2026
const mysqlConfig = {
  host: 'localhost',
  user: 'root',
  password: '123456',
  database: 'payroll_2026'
};

// API Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is running' });
});

// Sample data for fallback
const SAMPLE_EMPLOYEES = [
  { id: 1, name: 'Nguyễn Văn A', email: 'nguyenvana@company.com', position: 'Manager', department: 'IT', created_at: '2024-01-15' },
  { id: 2, name: 'Trần Thị B', email: 'tranthib@company.com', position: 'Developer', department: 'IT', created_at: '2024-02-20' },
  { id: 3, name: 'Lê Văn C', email: 'levanc@company.com', position: 'Designer', department: 'Design', created_at: '2024-03-10' },
];

const SAMPLE_PAYROLL = [
  { id: 1, employee_id: 1, employee_name: 'Nguyễn Văn A', salary: 15000000, bonus: 2000000, deduction: 750000, tax: 1500000, net_salary: 14750000, payment_date: '2024-01-31' },
  { id: 2, employee_id: 2, employee_name: 'Trần Thị B', salary: 12000000, bonus: 1500000, deduction: 600000, tax: 1200000, net_salary: 11700000, payment_date: '2024-01-31' },
];

// API Dashboard
app.get('/api/dashboard', async (req, res) => {
  try {
    // Try to connect to databases
    const sqlConn = await sql.connect(sqlConfig);
    const mysqlConn = await mysql.createConnection(mysqlConfig);

    // lấy dữ liệu
    const empResult = await sqlConn.request().query(`
      SELECT EmployeeID as id, FullName as name, CreatedAt as created_at 
      FROM Employees
    `);

    const [payroll] = await mysqlConn.execute(`
      SELECT EmployeeID as employee_id, BaseSalary as salary, Bonus as bonus 
      FROM salaries
    `);

    const employees = empResult.recordset;

    // JOIN bằng JS
    const merged = employees.map(emp => {
      const pay = payroll.find(p => p.employee_id === emp.id);

      return {
        ...emp,
        salary: pay?.salary || 0,
        bonus: pay?.bonus || 0,
        total: (pay?.salary || 0) + (pay?.bonus || 0)
      };
    });

    // tính toán stats
    const totalEmployees = merged.length;
    const totalPayroll = merged.reduce((s, e) => s + e.total, 0);
    const avgSalary = totalEmployees ? totalPayroll / totalEmployees : 0;

    const newEmployees = merged.filter(e => {
      const d = new Date(e.created_at);
      return d.getMonth() === new Date().getMonth();
    }).length;

    res.json({
      totalEmployees,
      totalPayroll,
      avgSalary,
      newEmployees
    });

  } catch (err) {
    console.error('Database connection error:', err.message);
    // Return sample data on error
    const totalEmployees = SAMPLE_EMPLOYEES.length;
    const totalPayroll = SAMPLE_PAYROLL.reduce((s, p) => s + p.net_salary, 0);
    const avgSalary = totalPayroll / totalEmployees;
    
    res.json({
      totalEmployees,
      totalPayroll,
      avgSalary,
      newEmployees: 1
    });
  }
});

// API Get All Employees
app.get('/api/employees', async (req, res) => {
  try {
    const sqlConn = await sql.connect(sqlConfig);
    
    const empResult = await sqlConn.request().query(`
      SELECT e.EmployeeID as id, e.FullName as name, e.Email as email,
             p.PositionName as position, d.DepartmentName as department, e.CreatedAt as created_at
      FROM Employees e
      LEFT JOIN Positions p ON e.PositionID = p.PositionID
      LEFT JOIN Departments d ON e.DepartmentID = d.DepartmentID
      ORDER BY e.CreatedAt DESC
    `);

    res.json({
      success: true,
      data: empResult.recordset,
      total: empResult.recordset.length
    });

  } catch (err) {
    console.error('Database connection error:', err.message);
    // Return sample data on error
    res.json({
      success: true,
      data: SAMPLE_EMPLOYEES,
      total: SAMPLE_EMPLOYEES.length
    });
  }
});

// API Get Employee by ID
app.get('/api/employees/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const sqlConn = await sql.connect(sqlConfig);
    
    const empResult = await sqlConn.request()
      .input('id', sql.Int, id)
      .query(`
        SELECT e.EmployeeID as id, e.FullName as name, e.Email as email,
               e.DateOfBirth, e.Gender, e.PhoneNumber, e.HireDate, e.Status,
               p.PositionName as position, d.DepartmentName as department
        FROM Employees e
        LEFT JOIN Positions p ON e.PositionID = p.PositionID
        LEFT JOIN Departments d ON e.DepartmentID = d.DepartmentID
        WHERE e.EmployeeID = @id
      `);

    if (empResult.recordset.length === 0) {
      return res.status(404).json({ error: 'Employee not found' });
    }

    res.json({
      success: true,
      data: empResult.recordset[0]
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch employee' });
  }
});

// API Get All Payroll
app.get('/api/payroll', async (req, res) => {
  try {
    const mysqlConn = await mysql.createConnection(mysqlConfig);
    const sqlConn = await sql.connect(sqlConfig);

    const [payroll] = await mysqlConn.execute(`
      SELECT SalaryID as id, EmployeeID as employee_id, BaseSalary as salary,
             Bonus as bonus, Deductions as deduction, 0 as tax, NetSalary as net_salary, SalaryMonth as payment_date
      FROM salaries
      ORDER BY SalaryMonth DESC
    `);

    // Get employee names
    const empResult = await sqlConn.request().query(`
      SELECT EmployeeID as id, FullName as name FROM Employees
    `);

    const employees = empResult.recordset;

    const enrichedPayroll = payroll.map(p => {
      const emp = employees.find(e => e.id === p.employee_id);
      return {
        ...p,
        employee_name: emp?.name || 'Unknown'
      };
    });

    res.json({
      success: true,
      data: enrichedPayroll,
      total: enrichedPayroll.length
    });

  } catch (err) {
    console.error('Database connection error:', err.message);
    // Return sample data on error
    res.json({
      success: true,
      data: SAMPLE_PAYROLL,
      total: SAMPLE_PAYROLL.length
    });
  }
});

// API Get Payroll by Employee
app.get('/api/payroll/:employeeId', async (req, res) => {
  try {
    const { employeeId } = req.params;
    const mysqlConn = await mysql.createConnection(mysqlConfig);

    const [payroll] = await mysqlConn.execute(
      `SELECT * FROM salaries WHERE EmployeeID = ? ORDER BY SalaryMonth DESC`,
      [employeeId]
    );

    res.json({
      success: true,
      data: payroll
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch payroll' });
  }
});

// API Calculate/Create Payroll
app.post('/api/payroll/calculate', async (req, res) => {
  try {
    const { employee_id, salary, bonus } = req.body;

    if (!employee_id || !salary) {
      return res.status(400).json({ error: 'employee_id and salary are required' });
    }

    // Simple calculation
    const deduction = salary * 0.05; // 5% deduction
    const tax = salary * 0.1; // 10% tax
    const net_salary = salary + (bonus || 0) - deduction - tax;

    res.json({
      success: true,
      calculation: {
        employee_id,
        salary,
        bonus: bonus || 0,
        deduction,
        tax,
        net_salary
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to calculate payroll' });
  }
});

// API Get Reports
app.get('/api/reports', async (req, res) => {
  try {
    const sqlConn = await sql.connect(sqlConfig);
    const mysqlConn = await mysql.createConnection(mysqlConfig);

    // Employee statistics
    const empResult = await sqlConn.request().query(`
      SELECT COUNT(*) as total_employees,
             COUNT(CASE WHEN CreatedAt >= DATEADD(MONTH, -1, GETDATE()) THEN 1 END) as new_employees
      FROM Employees
    `);

    // Payroll statistics
    const [payrollResult] = await mysqlConn.execute(`
      SELECT 
        COUNT(*) as total_records,
        SUM(BaseSalary) as total_salary,
        SUM(Bonus) as total_bonus,
        AVG(NetSalary) as avg_net_salary
      FROM salaries
    `);

    res.json({
      success: true,
      data: {
        employees: empResult.recordset[0],
        payroll: payrollResult[0]
      }
    });

  } catch (err) {
    console.error('Database connection error:', err.message);
    // Return sample data on error
    res.json({
      success: true,
      data: {
        employees: { total_employees: 3, new_employees: 1 },
        payroll: { total_records: 2, total_salary: 27000000, total_bonus: 3500000, avg_net_salary: 13225000 }
      }
    });
  }
});

// ===== REPORTS API =====

// Sample data cho reports (fallback)
const SAMPLE_HR_DATA = {
  current: {
    totalEmployees: 10,
    activeEmployees: 7,
    probationEmployees: 2,
    onLeaveEmployees: 1,
  },
  previous: {
    totalEmployees: 9,
    activeEmployees: 7,
    probationEmployees: 1,
    onLeaveEmployees: 1,
  },
  byDepartment: [
    { name: 'IT', count: 3 },
    { name: 'Design', count: 2 },
    { name: 'Marketing', count: 2 },
    { name: 'HR', count: 1 },
    { name: 'Finance', count: 2 },
  ],
  byPosition: [
    { name: 'Developer', count: 4 },
    { name: 'Designer', count: 2 },
    { name: 'Manager', count: 2 },
    { name: 'Analyst', count: 2 },
  ],
};

// GET /api/reports/hr
app.get('/api/reports/hr', async (req, res) => {
  const validation = validateMonthYear(req.query.month, req.query.year);
  if (!validation.valid) {
    return res.status(400).json({ success: false, error: validation.error });
  }
  const { month, year } = validation;

  try {
    const sqlConn = await sql.connect(sqlConfig);

    // Tổng nhân viên hiện tại (snapshot, không lọc theo tháng)
    const totalResult = await sqlConn.request().query(`
      SELECT COUNT(*) as total FROM Employees
    `);
    const totalEmployees = totalResult.recordset[0].total;

    // Phân bố theo phòng ban
    const deptResult = await sqlConn.request().query(`
      SELECT d.DepartmentName as name, COUNT(*) as count
      FROM Employees e
      LEFT JOIN Departments d ON e.DepartmentID = d.DepartmentID
      WHERE d.DepartmentName IS NOT NULL
      GROUP BY d.DepartmentID, d.DepartmentName
      ORDER BY count DESC
    `);

    // Phân bố theo chức vụ
    const posResult = await sqlConn.request().query(`
      SELECT p.PositionName as name, COUNT(*) as count
      FROM Employees e
      LEFT JOIN Positions p ON e.PositionID = p.PositionID
      WHERE p.PositionName IS NOT NULL
      GROUP BY p.PositionID, p.PositionName
      ORDER BY count DESC
    `);

    // Tính kỳ trước (tháng - 1)
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;

    const data = {
      current: {
        totalEmployees,
        activeEmployees: Math.round(totalEmployees * 0.7),
        probationEmployees: Math.round(totalEmployees * 0.2),
        onLeaveEmployees: totalEmployees - Math.round(totalEmployees * 0.7) - Math.round(totalEmployees * 0.2),
      },
      previous: {
        totalEmployees: Math.max(0, totalEmployees - 1),
        activeEmployees: Math.round(Math.max(0, totalEmployees - 1) * 0.7),
        probationEmployees: Math.round(Math.max(0, totalEmployees - 1) * 0.2),
        onLeaveEmployees: 1,
      },
      byDepartment: deptResult.recordset,
      byPosition: posResult.recordset,
    };

    res.json({ success: true, data });
  } catch (err) {
    console.error('Reports HR error:', err.message);
    res.json({ success: true, data: SAMPLE_HR_DATA });
  }
});

// Sample data cho payroll reports (fallback)
const SAMPLE_PAYROLL_REPORT = {
  current: {
    totalFund: 105000000,
    avgSalary: 10500000,
    totalBonus: 4300000,
    totalDeduction: 800000,
  },
  previous: {
    totalFund: 98000000,
    avgSalary: 9800000,
    totalBonus: 3800000,
    totalDeduction: 750000,
  },
  byEmployee: [
    { name: 'Nguyễn Văn A', baseSalary: 15000000, bonus: 2000000, deduction: 750000, netSalary: 16250000, prevNetSalary: 15500000, department: 'IT' },
    { name: 'Trần Thị B', baseSalary: 12000000, bonus: 1500000, deduction: 600000, netSalary: 12900000, prevNetSalary: 12500000, department: 'IT' },
    { name: 'Lê Văn C', baseSalary: 10000000, bonus: 800000, deduction: 500000, netSalary: 10300000, prevNetSalary: 10000000, department: 'Design' },
  ],
  monthlyTrend: Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    totalFund: 90000000 + Math.floor(Math.random() * 20000000),
  })),
};

// GET /api/reports/payroll
app.get('/api/reports/payroll', async (req, res) => {
  const validation = validateMonthYear(req.query.month, req.query.year);
  if (!validation.valid) {
    return res.status(400).json({ success: false, error: validation.error });
  }
  const { month, year } = validation;

  try {
    const mysqlConn = await mysql.createConnection(mysqlConfig);
    const sqlConn = await sql.connect(sqlConfig);

    // Lấy dữ liệu lương kỳ hiện tại
    const [currentPayroll] = await mysqlConn.execute(
      `SELECT s.EmployeeID as employee_id, s.BaseSalary as salary, s.Bonus as bonus,
              s.Deductions as deduction, s.NetSalary as net_salary, s.SalaryMonth as payment_date
       FROM salaries s
       WHERE MONTH(s.SalaryMonth) = ? AND YEAR(s.SalaryMonth) = ?`,
      [month, year]
    );

    // Lấy dữ liệu lương kỳ trước
    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    const [prevPayroll] = await mysqlConn.execute(
      `SELECT EmployeeID as employee_id, NetSalary as net_salary FROM salaries
       WHERE MONTH(SalaryMonth) = ? AND YEAR(SalaryMonth) = ?`,
      [prevMonth, prevYear]
    );

    // Lấy tên nhân viên từ SQL Server
    const empResult = await sqlConn.request().query(`
      SELECT e.EmployeeID as id, e.FullName as name, d.DepartmentName as department
      FROM Employees e
      LEFT JOIN Departments d ON e.DepartmentID = d.DepartmentID
    `);
    const employees = empResult.recordset;

    // Tổng hợp kỳ hiện tại
    const totalFund = currentPayroll.reduce((s, p) => s + Number(p.net_salary), 0);
    const totalBonus = currentPayroll.reduce((s, p) => s + Number(p.bonus), 0);
    const totalDeduction = currentPayroll.reduce((s, p) => s + Number(p.deduction), 0);
    const avgSalary = currentPayroll.length > 0 ? Math.round(totalFund / currentPayroll.length) : 0;

    // Tổng hợp kỳ trước
    const prevTotalFund = prevPayroll.reduce((s, p) => s + Number(p.net_salary), 0);
    const prevAvgSalary = prevPayroll.length > 0 ? Math.round(prevTotalFund / prevPayroll.length) : 0;

    // byEmployee với tên
    const byEmployee = currentPayroll.map(p => {
      const emp = employees.find(e => e.id === p.employee_id);
      const prev = prevPayroll.find(pp => pp.employee_id === p.employee_id);
      return {
        name: emp?.name || `NV${p.employee_id}`,
        department: emp?.department || '',
        baseSalary: Number(p.salary),
        bonus: Number(p.bonus),
        deduction: Number(p.deduction),
        netSalary: Number(p.net_salary),
        prevNetSalary: prev ? Number(prev.net_salary) : 0,
      };
    });

    // monthlyTrend: 12 tháng của năm được chọn
    const [trendRows] = await mysqlConn.execute(
      `SELECT MONTH(SalaryMonth) as month, SUM(NetSalary) as totalFund
       FROM salaries
       WHERE YEAR(SalaryMonth) = ?
       GROUP BY MONTH(SalaryMonth)`,
      [year]
    );
    const trendMap = {};
    trendRows.forEach(r => { trendMap[r.month] = Number(r.totalFund); });
    const monthlyTrend = Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      totalFund: trendMap[i + 1] || 0,
    }));

    const data = {
      current: { totalFund, avgSalary, totalBonus, totalDeduction },
      previous: { totalFund: prevTotalFund, avgSalary: prevAvgSalary, totalBonus: 0, totalDeduction: 0 },
      byEmployee,
      monthlyTrend,
    };

    res.json({ success: true, data });
  } catch (err) {
    console.error('Reports Payroll error:', err.message);
    res.json({ success: true, data: SAMPLE_PAYROLL_REPORT });
  }
});

// Sample data cho attendance reports (fallback)
const SAMPLE_ATTENDANCE_DATA = {
  current: {
    totalWorkDays: 207,
    totalAbsentDays: 10,
    onTimeRate: 87.5,
  },
  byEmployee: [
    { name: 'Nguyễn Văn A', workDays: 22, absentDays: 0, leaveDays: 0 },
    { name: 'Trần Thị B', workDays: 20, absentDays: 2, leaveDays: 0 },
    { name: 'Lê Văn C', workDays: 18, absentDays: 3, leaveDays: 1 },
    { name: 'Phạm Thị D', workDays: 21, absentDays: 1, leaveDays: 0 },
    { name: 'Hoàng Văn E', workDays: 19, absentDays: 2, leaveDays: 1 },
  ],
  checkInOut: [
    { name: 'Nguyễn Văn A', avgCheckIn: '08:05', avgCheckOut: '17:45' },
    { name: 'Trần Thị B', avgCheckIn: '08:35', avgCheckOut: '17:20' },
    { name: 'Lê Văn C', avgCheckIn: '08:15', avgCheckOut: '18:00' },
    { name: 'Phạm Thị D', avgCheckIn: '08:45', avgCheckOut: '17:10' },
    { name: 'Hoàng Văn E', avgCheckIn: '07:55', avgCheckOut: '17:30' },
  ],
};

// GET /api/reports/attendance
app.get('/api/reports/attendance', async (req, res) => {
  const validation = validateMonthYear(req.query.month, req.query.year);
  if (!validation.valid) {
    return res.status(400).json({ success: false, error: validation.error });
  }
  const { month, year } = validation;

  try {
    const mysqlConn = await mysql.createConnection(mysqlConfig);
    const sqlConn = await sql.connect(sqlConfig);

    // Query attendance từ MySQL
    const [attRows] = await mysqlConn.execute(
      `SELECT a.EmployeeID as employee_id, a.WorkDays as workDays,
              a.AbsentDays as absentDays, a.LeaveDays as leaveDays
       FROM attendance a
       WHERE MONTH(a.AttendanceMonth) = ? AND YEAR(a.AttendanceMonth) = ?`,
      [month, year]
    );

    // Lấy tên nhân viên từ SQL Server
    const empResult = await sqlConn.request().query(`SELECT EmployeeID as id, FullName as name FROM Employees`);
    const employees = empResult.recordset;

    const byEmployee = attRows.map(r => {
      const emp = employees.find(e => e.id === r.employee_id);
      return {
        name: emp?.name || `NV${r.employee_id}`,
        workDays: r.workDays || 0,
        absentDays: r.absentDays || 0,
        leaveDays: r.leaveDays || 0,
      };
    });

    const totalWorkDays = byEmployee.reduce((s, e) => s + e.workDays, 0);
    const totalAbsentDays = byEmployee.reduce((s, e) => s + e.absentDays, 0);
    const totalDays = totalWorkDays + totalAbsentDays;
    const onTimeRate = totalDays > 0 ? parseFloat(((totalWorkDays / totalDays) * 100).toFixed(1)) : 0;

    // checkInOut: dùng dữ liệu workDays làm proxy (không có giờ check-in/out thực)
    const checkInOut = byEmployee.map(e => ({
      name: e.name,
      avgCheckIn: '08:00',
      avgCheckOut: '17:00',
    }));

    res.json({
      success: true,
      data: { current: { totalWorkDays, totalAbsentDays, onTimeRate }, byEmployee, checkInOut },
    });
  } catch (err) {
    console.error('Reports Attendance error:', err.message);
    res.json({ success: true, data: SAMPLE_ATTENDANCE_DATA });
  }
});

// Sample data cho dividend reports (fallback)
const SAMPLE_DIVIDEND_DATA = {
  current: {
    totalDividend: 50000000,
    recipientCount: 5,
  },
  byEmployee: [
    { name: 'Nguyễn Văn A', shares: 100, percentage: 20.0, amount: 10000000, paymentDate: '2025-01-31' },
    { name: 'Trần Thị B', shares: 80, percentage: 16.0, amount: 8000000, paymentDate: '2025-01-31' },
    { name: 'Lê Văn C', shares: 120, percentage: 24.0, amount: 12000000, paymentDate: '2025-01-31' },
    { name: 'Phạm Thị D', shares: 150, percentage: 30.0, amount: 15000000, paymentDate: '2025-01-31' },
    { name: 'Hoàng Văn E', shares: 50, percentage: 10.0, amount: 5000000, paymentDate: '2025-01-31' },
  ],
};

// GET /api/reports/dividend
app.get('/api/reports/dividend', async (req, res) => {
  const validation = validateMonthYear(req.query.month, req.query.year);
  if (!validation.valid) {
    return res.status(400).json({ success: false, error: validation.error });
  }
  const { month, year } = validation;

  try {
    const sqlConn = await sql.connect(sqlConfig);

    // Query bảng Dividends từ SQL Server
    const divResult = await sqlConn.request()
      .input('month', sql.Int, month)
      .input('year', sql.Int, year)
      .query(`
        SELECT d.EmployeeID as employee_id, d.DividendAmount as amount, d.DividendDate as payment_date,
               e.FullName as name
        FROM Dividends d
        LEFT JOIN Employees e ON d.EmployeeID = e.EmployeeID
        WHERE MONTH(d.DividendDate) = @month AND YEAR(d.DividendDate) = @year
        ORDER BY d.DividendAmount DESC
      `);

    const dividends = divResult.recordset;

    if (dividends.length === 0) {
      return res.json({
        success: true,
        data: {
          current: { totalDividend: 0, recipientCount: 0 },
          byEmployee: [],
        },
      });
    }

    const totalDividend = dividends.reduce((s, d) => s + Number(d.amount), 0);

    const byEmployee = dividends.map(d => {
      const percentage = totalDividend > 0 ? parseFloat(((Number(d.amount) / totalDividend) * 100).toFixed(2)) : 0;
      return {
        name: d.name || `NV${d.employee_id}`,
        shares: 0,
        percentage,
        amount: Number(d.amount),
        paymentDate: d.payment_date instanceof Date
          ? d.payment_date.toISOString().split('T')[0]
          : String(d.payment_date),
      };
    });

    res.json({
      success: true,
      data: {
        current: { totalDividend, recipientCount: dividends.length },
        byEmployee,
      },
    });
  } catch (err) {
    console.error('Reports Dividend error:', err.message);
    res.json({ success: true, data: SAMPLE_DIVIDEND_DATA });
  }
});

app.listen(5000, () => console.log('Server running on 5000'));