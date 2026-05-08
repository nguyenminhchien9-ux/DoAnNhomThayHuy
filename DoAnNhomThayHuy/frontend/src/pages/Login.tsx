import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Role, roleLabels, mockEmployees } from "../data/mockData";
import { Eye, EyeOff, Moon, Sun } from "lucide-react";
import { useTheme } from "../hooks/useTheme";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import logo from "../assets/logo.png";

interface LoginProps {
  onGoToRegister?: () => void;
}

const Login: React.FC<LoginProps> = ({ onGoToRegister }) => {
  const { login, loginAs } = useAuth();
  const { isDark, toggle: toggleTheme } = useTheme();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!login(email, password)) {
      setError("Email không tồn tại trong hệ thống");
    }
  };

  const quickLogins: { role: Role; label: string; desc: string }[] = [
    { role: "admin", label: "Admin", desc: "Toàn quyền truy cập" },
    { role: "hr_manager", label: "HR Manager", desc: "Quản lý nhân sự" },
    { role: "payroll_manager", label: "Payroll Manager", desc: "Quản lý tiền lương" },
    { role: "employee", label: "Nhân viên", desc: "Xem thông tin cá nhân" },
  ];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative">
      {/* THEME */}
      <button
        onClick={toggleTheme}
        className="absolute top-4 right-4 p-2 rounded-lg bg-muted hover:bg-secondary"
      >
        {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      </button>

      <div className="w-full max-w-md">
        {/* LOGO */}
        <div className="text-center mb-8">
          <img src={logo} className="mx-auto mb-4 h-20 w-20" />
          <h1 className="text-2xl font-bold">HR & Payroll System</h1>
          <p className="text-sm text-muted-foreground">
            Hệ thống quản lý nhân sự
          </p>
        </div>

        {/* FORM */}
        <div className="bg-card border rounded-xl p-6">
          <h2 className="font-semibold mb-4">Đăng nhập</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              placeholder="Email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
            />

            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Mật khẩu"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {error && <p className="text-red-500 text-sm">{error}</p>}

            <Button className="w-full">Đăng nhập</Button>
          </form>

          {/* QUICK LOGIN */}
          <div className="mt-6 border-t pt-4">
            <p className="text-xs text-center text-muted-foreground mb-2">
              Demo nhanh
            </p>

            <div className="grid grid-cols-2 gap-2">
              {quickLogins.map((q) => (
                <button
                  key={q.role}
                  onClick={() => loginAs(q.role)}
                  className="border p-2 rounded text-left"
                >
                  <p className="text-sm font-medium">{q.label}</p>
                  <p className="text-xs text-muted-foreground">{q.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* DEMO ACCOUNT */}
        <div className="mt-4 border p-3 rounded">
          <p className="text-xs mb-2 text-muted-foreground">
            Tài khoản demo:
          </p>

          {mockEmployees.map((u) => (
            <p key={u.id} className="text-xs">
              {u.email} - {roleLabels[u.role]}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Login;