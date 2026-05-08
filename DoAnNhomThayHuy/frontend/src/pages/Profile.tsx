import React, { useState } from 'react';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { roleLabels } from '@/data/mockData';
import { User as UserIcon, Mail, Shield, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Họ tên tối thiểu 2 ký tự').max(100),
  email: z.string().trim().email('Email không hợp lệ').max(255),
});

const Profile: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!user) return null;

  const initials = user.name.split(' ').map(p => p[0]).slice(-2).join('').toUpperCase();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = profileSchema.safeParse(form);
    if (!parsed.success) {
      const fe: Record<string, string> = {};
      parsed.error.issues.forEach(i => { const k = i.path[0] as string; if (!fe[k]) fe[k] = i.message; });
      setErrors(fe);
      return;
    }
    setErrors({});
    updateProfile(parsed.data);
    toast({ title: 'Đã cập nhật hồ sơ', description: 'Thông tin cá nhân được lưu thành công.' });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold">Hồ sơ cá nhân</h1>
        <p className="text-sm text-muted-foreground mt-1">Quản lý thông tin tài khoản của bạn</p>
      </div>

      <div className="stat-card">
        <div className="flex items-center gap-4 pb-6 border-b">
          <div className="h-20 w-20 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-2xl font-semibold">
            {initials}
          </div>
          <div>
            <h2 className="text-xl font-semibold">{user.name}</h2>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <span className="inline-flex items-center gap-1 mt-2 px-2 py-0.5 rounded-md bg-accent/10 text-accent text-xs font-medium">
              <Shield className="h-3 w-3" /> {roleLabels[user.role]}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="pt-6 space-y-4" noValidate>
          <div>
            <Label htmlFor="name" className="flex items-center gap-2"><UserIcon className="h-4 w-4" /> Họ và tên</Label>
            <Input
              id="name"
              value={form.name}
              onChange={e => { setForm(p => ({ ...p, name: e.target.value })); setErrors(p => ({ ...p, name: '' })); }}
              maxLength={100}
            />
            {errors.name && <p className="text-sm text-destructive mt-1">{errors.name}</p>}
          </div>

          <div>
            <Label htmlFor="email" className="flex items-center gap-2"><Mail className="h-4 w-4" /> Email</Label>
            <Input
              id="email"
              type="email"
              value={form.email}
              onChange={e => { setForm(p => ({ ...p, email: e.target.value })); setErrors(p => ({ ...p, email: '' })); }}
              maxLength={255}
            />
            {errors.email && <p className="text-sm text-destructive mt-1">{errors.email}</p>}
          </div>

          <div>
            <Label className="flex items-center gap-2"><Shield className="h-4 w-4" /> Vai trò</Label>
            <Input value={roleLabels[user.role]} disabled />
            <p className="text-xs text-muted-foreground mt-1">Vai trò chỉ có thể thay đổi bởi Quản trị viên</p>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit"><Save className="h-4 w-4 mr-2" /> Lưu thay đổi</Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
