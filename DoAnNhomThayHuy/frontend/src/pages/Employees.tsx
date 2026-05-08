import React, { useState, useEffect } from "react";
import { User } from "../data/mockData";
import { Plus, Edit, Trash2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import api from "../services/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";

// ===== TYPE =====
type Employee = User & {
  code: string;
  phone: string;
  department: string;
  position: string;
  salary: number;
  joinDate: string;
  gender: string;
  status: "active" | "inactive" | "probation";
};

// ===== STATUS =====
const statusMap: Record<
  Employee["status"],
  { label: string; className: string }
> = {
  active: { label: "Đang làm", className: "bg-green-500/10 text-green-500" },
  inactive: { label: "Nghỉ việc", className: "bg-red-500/10 text-red-500" },
  probation: { label: "Thử việc", className: "bg-yellow-500/10 text-yellow-500" },
};

const Employees: React.FC = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editEmployee, setEditEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  // ===== FETCH DATA =====
  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const response = await api.get('/employees');
        if (response.data?.data) {
          // Add default values for missing fields
          const formattedData = response.data.data.map((emp: any) => ({
            ...emp,
            status: emp.status || 'active',
            code: emp.code || `NV${emp.id}`,
            phone: emp.phone || '',
            gender: emp.gender || 'male',
            role: emp.role || 'employee',
            joinDate: emp.joinDate || new Date().toISOString().split('T')[0]
          }));
          setEmployees(formattedData);
        }
      } catch (error) {
        console.error('Failed to fetch employees:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchEmployees();
  }, []);

  // ===== FILTER =====
  const filtered = employees.filter((e) =>
    (e.name || "").toLowerCase().includes(search.toLowerCase()) ||
    (e.code || "").toLowerCase().includes(search.toLowerCase()) ||
    (e.email || "").toLowerCase().includes(search.toLowerCase())
  );

  // ===== DELETE =====
  const handleDelete = (id: number) => {
    if (confirm("Bạn có chắc chắn muốn xóa nhân viên này?")) {
      setEmployees((prev) => prev.filter((e) => e.id !== id));
    }
  };

  // ===== SAVE =====
  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd) as Record<string, string>;

    if (editEmployee) {
      setEmployees((prev) =>
        prev.map((emp) =>
          emp.id === editEmployee.id
            ? {
                ...emp,
                ...data,
                salary: Number(data.salary),
              }
            : emp
        )
      );
    } else {
      const newEmp: Employee = {
        id: Date.now(),
        code: `NV${(employees.length + 1).toString().padStart(3, "0")}`,
        name: data.name,
        email: data.email,
        phone: data.phone,
        department: data.department,
        position: data.position,
        salary: Number(data.salary),
        joinDate: data.joinDate,
        gender: data.gender || "male",
        status: "active",
        role: "employee",
      };

      setEmployees((prev) => [...prev, newEmp]);
    }

    setShowModal(false);
    setEditEmployee(null);
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Quản lý Nhân viên</h1>
        <Button
          onClick={() => {
            setEditEmployee(null);
            setShowModal(true);
          }}
        >
          <Plus className="h-4 w-4 mr-2" />
          Thêm
        </Button>
      </div>

      {/* SEARCH */}
      <Input
        placeholder="Tìm kiếm..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {/* TABLE */}
      <div className="bg-card rounded-lg border overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-secondary">
              <th className="p-3">Mã</th>
              <th className="p-3">Tên</th>
              <th className="p-3">Email</th>
              <th className="p-3">Phòng ban</th>
              <th className="p-3">Chức vụ</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3 text-right">Hành động</th>
            </tr>
          </thead>

          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="text-center p-4">
                  Không có dữ liệu
                </td>
              </tr>
            ) : (
              filtered.map((emp) => (
                <tr key={emp.id} className="border-b">
                  <td className="p-3">{emp.code}</td>
                  <td className="p-3">{emp.name}</td>
                  <td className="p-3">{emp.email}</td>
                  <td className="p-3">{emp.department}</td>
                  <td className="p-3">{emp.position}</td>
                  <td className="p-3">
                    <Badge className={statusMap[emp.status].className}>
                      {statusMap[emp.status].label}
                    </Badge>
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        setEditEmployee(emp);
                        setShowModal(true);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>

                    <Button
                      size="sm"
                      onClick={() => handleDelete(emp.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editEmployee ? "Sửa" : "Thêm"} nhân viên
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-3">
            <Input name="name" placeholder="Tên" defaultValue={editEmployee?.name} required />
            <Input name="email" placeholder="Email" defaultValue={editEmployee?.email} required />
            <Input name="phone" placeholder="SĐT" defaultValue={editEmployee?.phone} required />

            <select name="department" className="w-full border p-2">
              <option value="IT">IT</option>
              <option value="HR">HR</option>
            </select>

            <select name="position" className="w-full border p-2">
              <option value="Manager">Manager</option>
              <option value="Staff">Staff</option>
            </select>

            <Input name="salary" type="number" placeholder="Lương" />
            <Input name="joinDate" type="date" />

            <div className="flex justify-end gap-2">
              <Button type="button" onClick={() => setShowModal(false)}>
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

export default Employees;