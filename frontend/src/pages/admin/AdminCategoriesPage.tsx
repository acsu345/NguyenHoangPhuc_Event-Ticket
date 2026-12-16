import React, { useEffect, useState } from 'react';
import { Category } from '@/types/event.types';
import { adminService } from '@/services/adminService';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';

export const AdminCategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getCategories()
      .then(setCategories)
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const created = await adminService.createCategory({ name, description });
    setCategories((prev) => [...prev, created]);
    setName('');
    setDescription('');
  };

  if (loading) {
    return <LoadingSpinner label="Đang tải danh mục sự kiện..." />;
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-1.5">
        <h1 className="font-display text-display-lg-mobile sm:text-display-lg text-on-surface">
          Quản lý Danh mục sự kiện
        </h1>
        <p className="font-body text-body-lg text-on-surface-muted">
          Thêm mới hoặc bật/tắt hiển thị các danh mục khám phá trên trang chủ.
        </p>
      </header>

      <form
        onSubmit={handleCreate}
        className="bg-surface-card border border-outline rounded-xl p-5 shadow-sm grid grid-cols-1 sm:grid-cols-12 gap-4 items-end"
      >
        <div className="sm:col-span-4 flex flex-col gap-1">
          <label htmlFor="cat-name" className="font-label text-label-sm text-on-surface-muted">
            Tên danh mục mới
          </label>
          <input
            id="cat-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ví dụ: Giáo dục & Tuyển dụng"
            className="px-3.5 py-2 rounded-md bg-surface border border-outline font-body text-body-md"
          />
        </div>
        <div className="sm:col-span-6 flex flex-col gap-1">
          <label htmlFor="cat-desc" className="font-label text-label-sm text-on-surface-muted">
            Mô tả ngắn
          </label>
          <input
            id="cat-desc"
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ngày hội việc làm, chia sẻ học bổng..."
            className="px-3.5 py-2 rounded-md bg-surface border border-outline font-body text-body-md"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="w-full px-4 py-2 rounded-md bg-primary text-on-primary font-label text-label-md hover:bg-primary-hover"
          >
            Thêm mới
          </button>
        </div>
      </form>

      <div className="bg-surface-card border border-outline rounded-xl overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead className="bg-surface-muted border-b border-outline">
            <tr>
              <th className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">Danh mục</th>
              <th className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">Slug</th>
              <th className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">Trạng thái</th>
              <th className="px-5 py-3.5 font-label text-label-md text-on-surface-muted">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline">
            {categories.map((cat) => (
              <tr key={cat.id} className="hover:bg-surface">
                <td className="px-5 py-4">
                  <div className="flex flex-col">
                    <span className="font-title text-title-md text-on-surface">{cat.name}</span>
                    <span className="font-body text-label-sm text-on-surface-muted">
                      {cat.description}
                    </span>
                  </div>
                </td>
                <td className="px-5 py-4 font-mono text-mono-md text-on-surface-muted">{cat.slug}</td>
                <td className="px-5 py-4">
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                      cat.isActive
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-surface-muted text-on-surface-muted'
                    }`}
                  >
                    {cat.isActive ? 'Đang hoạt động' : 'Đang ẩn'}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <button
                    type="button"
                    onClick={async () => {
                      const next = await adminService.toggleCategory(cat.id);
                      setCategories(next);
                    }}
                    className="font-label text-label-md text-primary hover:underline"
                  >
                    {cat.isActive ? 'Ẩn danh mục' : 'Kích hoạt'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
