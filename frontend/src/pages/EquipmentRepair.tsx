import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import Header from '../components/Header';

export default function EquipmentRepair() {
  const [myRepairs, setMyRepairs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: string; text: string } | null>(null);
  const [formData, setFormData] = useState({
    location: '',
    description: ''
  });

  useEffect(() => {
    loadMyRepairs();
  }, []);

  const loadMyRepairs = async () => {
    try {
      const data = await api('/repairs/my');
      setMyRepairs(data);
    } catch (err) {
      console.error('加载报修记录失败', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.location || !formData.description) {
      setMessage({ type: 'error', text: '故障位置和描述不能为空' });
      return;
    }

    try {
      await api('/repairs', {
        method: 'POST',
        body: formData
      });
      setMessage({ type: 'success', text: '报修提交成功，我们会尽快处理' });
      setFormData({ location: '', description: '' });
      loadMyRepairs();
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
        <div className="page-title">器材报修</div>

        {message && (
          <div className={`alert alert-${message.type}`}>{message.text}</div>
        )}

        <div className="grid-2">
          <div>
            <div className="card">
              <div className="card-title">提交报修</div>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>故障位置</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="如：一楼跑步机区第3台、二楼力量区哑铃架"
                    value={formData.location}
                    onChange={e => setFormData({ ...formData, location: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>故障描述</label>
                  <textarea
                    className="form-input"
                    placeholder="请详细描述器材故障情况"
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    style={{ minHeight: 120 }}
                  />
                </div>
                <button type="submit" className="btn btn-primary">提交报修</button>
              </form>
            </div>
          </div>

          <div>
            <div className="card">
              <div className="card-title">我的报修记录</div>
              {myRepairs.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">🔧</div>
                  <div className="empty-text">暂无报修记录</div>
                </div>
              ) : (
                myRepairs.map(repair => (
                  <div key={repair.id} style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 600 }}>{repair.location}</span>
                      <span className={`badge ${getStatusClass(repair.status)}`}>
                        {getStatusLabel(repair.status)}
                      </span>
                    </div>
                    <div style={{ fontSize: 13, color: '#666', marginTop: 4 }}>{repair.description}</div>
                    <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                      提交时间：{repair.created_at}
                      {repair.fixed_at && ` | 修复时间：${repair.fixed_at}`}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
