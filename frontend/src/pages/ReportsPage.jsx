import React, { useEffect, useState, useCallback } from 'react';
import { BarChart3, Calendar, Download, Users, CheckCircle, XCircle, Clock } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import reportService from '../services/reportService';
import useUiStore from '../store/uiStore';

const todayStr = () => new Date().toISOString().split('T')[0];

const statusBadge = (status) => {
  switch (status) {
    case 'present':
      return <Badge variant="success">Present</Badge>;
    case 'late':
      return <Badge variant="warning">Late</Badge>;
    case 'absent':
      return <Badge variant="danger">Absent</Badge>;
    default:
      return <Badge variant="secondary">{status || '—'}</Badge>;
  }
};

const ReportsPage = () => {
  const { addToast } = useUiStore();

  const [date, setDate] = useState(todayStr());
  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const fetchReport = useCallback(async (selectedDate) => {
    setIsLoading(true);
    try {
      const res = await reportService.getDailyReport(selectedDate);
      setReport(res.data);
    } catch (e) {
      addToast(e.message, 'error');
      setReport(null);
    } finally {
      setIsLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchReport(date);
  }, [date, fetchReport]);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const blob = await reportService.exportCSV(date);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `attendance-report-${date}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      addToast('CSV exported successfully', 'success');
    } catch (e) {
      addToast(e.message || 'Export failed', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const summary = report?.summary || {};
  const records = report?.records || [];

  const chartData = [
    { name: 'Present', value: summary.present || 0, color: '#10b981' },
    { name: 'Late', value: summary.late || 0, color: '#f59e0b' },
    { name: 'Absent', value: summary.absent || 0, color: '#ef4444' },
  ];

  const stats = [
    { label: 'Total', value: summary.total ?? records.length, icon: Users, color: 'text-indigo-500 bg-indigo-500/10' },
    { label: 'Present', value: summary.present || 0, icon: CheckCircle, color: 'text-emerald-500 bg-emerald-500/10' },
    { label: 'Late', value: summary.late || 0, icon: Clock, color: 'text-amber-500 bg-amber-500/10' },
    { label: 'Absent', value: summary.absent || 0, icon: XCircle, color: 'text-red-500 bg-red-500/10' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500">
            <BarChart3 size={20} />
          </span>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)]">Reports</h1>
            <p className="text-sm text-[var(--text-secondary)]">Daily attendance breakdown &amp; exports</p>
          </div>
        </div>
        <div className="flex items-end gap-3">
          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            icon={<Calendar size={16} />}
            className="w-44"
          />
          <Button variant="outline" icon={<Download size={16} />} onClick={handleExport} isLoading={isExporting}>
            Export CSV
          </Button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} hoverable className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">{s.label}</p>
                  <p className="text-2xl font-bold text-[var(--text-primary)] mt-1">{s.value}</p>
                </div>
                <span className={`flex items-center justify-center w-11 h-11 rounded-xl ${s.color}`}>
                  <Icon size={20} />
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <Card title="Distribution" subtitle={`Attendance status for ${date}`} className="lg:col-span-1">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--text-secondary)' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--bg-sidebar)',
                    border: '1px solid var(--border)',
                    borderRadius: '0.75rem',
                    fontSize: '12px',
                  }}
                  cursor={{ fill: 'var(--accent-glow)' }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Records table */}
        <Card title="Attendance Records" subtitle={`${records.length} record(s)`} className="lg:col-span-2">
          <Table
            headers={['Student', 'ID', 'Session', 'Status', 'Time']}
            isLoading={isLoading}
            isEmpty={!isLoading && records.length === 0}
            emptyMessage="No attendance records for this date."
          >
            {records.map((r) => (
              <tr key={r._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                <td className="px-6 py-4 text-sm font-medium text-[var(--text-primary)]">
                  {r.student?.name || r.studentName || '—'}
                </td>
                <td className="px-6 py-4 text-sm text-[var(--text-secondary)]">
                  {r.student?.studentId || r.studentId || '—'}
                </td>
                <td className="px-6 py-4 text-sm text-[var(--text-secondary)]">
                  {r.session?.title || r.sessionTitle || '—'}
                </td>
                <td className="px-6 py-4">{statusBadge(r.status)}</td>
                <td className="px-6 py-4 text-sm text-[var(--text-secondary)]">
                  {r.markedAt || r.createdAt
                    ? new Date(r.markedAt || r.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : '—'}
                </td>
              </tr>
            ))}
          </Table>
        </Card>
      </div>
    </div>
  );
};

export default ReportsPage;
