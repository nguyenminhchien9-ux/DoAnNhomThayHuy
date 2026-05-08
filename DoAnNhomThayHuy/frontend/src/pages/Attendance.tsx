import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Calendar, Clock } from 'lucide-react';

const Attendance: React.FC = () => {
  const { user } = useAuth();
  const isEmployee = user?.role === 'employee';

  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [filterDept, setFilterDept] = useState('all');

  // ❌ Không còn data
  const attendanceRecords: any[] = [];
  const filteredAttendance = attendanceRecords;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Chấm công & Nghỉ phép</h1>

      <Tabs defaultValue="attendance">
        <TabsList>
          <TabsTrigger value="attendance">
            <Clock className="h-4 w-4 mr-2" />Chấm công
          </TabsTrigger>
          <TabsTrigger value="leave">
            <Calendar className="h-4 w-4 mr-2" />Nghỉ phép
          </TabsTrigger>
        </TabsList>

        {/* ATTENDANCE */}
        <TabsContent value="attendance" className="mt-4 space-y-4">
          {!isEmployee && (
            <div className="flex gap-3">
              <Select value={filterDept} onValueChange={setFilterDept}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Phòng ban" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Tất cả phòng ban</SelectItem>
                  <SelectItem value="IT">IT</SelectItem>
                  <SelectItem value="HR">HR</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="bg-card rounded-lg border overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-secondary">
                  {!isEmployee && <th className="p-3">Nhân viên</th>}
                  <th className="p-3">Ngày</th>
                  <th className="p-3">Giờ vào</th>
                  <th className="p-3">Giờ ra</th>
                  <th className="p-3">Trạng thái</th>
                  <th className="p-3 text-right">Giờ làm</th>
                </tr>
              </thead>

              <tbody>
                {filteredAttendance.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center p-4">
                      Không có dữ liệu
                    </td>
                  </tr>
                ) : (
                  filteredAttendance.map((r, i) => (
                    <tr key={i}>
                      <td>{r.employeeName}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* LEAVE */}
        <TabsContent value="leave" className="mt-4 space-y-4">
          {isEmployee && (
            <div className="flex justify-end">
              <Button size="sm" onClick={() => setShowLeaveModal(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Gửi yêu cầu nghỉ phép
              </Button>
            </div>
          )}

          <div className="bg-card rounded-lg border overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-secondary">
                  <th className="p-3">Nhân viên</th>
                  <th className="p-3">Loại</th>
                  <th className="p-3">Từ ngày</th>
                  <th className="p-3">Đến ngày</th>
                  <th className="p-3">Trạng thái</th>
                </tr>
              </thead>

              <tbody>
                {leaveRequests.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center p-4">
                      Không có dữ liệu
                    </td>
                  </tr>
                ) : (
                  leaveRequests.map((lr, i) => (
                    <tr key={i}>
                      <td>{lr.employeeName}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>

      {/* MODAL */}
      <Dialog open={showLeaveModal} onOpenChange={setShowLeaveModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Gửi yêu cầu nghỉ phép</DialogTitle>
          </DialogHeader>

          <form
            className="space-y-4"
            onSubmit={e => {
              e.preventDefault();
              setShowLeaveModal(false);
            }}
          >
            <div>
              <Label>Loại nghỉ</Label>
              <select className="w-full h-10 border px-3">
                <option>Nghỉ phép</option>
                <option>Nghỉ ốm</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input type="date" />
              <Input type="date" />
            </div>

            <Input placeholder="Lý do..." />

            <div className="flex justify-end gap-2">
              <Button type="button" onClick={() => setShowLeaveModal(false)}>
                Hủy
              </Button>
              <Button type="submit">Gửi</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Attendance;