import React, { useState, useEffect } from "react";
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
type Department = {
  id: number;
  name: string;
  code: string;
  manager: string;
  email: string;
  employeeCount: number;
  location: string;
  status: "active" | "inactive";
};

// ===== STATUS =====
const statusMap: Record<
  Department["status"],
  { label: string; className: string }
> = {
  active: { label: "Hoạt động", className: "bg-green-500/10 text-green-500" },
  inactive: { label: "Ngừng hoạt động", className: "bg-red-500/10 text-red-500" },
};

const Departments: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editDept, setEditDept] = useState<Department | null>(null);
  const [loading, setLoading] = useState(true);

  // ===== FETCH DATA =====
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await api.get('/employees');
        if (response.data?.data) {
          // Group employees by department
          const grouped: Record<string, any[]> = {};
          response.data.data.forEach((emp: any) => {
            const dept = emp.department || 'Unknown';
            if (!grouped[dept]) grouped[dept] = [];
            grouped[dept].push(emp);
          });

          // Create department list
          const deptList: Department[] = Object.entries(grouped).map(([name, emps], idx) => ({
            id: idx + 1,
            name,
            code: `DP${(idx + 1).toString().padStart(3, '0')}`,
            manager: emps[0]?.name || 'Unknown',
            email: emps[0]?.email || 'unknown@company.com',
            employeeCount: emps.length,
            location: 'Văn phòng chính',
            status: 'active'
          }));

          setDepartments(deptList);
        }
      } catch (error) {
        console.error('Failed to fetch departments:', error);
        // Mock data
        setDepartments([
          { id: 1, name: 'IT', code: 'DP001', manager: 'Nguyễn Văn A', email: 'nguyenvana@company.com', employeeCount: 2, location: 'Tầng 3', status: 'active' },
          { id: 2, name: 'Design', code: 'DP002', manager: 'Lê Văn C', email: 'levanc@company.com', employeeCount: 1, location: 'Tầng 4', status: 'active' },
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchDepartments();
  }, []);

  // ===== FILTER =====
  const filtered = departments.filter((d) =>
    (d.name || "").toLowerCase().includes(search.toLowerCase()) ||
    (d.code || "").toLowerCase().includes(search.toLowerCase()) ||
    (d.manager || "").toLowerCase().includes(search.toLowerCase())
  );

  // ===== DELETE =====
  const handleDelete = (id: number) => {
    if (confirm("Bạn có chắc chắn muốn xóa phòng ban này?")) {
      setDepartments((prev) => prev.filter((d) => d.id !== id));
    }
  };

  // ===== SAVE =====
  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data = Object.fromEntries(fd) as Record<string, string>;

    if (editDept) {
      setDepartments((prev) =>
        prev.map((dept) =>
          dept.id === editDept.id
            ? {
                ...dept,
                name: data.name,
                manager: data.manager,
                email: data.email,
                location: data.location,
              }
            : dept
        )
      );
    } else {
      const newDept: Department = {
        id: Date.now(),
        code: `DP${(departments.length + 1).toString().padStart(3, '0')}`,
        name: data.name,
        manager: data.manager,
        email: data.email,
        employeeCount: 0,
        location: data.location,
        status: "active",
      };

      setDepartments((prev) => [...prev, newDept]);
    }

    setShowModal(false);
    setEditDept(null);
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Quản lý Phòng ban</h1>
        <Button
          onClick={() => {
            setEditDept(null);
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
              <th className="p-3">Tên phòng ban</th>
              <th className="p-3">Quản lý</th>
              <th className="p-3">Email</th>
              <th className="p-3">Số nhân viên</th>
              <th className="p-3">Địa điểm</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3 text-right">Hành động</th>
            </tr>
          </thead>

          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center p-4">
                  Không có dữ liệu
                </td>
              </tr>
            ) : (
              filtered.map((dept) => (
                <tr key={dept.id} className="border-b">
                  <td className="p-3">{dept.code}</td>
                  <td className="p-3">{dept.name}</td>
                  <td className="p-3">{dept.manager}</td>
                  <td className="p-3">{dept.email}</td>
                  <td className="p-3 text-center">{dept.employeeCount}</td>
                  <td className="p-3">{dept.location}</td>
                  <td className="p-3">
                    <Badge className={statusMap[dept.status].className}>
                      {statusMap[dept.status].label}
                    </Badge>
                  </td>
                  <td className="p-3 text-right space-x-2">
                    <Button
                      size="sm"
                      onClick={() => {
                        setEditDept(dept);
                        setShowModal(true);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>

                    <Button
                      size="sm"
                      onClick={() => handleDelete(dept.id)}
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
              {editDept ? "Sửa" : "Thêm"} phòng ban
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-3">
            <Input name="name" placeholder="Tên phòng ban" defaultValue={editDept?.name} required />
            <Input name="manager" placeholder="Quản lý" defaultValue={editDept?.manager} required />
            <Input name="email" type="email" placeholder="Email" defaultValue={editDept?.email} required />
            <Input name="location" placeholder="Địa điểm" defaultValue={editDept?.location} required />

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

export default Departments;