'use client';

import { useState, useEffect, useMemo } from 'react';
import { vgPreApi } from '@/lib/api';
import dayjs from 'dayjs';
import { RefreshCcw, Calendar, Search } from 'lucide-react';
import { useTranslations, useLocale } from 'next-intl';
import MainLayout from '@/components/MainLayout';

export default function DashboardPage() {
  const [dataLogs, setDataLogs] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'in' | 'out'>('all');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedReason, setSelectedReason] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const t = useTranslations();
  const locale = useLocale();

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const res = await vgPreApi.getAllDataTblLogs();
      const logs = res.data.map((log: any) => ({
        ...log,
        reason: JSON.parse(log.reason),
      }));
      setDataLogs(logs);
    } catch (error) {
      console.error('Error fetching logs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const uniqueDepts = useMemo(() => {
    return Array.from(new Set(dataLogs.map((log) => log.dept_code)));
  }, [dataLogs]);

  const uniqueReasons = useMemo(() => {
    return Array.from(new Set(dataLogs.map((log) => log.reason[locale as 'vi' | 'en' | 'cn'] || log.reason.vi)));
  }, [dataLogs, locale]);

  const filteredLogs = useMemo(() => {
    let filtered = [...dataLogs];

    if (selectedStatus === 'in') {
      filtered = filtered.filter((log) => log.status === 'in');
    } else if (selectedStatus === 'out') {
      filtered = filtered.filter((log) => log.status === 'out');
    }

    if (selectedDept) {
      filtered = filtered.filter((log) => log.dept_code === selectedDept);
    }

    if (selectedReason) {
      filtered = filtered.filter((log) => (log.reason[locale as 'vi' | 'en' | 'cn'] || log.reason.vi) === selectedReason);
    }

    if (selectedDate) {
      filtered = filtered.filter((log) => {
        return dayjs(log.created_at).format('YYYY-MM-DD') === selectedDate;
      });
    }

    if (search) {
      const s = search.toLowerCase();
      filtered = filtered.filter(
        (log) =>
          log.name.toLowerCase().includes(s) ||
          log.empno.toLowerCase().includes(s) ||
          log.dept_code.toLowerCase().includes(s)
      );
    }

    return filtered;
  }, [dataLogs, selectedStatus, selectedDept, selectedReason, selectedDate, search, locale]);

  return (
    <MainLayout>
      <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Date Filter */}
          <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="relative w-full sm:w-64">
              <Calendar className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              <input
                type="date"
                className="pl-10 w-full border border-gray-300 rounded-md py-2 px-3 focus:ring-2 focus:ring-indigo-500 outline-none"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>
            {selectedDate && (
              <button
                onClick={() => setSelectedDate('')}
                className="text-sm text-red-600 hover:underline"
              >
                Clear Date
              </button>
            )}
          </div>

          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="bg-indigo-700 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
              <h1 className="text-xl font-bold text-white uppercase tracking-wider">
                {t('pcc_list')}
              </h1>
              
              <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-3">
                <div className="relative">
                  <Search className="absolute left-3 top-2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder={t('search') + "..."}
                    className="pl-9 pr-4 py-1.5 rounded bg-white text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 w-full sm:w-64"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <button 
                  onClick={fetchLogs}
                  className="flex items-center space-x-2 text-white border border-white px-3 py-1.5 rounded hover:bg-white hover:text-indigo-700 transition duration-200 text-sm whitespace-nowrap"
                >
                  <RefreshCcw className="h-4 w-4" />
                  <span>{t('refresh')}</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-center text-xs font-bold text-gray-700 uppercase">{t('id')}</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-700 uppercase">{t('name')}</th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-700 uppercase">
                      <select 
                        className="bg-transparent border-none focus:ring-0 cursor-pointer"
                        value={selectedDept}
                        onChange={(e) => setSelectedDept(e.target.value)}
                      >
                        <option value="">{t('dept')} ({t('search')})</option>
                        {uniqueDepts.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                      </select>
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-700 uppercase">
                      <select 
                        className="bg-transparent border-none focus:ring-0 cursor-pointer"
                        value={selectedReason}
                        onChange={(e) => setSelectedReason(e.target.value)}
                      >
                        <option value="">{t('reason')} ({t('search')})</option>
                        {uniqueReasons.map(reason => <option key={reason} value={reason}>{reason}</option>)}
                      </select>
                    </th>
                    <th className="px-4 py-3 text-center text-xs font-bold text-gray-700 uppercase">
                      <div className="flex items-center justify-center space-x-1">
                        <span>{t('status')}</span>
                        <div className="flex bg-gray-200 rounded p-0.5">
                          <button 
                            onClick={() => setSelectedStatus(selectedStatus === 'in' ? 'all' : 'in')}
                            className={`px-2 py-0.5 text-[10px] rounded ${selectedStatus === 'in' ? 'bg-blue-600 text-white' : 'text-gray-600'}`}
                          >
                            {t('in')}
                          </button>
                          <button 
                            onClick={() => setSelectedStatus(selectedStatus === 'out' ? 'all' : 'out')}
                            className={`px-2 py-0.5 text-[10px] rounded ${selectedStatus === 'out' ? 'bg-red-600 text-white' : 'text-gray-600'}`}
                          >
                            {t('out')}
                          </button>
                        </div>
                      </div>
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold text-gray-700 uppercase">{t('created_at')}</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {isLoading ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-gray-500">Đang tải dữ liệu...</td>
                    </tr>
                  ) : filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-gray-500">Không tìm thấy dữ liệu phù hợp.</td>
                    </tr>
                  ) : (
                    filteredLogs.map((log, index) => (
                      <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-center text-sm text-gray-600">{index + 1}</td>
                        <td className="px-4 py-3 text-sm">
                          <div className="font-medium text-gray-900">{log.name}</div>
                          <div className="text-gray-500 text-xs">{log.empno}</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          <div>{log.dept_code}</div>
                          <div className="text-xs text-gray-400">{log.dept_name}</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-600">
                          <div>{log.reason[locale as 'vi' | 'en' | 'cn'] || log.reason.vi}</div>
                          {locale !== 'cn' && <div className="text-xs text-gray-400">{log.reason.cn}</div>}
                          {locale === 'cn' && <div className="text-xs text-gray-400">{log.reason.vi}</div>}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${
                            log.status === 'in' ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {log.status === 'in' ? t('in') : t('out')}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500">
                          {dayjs(log.created_at).format('DD/MM/YYYY HH:mm')}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
