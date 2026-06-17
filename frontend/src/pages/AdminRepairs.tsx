import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import Header from '../components/Header';

export default function AdminRepairs() {
  const [repairs, setRepairs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null);

  useEffect(() => {
    loadRepairs();
  }, []);

  const loadRepairs = async () => {
    try {
      const data = await api('/admin/repairs');
      setRepairs(data);
    } catch (err) {
      console.error('加载报修记录失败', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkFixed = async (id: number) => {
    if (!confirm('确定标记该报修为已修复吗？')) return;
    try {
      await api(`/admin/repairs/${id}/fixed`, { method: 'PUT' });
      setMessage({ type: 'success', text: '已标记为已修复' });
      loadRepairs();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return '待处理';
      case 'fixed': return '已修复';
      default: return status;
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'pending': return 'badge-full';
      case 'fixed': return 'badge-open';
      default: return '';
    }
  };

  const pendingCount = repairs.filter(r => r.status === 'pending').length;

  if (loading) {
    return (
      <div className="app-container">
        <Header />
        <div className="main-content"><div className="loading">加载中</div></div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Header />
      <div className="main-content">
        <div className="page-title">
          报修管理
          {pendingCount > 0 && (
            <span style={{
              marginLeft: 12,
              background: '#ff4d4f',
              color: 'white',
              padding: '2px 10px',
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 600
            }}>
              {pendingCount} 条待处理
            </span>
          )}
        </div>

        {message && (
          <div className={`alert alert-${message.type}`}>{message.text}</div>
        )}

        {repairs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🔧</div>
            <div className="empty-text">暂无报修记录</div>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>状态</th>
                  <th>故障位置</th>
                  <th>故障描述</th>
                  <th>报修人</th>
                  <th>联系电话</th>
                  <th>提交时间</th>
                  <th>修复时间</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {repairs.map(repair => (
                  <tr key={repair.id}>
                    <td>
                      <span className={`badge ${getStatusClass(repair.status)}`}>
                        {getStatusLabel(repair.status)}
                      </span>
                    </td>
                    <td style={{ fontWeight: 500 }}>{repair.location}</td>
                    <td style={{ maxWidth: 250 }}>{repair.description}</td>
                    <td>{repair.user_name}</td>
                    <td>{repair.user_phone}</td>
                    <td>{repair.created_at}</td>
                    <td>{repair.fixed_at || '-'}</td>
                    <td>
                      {repair.status === 'pending' && (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => handleMarkFixed(repair.id)}
                        >
                          标记已修
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
