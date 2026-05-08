import React, { useMemo, useState } from 'react';
import { Calculator, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
const formatCurrency = (v: number) =>
  v.toLocaleString('vi-VN') + ' VNĐ';

// Bậc thuế TNCN lũy tiến (VNĐ/tháng)
const taxBrackets = [
  { upTo: 5_000_000, rate: 0.05 },
  { upTo: 10_000_000, rate: 0.1 },
  { upTo: 18_000_000, rate: 0.15 },
  { upTo: 32_000_000, rate: 0.2 },
  { upTo: 52_000_000, rate: 0.25 },
  { upTo: 80_000_000, rate: 0.3 },
  { upTo: Infinity, rate: 0.35 },
];

const PERSONAL_DEDUCTION = 11_000_000;
const DEPENDENT_DEDUCTION = 4_400_000;
const SI_RATE = 0.08; // BHXH 8%
const HI_RATE = 0.015; // BHYT 1.5%
const UI_RATE = 0.01; // BHTN 1%

const calcTax = (taxable: number) => {
  if (taxable <= 0) return 0;
  let tax = 0;
  let prev = 0;
  for (const b of taxBrackets) {
    if (taxable <= b.upTo) {
      tax += (taxable - prev) * b.rate;
      return tax;
    }
    tax += (b.upTo - prev) * b.rate;
    prev = b.upTo;
  }
  return tax;
};

const PayrollCalculator: React.FC = () => {
  const [baseSalary, setBaseSalary] = useState(15_000_000);
  const [workDays, setWorkDays] = useState(22);
  const [standardDays, setStandardDays] = useState(22);
  const [overtimeHours, setOvertimeHours] = useState(0);
  const [overtimeRate, setOvertimeRate] = useState(1.5);
  const [bonus, setBonus] = useState(0);
  const [allowance, setAllowance] = useState(0);
  const [dependents, setDependents] = useState(0);

  const result = useMemo(() => {
    const actualBase = (baseSalary * workDays) / Math.max(standardDays, 1);
    const hourlyRate = baseSalary / (standardDays * 8);
    const overtimePay = hourlyRate * overtimeHours * overtimeRate;
    const gross = actualBase + overtimePay + bonus + allowance;

    const insuranceBase = baseSalary;
    const si = insuranceBase * SI_RATE;
    const hi = insuranceBase * HI_RATE;
    const ui = insuranceBase * UI_RATE;
    const insurance = si + hi + ui;

    const taxable =
      gross - insurance - PERSONAL_DEDUCTION - dependents * DEPENDENT_DEDUCTION;
    const tax = calcTax(taxable);
    const net = gross - insurance - tax;

    return { actualBase, overtimePay, gross, si, hi, ui, insurance, taxable, tax, net };
  }, [baseSalary, workDays, standardDays, overtimeHours, overtimeRate, bonus, allowance, dependents]);

  const reset = () => {
    setBaseSalary(15_000_000);
    setWorkDays(22);
    setStandardDays(22);
    setOvertimeHours(0);
    setOvertimeRate(1.5);
    setBonus(0);
    setAllowance(0);
    setDependents(0);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Calculator className="h-6 w-6 text-accent" /> Tính lương
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Mô phỏng lương thực nhận theo quy định BHXH & thuế TNCN lũy tiến hiện hành.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={reset}>
          <RotateCcw className="h-4 w-4 mr-2" /> Đặt lại
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input */}
        <div className="stat-card lg:col-span-2 space-y-4">
          <h3 className="font-semibold">Thông số đầu vào</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Lương cơ bản (VNĐ)" value={baseSalary} onChange={setBaseSalary} />
            <Field label="Số người phụ thuộc" value={dependents} onChange={setDependents} />
            <Field label="Ngày công thực tế" value={workDays} onChange={setWorkDays} />
            <Field label="Ngày công chuẩn" value={standardDays} onChange={setStandardDays} />
            <Field label="Số giờ tăng ca" value={overtimeHours} onChange={setOvertimeHours} />
            <Field label="Hệ số tăng ca (×)" value={overtimeRate} onChange={setOvertimeRate} step={0.1} />
            <Field label="Thưởng (VNĐ)" value={bonus} onChange={setBonus} />
            <Field label="Phụ cấp (VNĐ)" value={allowance} onChange={setAllowance} />
          </div>

          <div className="text-xs text-muted-foreground border-t pt-3 space-y-1">
            <p>• BHXH 8% + BHYT 1.5% + BHTN 1% (tính trên lương cơ bản).</p>
            <p>• Giảm trừ bản thân: {formatCurrency(PERSONAL_DEDUCTION)} / tháng.</p>
            <p>• Giảm trừ phụ thuộc: {formatCurrency(DEPENDENT_DEDUCTION)} / người / tháng.</p>
          </div>
        </div>

        {/* Result */}
        <div className="stat-card space-y-3">
          <h3 className="font-semibold">Kết quả</h3>
          <Row label="Lương theo ngày công" value={result.actualBase} />
          <Row label="Lương tăng ca" value={result.overtimePay} positive />
          <Row label="Thưởng + Phụ cấp" value={bonus + allowance} positive />
          <div className="flex justify-between text-sm pt-2 border-t font-medium">
            <span>Tổng thu nhập</span>
            <span>{formatCurrency(result.gross)}</span>
          </div>
          <Row label="BHXH (8%)" value={-result.si} />
          <Row label="BHYT (1.5%)" value={-result.hi} />
          <Row label="BHTN (1%)" value={-result.ui} />
          <Row label="Thu nhập chịu thuế" value={result.taxable} muted />
          <Row label="Thuế TNCN" value={-result.tax} />
          <div className="flex justify-between pt-3 border-t">
            <span className="font-semibold">Thực nhận</span>
            <span className="text-lg font-bold text-accent">{formatCurrency(result.net)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

const Field: React.FC<{
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
}> = ({ label, value, onChange, step = 1 }) => (
  <div>
    <Label className="text-xs">{label}</Label>
    <Input
      type="number"
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value) || 0)}
      className="mt-1"
    />
  </div>
);

const Row: React.FC<{ label: string; value: number; positive?: boolean; muted?: boolean }> = ({
  label, value, positive, muted,
}) => (
  <div className="flex justify-between text-sm">
    <span className="text-muted-foreground">{label}</span>
    <span
      className={
        muted ? 'font-medium' :
        value < 0 ? 'text-destructive font-medium' :
        positive ? 'text-success font-medium' : 'font-medium'
      }
    >
      {formatCurrency(value)}
    </span>
  </div>
);

export default PayrollCalculator;
