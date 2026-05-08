import React, { useState } from "react";
import {
  mockEmployees,
  mockAuditLogs,
  roleLabels,
  User,
  AuditLog,
} from "@/data/mockData";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

import { Plus, Edit, Trash2, Shield, History } from "lucide-react";

/* ================= ROLE COLORS ================= */

const roleColors: Record<User["role"], string> = {
  admin: "bg-destructive/10 text-destructive",
  hr_manager: "bg-accent/10 text-accent",
  payroll_manager: "bg-green-500/10 text-green-500",
  employee: "bg-muted text-muted-foreground",
};

/* ================= ADMIN PANEL ================= */

const AdminPanel: React.FC = () => {
  const [users, setUsers] = useState<User[]>(mockEmployees);
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);

  // form state (FIX: controlled form thay vì defaultValue)
  const [form, setForm] = useState<Partial<User>>({
    name: "",
    email: "",
    role: "employee",
  });

  const openCreate = () => {
    setEditUser(null);
    setForm({ name: "", email: "", role: "employee" });
    setShowModal(true);
  };

  const openEdit = (user: User) => {
    setEditUser(user);
    setForm(user);
    setShowModal(true);
  };

  const handleDelete = (id: number) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa tài khoản này?")) {
      setUsers((prev) => prev.filter((u) => u.id !== id));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editUser) {
      // update
      setUsers((prev) =>
        prev.map((u) =>
          u.id === editUser.id ? { ...u, ...(form as User) } : u
        )
      );
    } else {
      // create
      const newUser: User = {
        ...(form as User),
        id: Date.now(),
      };
      setUsers((prev) => [...prev, newUser]);
    }

    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Quản trị hệ thống</h1>

      <Tabs defaultValue="users">
        <TabsList>
          <TabsTrigger value="users">
            <Shield className="h-4 w-4 mr-2" />
            Người dùng
          </TabsTrigger>

          <TabsTrigger value="audit">
            <History className="h-4 w-4 mr-2" />
            Nhật ký
          </TabsTrigger>
        </TabsList>

        {/* ================= USERS ================= */}
        <TabsContent value="users" className="mt-4 space-y-4">
          <div className="flex justify-end">
            <Button size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4 mr-2" />
              Thêm tài khoản
            </Button>
          </div>

          <div className="bg-card rounded-lg border overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-secondary">
                  <th className="text-left p-3">Họ tên</th>
                  <th className="text-left p-3">Email</th>
                  <th className="text-left p-3">Vai trò</th>
                  <th className="text-right p-3">Thao tác</th>
                </tr>
              </thead>

              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b hover:bg-secondary/50">
                    <td className="p-3 font-medium">{u.name}</td>
                    <td className="p-3 text-muted-foreground">
                      {u.email || "no-email"}
                    </td>

                    <td className="p-3">
                      <Badge className={roleColors[u.role]}>
                        {roleLabels[u.role]}
                      </Badge>
                    </td>

                    <td className="p-3 text-right space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => openEdit(u)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        onClick={() => handleDelete(u.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* ================= AUDIT ================= */}
        <TabsContent value="audit" className="mt-4">
          <div className="bg-card rounded-lg border overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-secondary">
                  <th className="p-3">Thời gian</th>
                  <th className="p-3">Người dùng</th>
                  <th className="p-3">Hành động</th>
                  <th className="p-3">Chi tiết</th>
                  <th className="p-3">IP</th>
                </tr>
              </thead>

              <tbody>
                {mockAuditLogs.map((log: AuditLog, i: number) => (
                  <tr key={i} className="border-b hover:bg-secondary/50">
                    <td className="p-3 text-xs">{log.timestamp}</td>
                    <td className="p-3">{log.userName}</td>
                    <td className="p-3">{log.action}</td>
                    <td className="p-3">{log.detail}</td>
                    <td className="p-3 text-xs">{log.ip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>

      {/* ================= MODAL ================= */}
      <Dialog
        open={showModal}
        onOpenChange={(open) => {
          setShowModal(open);
          if (!open) setEditUser(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editUser ? "Sửa tài khoản" : "Thêm tài khoản"}
            </DialogTitle>
          </DialogHeader>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <Label>Họ tên</Label>
              <Input
                value={form.name || ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                required
              />
            </div>

            <div>
              <Label>Email</Label>
              <Input
                value={form.email || ""}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
                required
              />
            </div>

            {!editUser && (
              <div>
                <Label>Mật khẩu</Label>
                <Input type="password" required />
              </div>
            )}

            <div>
              <Label>Vai trò</Label>
              <select
                value={form.role}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    role: e.target.value as User["role"],
                  }))
                }
                className="w-full h-10 border rounded-md px-3"
              >
                <option value="admin">Admin</option>
                <option value="hr_manager">HR</option>
                <option value="payroll_manager">Payroll</option>
                <option value="employee">Employee</option>
              </select>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                type="button"
                onClick={() => setShowModal(false)}
              >
                Hủy
              </Button>
              <Button type="submit">Lưu</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminPanel;