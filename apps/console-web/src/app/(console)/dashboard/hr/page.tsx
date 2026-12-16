'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import SummaryCard from '@/components/dashboard/SummaryCard';
import FilterBar from '@/components/dashboard/FilterBar';
import { AssessmentsIcon, MailIcon, UsersIcon, CheckCircleIcon, SearchIcon, InboxIcon } from '@/components/icons/Icon';
import { fetchHRDashboardCounts, fetchRecentSessions, fetchUsersList } from '@/lib/api/dashboards';
import type { Filter } from '@/lib/types/dashboard';
import type { DashboardSession } from '@/lib/types/dashboard';

const statusBadgeMap: Record<string, { color: 'amber' | 'green' | 'red' | 'blue' }> = {
  invited: { color: 'amber' },
  in_progress: { color: 'blue' },
  completed: { color: 'green' },
  expired: { color: 'red' },
};

export default function HRDashboardPage() {
  const { user } = useAuth();
  const orgId = user?.orgId || '';
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  // State for counts/summary data
  const [counts, setCounts] = useState({
    activeAssessments: 0,
    candidatesInProgress: 0,
    awaitingReview: 0,
    candidatesInvited: 0,
    candidatesCompleted: 0,
  });
  const [countsLoading, setCountsLoading] = useState(true);

  // State for recent sessions
  const [sessions, setSessions] = useState<DashboardSession[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);

  // State for filter
  const [statusFilter, setStatusFilter] = useState('');
  const [filterUserId, setFilterUserId] = useState('');
  const [userOptions, setUserOptions] = useState<{ label: string; value: string }[]>([]);

  // Abort controller for cleanup
  const [abortController, setAbortController] = useState<AbortController | null>(null);

  // Admin-only: load the user list to populate the "Filter by user" dropdown
  useEffect(() => {
    if (!isAdmin) return;
    fetchUsersList().then((users) => {
      setUserOptions(users.map((u) => ({ label: u.email, value: u.id })));
    });
  }, [isAdmin]);

  const filters: Filter[] = [
    {
      key: 'status',
      label: 'Session Status',
      type: 'select',
      placeholder: 'All Statuses',
      options: [
        { label: 'Invited', value: 'invited' },
        { label: 'In Progress', value: 'in_progress' },
        { label: 'Completed', value: 'completed' },
        { label: 'Expired', value: 'expired' },
      ],
    },
    ...(isAdmin
      ? [
          {
            key: 'filterUserId',
            label: 'Filter by User',
            type: 'select' as const,
            placeholder: 'All Users',
            options: userOptions,
          },
        ]
      : []),
  ];

  // Fetch counts on mount and when org changes
  useEffect(() => {
    if (!orgId) return;

    const controller = new AbortController();
    setAbortController(controller);

    const loadCounts = async () => {
      setCountsLoading(true);
      try {
        const data = await fetchHRDashboardCounts(orgId, controller.signal, filterUserId || undefined);
        if (!controller.signal.aborted) {
          setCounts(data);
        }
      } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError') {
          console.error('Failed to load counts:', error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setCountsLoading(false);
        }
      }
    };

    loadCounts();

    return () => {
      controller.abort();
    };
  }, [orgId, filterUserId]);

  // Fetch sessions on mount and when status filter changes
  useEffect(() => {
    if (!orgId) return;

    const controller = new AbortController();
    setAbortController(controller);

    const loadSessions = async () => {
      setSessionsLoading(true);
      try {
        const data = await fetchRecentSessions(
          orgId,
          statusFilter || undefined,
          20,
          controller.signal,
          filterUserId || undefined
        );
        if (!controller.signal.aborted) {
          setSessions(data);
        }
      } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError') {
          console.error('Failed to load sessions:', error);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSessionsLoading(false);
        }
      }
    };

    loadSessions();

    return () => {
      controller.abort();
    };
  }, [orgId, statusFilter, filterUserId]);

  const handleFilterApply = (values: Record<string, any>) => {
    setStatusFilter(values.status || '');
    setFilterUserId(values.filterUserId || '');
  };

  const handleFilterReset = () => {
    setStatusFilter('');
    setFilterUserId('');
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '—';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Title */}
      <div>
        <p className="text-xs font-semibold tracking-widest text-slate-400 uppercase mb-1">Overview</p>
        <h1 className="text-2xl font-bold text-slate-900">HR Dashboard</h1>
      </div>

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-5">
        <SummaryCard
          title="Active Assessments"
          value={counts.activeAssessments}
          icon={<AssessmentsIcon className="h-5 w-5" />}
          loading={countsLoading}
        />
        <SummaryCard
          title="Candidates Invited"
          value={counts.candidatesInvited}
          icon={<MailIcon className="h-5 w-5" />}
          loading={countsLoading}
        />
        <SummaryCard
          title="Candidates In Progress"
          value={counts.candidatesInProgress}
          icon={<UsersIcon className="h-5 w-5" />}
          loading={countsLoading}
        />
        <SummaryCard
          title="Candidates Completed"
          value={counts.candidatesCompleted}
          icon={<CheckCircleIcon className="h-5 w-5" />}
          loading={countsLoading}
        />
        <SummaryCard
          title="Awaiting Review"
          value={counts.awaitingReview}
          icon={<SearchIcon className="h-5 w-5" />}
          loading={countsLoading}
        />
      </div>

      {/* Filter Bar */}
      <FilterBar
        filters={filters}
        onApply={handleFilterApply}
        onReset={handleFilterReset}
        loading={sessionsLoading}
      />

      {/* Recent Sessions Table */}
      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white/80 backdrop-blur-sm shadow-card animate-fade-in-up">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand-400 via-brand-600 to-brand-400" aria-hidden="true" />
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Recent Sessions</h2>
          <span className="text-xs font-medium text-slate-400">
            {sessions.length} session{sessions.length === 1 ? "" : "s"}
          </span>
        </div>

        {sessionsLoading ? (
          <div className="px-6 py-12 text-center">
            <div className="inline-block">
              <div className="animate-pulse space-y-4">
                <div className="h-12 bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 rounded w-96"></div>
                <div className="h-12 bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 rounded w-96"></div>
                <div className="h-12 bg-gradient-to-r from-slate-200 via-slate-100 to-slate-200 rounded w-96"></div>
              </div>
            </div>
          </div>
        ) : sessions.length === 0 ? (
          <div className="px-6 py-12 text-center text-slate-500">
            <InboxIcon className="h-10 w-10 mx-auto mb-3 text-slate-300" />
            <p>No sessions found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-6 py-3 text-left font-semibold text-slate-600 uppercase text-xs tracking-wide w-12">
                    #
                  </th>
                  <th className="px-6 py-3 text-left font-semibold text-slate-600 uppercase text-xs tracking-wide">
                    Candidate Name
                  </th>
                  <th className="px-6 py-3 text-left font-semibold text-slate-600 uppercase text-xs tracking-wide">
                    Job Title
                  </th>
                  <th className="px-6 py-3 text-left font-semibold text-slate-600 uppercase text-xs tracking-wide">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left font-semibold text-slate-600 uppercase text-xs tracking-wide">
                    Started Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((session, index) => (
                  <tr
                    key={session.id}
                    className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <td className="px-6 py-4 text-slate-400 font-medium">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 text-slate-900 font-medium">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700 text-xs font-bold uppercase">
                          {session.candidateName?.charAt(0) || "?"}
                        </span>
                        {session.candidateName}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-700">
                      {session.jobTitle}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors duration-300 ${
                          statusBadgeMap[session.status]?.color === 'amber'
                            ? 'bg-amber-50 text-amber-700'
                            : statusBadgeMap[session.status]?.color === 'green'
                            ? 'bg-emerald-50 text-emerald-700'
                            : statusBadgeMap[session.status]?.color === 'red'
                            ? 'bg-red-50 text-red-700'
                            : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {session.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500">
                      {formatDate(session.startedAt)}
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
