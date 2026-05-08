import React, { useState } from 'react';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { Eye, EyeOff, Moon, Sun, ArrowLeft } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import logo from '@/assets/logo.png';

const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Họ tên tối thiểu 2 ký tự').max(100, 'Họ tên tối đa 100 ký tự'),
    email: z.string().trim().email('Email không hợp lệ').max(255),
    password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự').max(100),
    confirm: z.string(),
  })
  .refine(d => d.password === d.confirm, { message: 'Mật khẩu xác nhận không khớp', path: ['confirm'] });

interface RegisterProps {
  onBackToLogin: () => void;
}

const Register: React.FC<RegisterProps> = ({ onBackToLogin }) => {
  const { register } = useAuth();
  const { isDark, toggle: toggleTheme } = useTheme();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (key: keyof typeof form, value: string) => {
    setForm(p => ({ ...p, [key]: value }));
    setErrors(p => ({ ...p, [key]: '', form: '' }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = registerSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      parsed.error.issues.forEach(i => {
        const k = i.path[0] as string;
        if (!fieldErrors[k]) fieldErrors[k] = i.message;
      });
      setErrors(fieldErrors);
      return;
    }
    const result = register({ name: parsed.data.name, email: parsed.data.email, password: parsed.data.password });
    if (!result.success) {
      setErrors({ form: result.error || 'Đăng ký thất bại' });
      return;
    }
    toast({ title: 'Đăng ký thành công', description: 'Chào mừng bạn đến với hệ thống!' });
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative">
      <button
        onClick={toggleTheme}
        className="absolute top-4 right-4 p-2 rounded-lg bg-muted hover:bg-secondary transition-colors text-foreground"
        title={isDark ? 'Chế độ sáng' : 'Chế độ tối'}
      >
        {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      </button>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <img src={logo} alt="HR & Payroll" width={80} height={80} className="mx-auto mb-4 h-20 w-20 object-contain" />
          <h1 className="text-2xl font-bold text-foreground">Tạo tài khoản mới</h1>
          <p className="text-muted-foreground text-sm mt-1">Đăng ký để truy cập hệ thống HR & Payroll</p>
        </div>

        <div className="bg-card card-gold-border rounded-xl p-6 shadow-lg">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <Label htmlFor="name">Họ và tên</Label>
              <Input id="name" value={form.name} onChange={e => handleChange('name', e.target.value)} maxLength={100} />
              {errors.name && <p className="text-sm text-destructive mt-1">{errors.name}</p>}
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={form.email} onChange={e => handleChange('email', e.target.value)} maxLength={255} />
              {errors.email && <p className="text-sm text-destructive mt-1">{errors.email}</p>}
            </div>
            <div>
              <Label htmlFor="password">Mật khẩu</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => handleChange('password', e.target.value)}
                  maxLength={100}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-sm text-destructive mt-1">{errors.password}</p>}
            </div>
            <div>
              <Label htmlFor="confirm">Xác nhận mật khẩu</Label>
              <Input
                id="confirm"
                type={showPassword ? 'text' : 'password'}
                value={form.confirm}
                onChange={e => handleChange('confirm', e.target.value)}
                maxLength={100}
              />
              {errors.confirm && <p className="text-sm text-destructive mt-1">{errors.confirm}</p>}
            </div>
            {errors.form && <p className="text-sm text-destructive">{errors.form}</p>}
            <Button type="submit" className="w-full">Đăng ký</Button>
            <button
              type="button"
              onClick={onBackToLogin}
              className="w-full text-sm text-accent hover:underline flex items-center justify-center gap-1"
            >
              <ArrowLeft className="h-3 w-3" /> Quay lại đăng nhập
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
