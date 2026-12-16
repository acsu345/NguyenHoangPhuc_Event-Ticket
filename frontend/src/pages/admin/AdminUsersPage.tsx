import React, { useEffect, useState } from 'react';
import { User, UserStatus } from '@/types/auth.types';
import { adminService } from '@/services/adminService';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export const AdminUsersPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getUsers()
      .then(setUsers)
      .finally(() => setLoading(false));
  }, []);

  const handleToggleStatus = async (userId: number, currentStatus: UserStatus) => {
    const nextStatus: UserStatus = currentStatus === 'ACTIVE' ? 'LOCKED' : 'ACTIVE';
    const updated = await adminService.updateUserStatus(userId, nextStatus);
    setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
  };

  if (loading) {
    return <LoadingSpinner label="Đang tải danh sách người dùng..." />;
  }

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1.5">
        <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface">
          Quản lý Tài khoản người dùng
        </h1>
        <p className="font-body text-body-lg text-on-surface-muted">
          Theo dõi vai trò và khóa/mở khóa quyền truy cập hệ thống.
        </p>
      </header>

      <div className="bg-surface-card border border-outline rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-surface-muted border-b border-outline">
              <tr>
                <th className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">Người dùng</th>
                <th className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">Vai trò</th>
                <th className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">Trạng thái</th>
                <th className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-surface">
                  <td className="px-5 py-4">
                    <div className="flex flex-col">
                      <span className="font-title text-title-md text-on-surface">{u.fullName}</span>
                      <span className="font-body text-label-sm text-on-surface-muted">{u.email}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                        u.status === 'ACTIVE'
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-error-container text-on-error-container'
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    {u.role !== 'ADMIN' && (
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(u.id, u.status)}
                        className={`px-3 py-1 rounded-md font-label text-label-sm ${
                          u.status === 'ACTIVE'
                            ? 'bg-error-container text-on-error-container'
                            : 'bg-success-container text-on-success-container'
                        }`}
                      >
                        {u.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
