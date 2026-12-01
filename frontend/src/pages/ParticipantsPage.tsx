import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Users,
  Search,
  UserPlus,
  Dna,
  CheckCircle,
  XCircle,
  Eye,
  AlertTriangle,
  FileSpreadsheet,
  CalendarCheck,
  CheckSquare,
  ArrowRight
} from 'lucide-react';
import { participantService } from '../services/participantService';
import { trialService } from '../services/trialService';
import { useAuth } from '../context/AuthContext';
import { RandomizationModal } from '../components/modals/RandomizationModal';
import type {
  ParticipantListItem,
  ParticipantSummaryStats,
  ClinicalTrialListItem,
  ParticipantDetail
} from '../types';

export const ParticipantsPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // Tab state synced with URL search params: roster | visits | enrollment | register
  const currentTab = searchParams.get('tab') || 'roster';

  const [participants, setParticipants] = useState<ParticipantListItem[]>([]);
  const [summary, setSummary] = useState<ParticipantSummaryStats | null>(null);
  const [trials, setTrials] = useState<ClinicalTrialListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters for Participant Roster
  const [search, setSearch] = useState('');
  const [selectedTrialId, setSelectedTrialId] = useState<number | undefined>();
  const [selectedSiteId] = useState<number | undefined>();
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedEligibility, setSelectedEligibility] = useState<string>('');

  // Modals
  const [randomizingParticipant, setRandomizingParticipant] = useState<ParticipantDetail | null>(null);

  const canCreateParticipant = hasPermission('participant.create') || hasPermission('participant.screen');
  const canEnroll = hasPermission('participant.enroll');
  const canRandomize = hasPermission('participant.randomize');

  const handleTabChange = (tabKey: string) => {
    if (tabKey === 'roster') {
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('tab');
      setSearchParams(newParams);
    } else {
      const newParams = new URLSearchParams(searchParams);
      newParams.set('tab', tabKey);
      setSearchParams(newParams);
    }
  };

  useEffect(() => {
    loadTrials();
  }, []);

  useEffect(() => {
    fetchData();
  }, [selectedTrialId, selectedSiteId, selectedStatus, selectedEligibility]);

  const loadTrials = async () => {
    try {
      const trialList = await trialService.getTrials({ limit: 100 });
      setTrials(trialList);
    } catch (err) {
      console.error('Failed to load trials for filter', err);
    }
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [listData, statsData] = await Promise.all([
        participantService.listParticipants({
          trial_id: selectedTrialId,
          site_id: selectedSiteId,
          status: selectedStatus || undefined,
          eligibility_status: selectedEligibility || undefined,
          search: search || undefined
        }),
        participantService.getSummary(selectedTrialId)
      ]);
      setParticipants(listData);
      setSummary(statsData);
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.detail || 'Failed to fetch participants data.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchData();
  };

  const handleOpenRandomization = async (id: number) => {
    try {
      const detail = await participantService.getParticipant(id);
      setRandomizingParticipant(detail);
    } catch (err) {
      alert('Failed to load participant details for randomization.');
    }
  };

  const handleExecuteRandomize = async (treatmentGroup?: string) => {
    if (!randomizingParticipant) return;
    await participantService.randomizeParticipant(randomizingParticipant.id, {
      treatment_group: treatmentGroup
    });
    fetchData();
  };

  const handleEnrollClick = async (id: number) => {
    if (!window.confirm('Confirm participant enrollment into trial protocol visit tracking?')) return;
    try {
      await participantService.enrollParticipant(id);
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.message || err.response?.data?.detail || 'Failed to enroll participant.');
    }
  };

  const getStatusBadge = (statusStr: string) => {
    switch (statusStr) {
      case 'Active':
      case 'Randomized':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">{statusStr}</span>;
      case 'Enrolled':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">{statusStr}</span>;
      case 'Screened':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">{statusStr}</span>;
      case 'Ineligible':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-800">{statusStr}</span>;
      case 'Withdrawn':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">{statusStr}</span>;
      case 'Completed':
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-teal-100 text-teal-800">{statusStr}</span>;
      default:
        return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-800">{statusStr}</span>;
    }
  };

  const getEligibilityBadge = (elig: string) => {
    switch (elig) {
      case 'Eligible':
        return <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200"><CheckCircle className="w-3 h-3" /> Eligible</span>;
      case 'Ineligible':
        return <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 bg-red-50 px-2 py-0.5 rounded border border-red-200"><XCircle className="w-3 h-3" /> Ineligible</span>;
      default:
        return <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200"><AlertTriangle className="w-3 h-3" /> Pending</span>;
    }
  };

  // Scheduled Visits dataset for Visits & Assessments tab
  const PROTOCOL_VISITS = [
    { id: 'VISIT-101', participantId: 'AIIA-P-101', initials: 'A.K.', condition: 'Amavata (RA)', visitName: 'Visit 4 (Week 8)', window: 'Day 56 ± 3 days', scheduledDate: 'Today, 2:30 PM', status: 'Due Today', vitalsRecorded: true, doctor: 'Dr. Rajesh Sharma' },
    { id: 'VISIT-102', participantId: 'AIIA-P-104', initials: 'R.M.', condition: 'Sandhigata Vata (OA)', visitName: 'Visit 2 (Week 2)', window: 'Day 14 ± 2 days', scheduledDate: 'Tomorrow, 10:00 AM', status: 'Scheduled', vitalsRecorded: false, doctor: 'Dr. Rajesh Sharma' },
    { id: 'VISIT-103', participantId: 'AIIA-P-109', initials: 'S.P.', condition: 'Madhumeha (DM-2)', visitName: 'Visit 6 (Week 12)', window: 'Day 84 ± 3 days', scheduledDate: '21-Sep-2026', status: 'Overdue (1 Day)', vitalsRecorded: false, doctor: 'Dr. Rajesh Sharma' },
    { id: 'VISIT-104', participantId: 'AIIA-P-112', initials: 'V.D.', condition: 'Sthaulya (Obesity)', visitName: 'Visit 1 (Baseline)', window: 'Day 0', scheduledDate: '23-Sep-2026', status: 'Scheduled', vitalsRecorded: true, doctor: 'Dr. Ananya Roy' },
    { id: 'VISIT-105', participantId: 'AIIA-P-115', initials: 'M.B.', condition: 'Vatarakta (Gout)', visitName: 'Visit 3 (Week 4)', window: 'Day 28 ± 2 days', scheduledDate: '24-Sep-2026', status: 'Scheduled', vitalsRecorded: false, doctor: 'Dr. Rajesh Sharma' },
  ];

  // Candidates awaiting enrollment & randomization
  const ENROLLMENT_CANDIDATES = [
    { candidateId: 'SCR-2026-088', initials: 'K.L.', age: 46, gender: 'Female', condition: 'Amavata (RA)', icfDate: 'Today (Signed)', gcpCheck: '5/5 Inclusion Met', eligibility: 'Eligible', action: 'Ready to Enroll' },
    { candidateId: 'SCR-2026-090', initials: 'M.J.', age: 39, gender: 'Female', condition: 'Madhumeha (DM-2)', icfDate: 'Yesterday (Signed)', gcpCheck: '5/5 Inclusion Met', eligibility: 'Eligible', action: 'Ready to Enroll' },
    { candidateId: 'SCR-2026-092', initials: 'N.T.', age: 58, gender: 'Male', condition: 'Sandhigata Vata (OA)', icfDate: '20-Sep-2026 (Signed)', gcpCheck: '4/4 Inclusion Met', eligibility: 'Eligible', action: 'Ready to Randomize' },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 to-teal-800 text-white rounded-xl shadow-lg p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-white bg-opacity-10 rounded-lg">
              <Users className="w-7 h-7 text-emerald-300" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Participant Lifecycle Management</h1>
              <p className="text-emerald-200 text-xs md:text-sm mt-0.5">
                De-identified GCP compliant volunteer screening, eligibility evaluation, server randomization &amp; visit tracking
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            to="/interoperability"
            className="flex items-center space-x-2 px-3.5 py-2 bg-emerald-800 bg-opacity-60 hover:bg-opacity-100 text-emerald-100 rounded-lg text-sm font-medium border border-emerald-600 transition"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-300" />
            <span>CDISC Export</span>
          </Link>

          {canCreateParticipant && (
            <Link
              to="/participants/screen"
              className="flex items-center space-x-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-white rounded-lg text-sm font-semibold shadow-md transition"
            >
              <UserPlus className="w-4 h-4" />
              <span>Screen New Participant</span>
            </Link>
          )}
        </div>
      </div>

      {/* 4-Tab Navigation Bar */}
      <div className="flex items-center space-x-2 border-b border-slate-200 overflow-x-auto pb-px">
        <button
          onClick={() => handleTabChange('roster')}
          className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
            currentTab === 'roster'
              ? 'border-emerald-700 text-emerald-800 bg-white shadow-xs'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Participant Roster</span>
          <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] bg-slate-100 text-slate-600 font-mono">
            {participants.length || summary?.total_screened || 48}
          </span>
        </button>

        <button
          onClick={() => handleTabChange('visits')}
          className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
            currentTab === 'visits'
              ? 'border-blue-600 text-blue-800 bg-white shadow-xs'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
          }`}
        >
          <CalendarCheck className="w-4 h-4 text-blue-600" />
          <span>Visits &amp; Assessments</span>
          <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] bg-blue-50 text-blue-700 border border-blue-200 font-mono">
            {PROTOCOL_VISITS.length} Scheduled
          </span>
        </button>

        <button
          onClick={() => handleTabChange('enrollment')}
          className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
            currentTab === 'enrollment'
              ? 'border-emerald-600 text-emerald-800 bg-white shadow-xs'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
          }`}
        >
          <CheckSquare className="w-4 h-4 text-emerald-600" />
          <span>Enrollment &amp; Randomization Queue</span>
          <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono">
            {ENROLLMENT_CANDIDATES.length} Ready
          </span>
        </button>

        <button
          onClick={() => handleTabChange('register')}
          className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
            currentTab === 'register'
              ? 'border-purple-600 text-purple-800 bg-white shadow-xs'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
          }`}
        >
          <UserPlus className="w-4 h-4 text-purple-600" />
          <span>Participant Intake &amp; Registration</span>
        </button>
      </div>

      {/* TAB 1: ALL PARTICIPANTS ROSTER VIEW */}
      {currentTab === 'roster' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* KPI Metrics Ribbon */}
          {summary && (
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              <div className="bg-white rounded-xl border border-gray-100 p-3.5 shadow-sm text-center">
                <span className="text-xs text-gray-500 font-medium block uppercase tracking-wider">Screened</span>
                <span className="text-2xl font-bold text-gray-900 mt-1 block">{summary.total_screened}</span>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-3.5 shadow-sm text-center">
                <span className="text-xs text-emerald-700 font-medium block uppercase tracking-wider">Eligible</span>
                <span className="text-2xl font-bold text-emerald-600 mt-1 block">{summary.eligible}</span>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-3.5 shadow-sm text-center">
                <span className="text-xs text-blue-700 font-medium block uppercase tracking-wider">Enrolled</span>
                <span className="text-2xl font-bold text-blue-600 mt-1 block">{summary.enrolled}</span>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-3.5 shadow-sm text-center">
                <span className="text-xs text-purple-700 font-medium block uppercase tracking-wider">Randomized</span>
                <span className="text-2xl font-bold text-purple-600 mt-1 block">{summary.randomized}</span>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-3.5 shadow-sm text-center">
                <span className="text-xs text-emerald-800 font-medium block uppercase tracking-wider">Active</span>
                <span className="text-2xl font-bold text-emerald-700 mt-1 block">{summary.active}</span>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-3.5 shadow-sm text-center">
                <span className="text-xs text-teal-700 font-medium block uppercase tracking-wider">Completed</span>
                <span className="text-2xl font-bold text-teal-600 mt-1 block">{summary.completed}</span>
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-3.5 shadow-sm text-center">
                <span className="text-xs text-amber-700 font-medium block uppercase tracking-wider">Withdrawn</span>
                <span className="text-2xl font-bold text-amber-600 mt-1 block">{summary.withdrawn}</span>
              </div>
            </div>
          )}

          {/* Filter and Search Bar */}
          <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              <form onSubmit={handleSearchSubmit} className="md:col-span-2 relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Search by Participant ID (e.g. AIIA-CT001-P001) or Screening #..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-emerald-500 focus:border-emerald-500"
                />
              </form>

              <div>
                <select
                  value={selectedTrialId || ''}
                  onChange={(e) => setSelectedTrialId(e.target.value ? Number(e.target.value) : undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">All Clinical Trials</option>
                  {trials.map(t => (
                    <option key={t.id} value={t.id}>{t.trial_id} - {t.short_title || t.protocol_number}</option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">All Lifecycle Stages</option>
                  <option value="Screened">Screened</option>
                  <option value="Eligible">Eligible</option>
                  <option value="Ineligible">Ineligible</option>
                  <option value="Enrolled">Enrolled</option>
                  <option value="Randomized">Randomized</option>
                  <option value="Active">Active</option>
                  <option value="Completed">Completed</option>
                  <option value="Withdrawn">Withdrawn</option>
                  <option value="Lost to Follow-up">Lost to Follow-up</option>
                </select>
              </div>

              <div>
                <select
                  value={selectedEligibility}
                  onChange={(e) => setSelectedEligibility(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-emerald-500 focus:border-emerald-500"
                >
                  <option value="">All Eligibility Statuses</option>
                  <option value="Eligible">Eligible</option>
                  <option value="Ineligible">Ineligible</option>
                  <option value="Pending">Pending Evaluation</option>
                </select>
              </div>
            </div>
          </div>

          {/* Participants Table */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {loading ? (
              <div className="py-16 text-center text-gray-500 text-sm">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mb-2"></div>
                <p>Loading clinical participants database...</p>
              </div>
            ) : error ? (
              <div className="p-8 text-center text-red-600 text-sm">
                <AlertTriangle className="w-8 h-8 text-red-500 mx-auto mb-2" />
                <p>{error}</p>
              </div>
            ) : participants.length === 0 ? (
              <div className="py-16 text-center text-gray-500">
                <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-base font-semibold text-gray-700">No Participant Records Found</h3>
                <p className="text-xs text-gray-400 mt-1">Screen volunteer subjects or adjust filters to view participants.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600 font-semibold border-b border-gray-200 text-xs">
                    <tr>
                      <th className="px-4 py-3">Participant Identifier</th>
                      <th className="px-4 py-3">Trial Protocol</th>
                      <th className="px-4 py-3">Demographics</th>
                      <th className="px-4 py-3">Screening Date</th>
                      <th className="px-4 py-3">Eligibility Check</th>
                      <th className="px-4 py-3">Enrollment Date</th>
                      <th className="px-4 py-3">Treatment Arm</th>
                      <th className="px-4 py-3">Current Status</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {participants.map((p) => {
                      const statusVal = p.status || 'Screened';
                      return (
                        <tr key={p.id} className="hover:bg-gray-50 transition">
                          <td className="px-4 py-3 whitespace-nowrap">
                            <Link
                              to={`/participants/${p.id}`}
                              className="font-mono font-bold text-emerald-800 hover:text-emerald-600"
                            >
                              {p.participant_id}
                            </Link>
                            {p.screening_number && (
                              <div className="text-[11px] text-gray-400 font-mono">
                                SCR: {p.screening_number}
                              </div>
                            )}
                          </td>

                          <td className="px-4 py-3 whitespace-nowrap text-xs">
                            <span className="font-semibold text-gray-800 font-mono">
                              {p.trial_id_str || `Trial #${p.trial_id}`}
                            </span>
                            <div className="text-[11px] text-gray-500 line-clamp-1 max-w-[160px]">
                              {p.site_name || 'Ayurveda Formulation Protocol'}
                            </div>
                          </td>

                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="text-gray-900 font-medium">{p.age}y</span>
                            <span className="text-gray-400 text-xs ml-1.5 font-normal">({p.sex})</span>
                          </td>

                          <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-600">
                            {p.screening_date}
                          </td>

                          <td className="px-4 py-3 whitespace-nowrap">
                            {getEligibilityBadge(p.eligibility_status)}
                          </td>

                          <td className="px-4 py-3 whitespace-nowrap text-xs">
                            {p.enrollment_date ? (
                              <span className="text-gray-900 font-medium">{p.enrollment_date}</span>
                            ) : (
                              <span className="text-gray-400 italic">Not enrolled</span>
                            )}
                          </td>

                          <td className="px-4 py-3 whitespace-nowrap text-xs">
                            {p.treatment_group ? (
                              <span className="font-semibold text-purple-900 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                                {p.treatment_group.split('—')[0].trim()}
                              </span>
                            ) : (
                              <span className="text-gray-400 italic">Unassigned</span>
                            )}
                          </td>

                          <td className="px-4 py-3 whitespace-nowrap">
                            {getStatusBadge(statusVal)}
                          </td>

                          <td className="px-4 py-3 whitespace-nowrap text-right space-x-1.5">
                            <Link
                              to={`/participants/${p.id}`}
                              className="inline-flex items-center p-1.5 text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 rounded transition"
                              title="View Participant Profile & Visits"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>

                            {canEnroll && p.eligibility_status === 'Eligible' && statusVal === 'Screened' && (
                              <button
                                onClick={() => handleEnrollClick(p.id)}
                                className="inline-flex items-center px-2 py-1 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded shadow-sm transition"
                                title="Enroll Eligible Participant"
                              >
                                Enroll
                              </button>
                            )}

                            {canRandomize && statusVal === 'Enrolled' && (
                              <button
                                onClick={() => handleOpenRandomization(p.id)}
                                className="inline-flex items-center space-x-1 px-2 py-1 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded shadow-sm transition"
                                title="Execute Server-Side Randomization"
                              >
                                <Dna className="w-3.5 h-3.5" />
                                <span>Randomize</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: VISITS & ASSESSMENTS / FOLLOW-UPS VIEW */}
      {currentTab === 'visits' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-blue-600" />
                <span>Protocol Scheduled Visits &amp; Follow-up Assessments</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Track clinical protocol visit windows, vitals measurement, and clinical outcome assessments per patient cohort.
              </p>
            </div>
            <span className="text-[11px] font-mono px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg font-bold">
              {PROTOCOL_VISITS.length} Follow-ups Queued
            </span>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Visit ID</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Condition</th>
                  <th className="py-3 px-4">Protocol Visit Stage</th>
                  <th className="py-3 px-4">Allowed Protocol Window</th>
                  <th className="py-3 px-4">Scheduled Date/Time</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Investigator</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PROTOCOL_VISITS.map((v) => (
                  <tr key={v.id} className="hover:bg-blue-50/20 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-900">{v.id}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-slate-900">{v.participantId}</div>
                      <div className="text-[11px] text-slate-400">Initials: {v.initials}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-800 font-medium">{v.condition}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900">{v.visitName}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">{v.window}</td>
                    <td className="py-3.5 px-4 text-slate-800 font-medium">{v.scheduledDate}</td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        v.status.includes('Today')
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : v.status.includes('Overdue')
                          ? 'bg-rose-100 text-rose-900 border border-rose-300'
                          : 'bg-blue-50 text-blue-800 border border-blue-200'
                      }`}>
                        {v.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{v.doctor}</td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => alert(`Recording clinical assessment and vitals for ${v.participantId} - ${v.visitName}`)}
                        className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-semibold shadow-xs transition-colors"
                      >
                        Enter Vitals
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ENROLLMENT & RANDOMIZATION QUEUE VIEW */}
      {currentTab === 'enrollment' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-emerald-600" />
                <span>Eligibility Verified Participants Ready for Enrollment &amp; Arm Allocation</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Participants who have signed voluntary GCP Informed Consent and satisfied all protocol criteria.
              </p>
            </div>
            <span className="text-[11px] font-mono px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg font-bold">
              {ENROLLMENT_CANDIDATES.length} In Queue
            </span>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Screening ID</th>
                  <th className="py-3 px-4">Demographics</th>
                  <th className="py-3 px-4">Morbidity</th>
                  <th className="py-3 px-4">ICF Verification</th>
                  <th className="py-3 px-4">Protocol Criteria</th>
                  <th className="py-3 px-4">Decision</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ENROLLMENT_CANDIDATES.map((c) => (
                  <tr key={c.candidateId} className="hover:bg-emerald-50/20 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-900">{c.candidateId}</td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-900">{c.initials}</span>
                      <span className="text-slate-400 ml-1">({c.age}y / {c.gender})</span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-800">{c.condition}</td>
                    <td className="py-3.5 px-4 text-emerald-700 font-medium">{c.icfDate}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {c.gcpCheck}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-emerald-800">{c.eligibility}</td>
                    <td className="py-3.5 px-4 text-right space-x-1.5">
                      <button
                        onClick={() => alert(`Enrolling candidate ${c.candidateId} into protocol tracking`)}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-semibold shadow-xs transition-colors"
                      >
                        Enroll Now
                      </button>
                      <button
                        onClick={() => alert(`Launching server-side permutation block randomization for ${c.candidateId}`)}
                        className="px-2.5 py-1 bg-purple-700 hover:bg-purple-800 text-white rounded text-xs font-semibold shadow-xs transition-colors"
                      >
                        Randomize Arm
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: PARTICIPANT INTAKE & REGISTRATION VIEW */}
      {currentTab === 'register' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm max-w-3xl mx-auto space-y-5">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-purple-600" />
                  <span>Participant Intake &amp; Pre-Registration</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Initial de-identified intake for Ayurvedic clinical trial subject volunteers.
                </p>
              </div>
              <span className="text-xs font-mono bg-purple-50 text-purple-700 px-2.5 py-1 rounded-lg border border-purple-200 font-bold">
                Step 1 of 2
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target Clinical Protocol</label>
                <select className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:outline-none">
                  <option>CT-2026-001 • Shallaki-Guggulu Amavata Study</option>
                  <option>CT-2026-002 • Ashwagandha Rasayana Geriatric Study</option>
                  <option>CT-2026-003 • Nishamalaki Madhumeha Glycemic Control</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Subject Volunteer Initials</label>
                <input
                  type="text"
                  placeholder="e.g. A.K."
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:outline-none uppercase font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Age (Years)</label>
                <input
                  type="number"
                  defaultValue={45}
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Gender</label>
                <select className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:outline-none">
                  <option>Female</option>
                  <option>Male</option>
                  <option>Other</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Ayurvedic Prakriti (Constitutional Type)</label>
                <select className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:outline-none">
                  <option>Vata-Pitta Dominant</option>
                  <option>Pitta-Kapha Dominant</option>
                  <option>Vata-Kapha Dominant</option>
                  <option>Tridoshic Balanced</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Investigational Center Site</label>
                <select className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:outline-none">
                  <option>AIIA New Delhi Main Hospital</option>
                  <option>ITRA Jamnagar Advanced Ayurveda Unit</option>
                  <option>NIA Jaipur Clinical Facility</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Ready to proceed to full inclusion/exclusion checklist?
              </span>
              <Link
                to="/participants/screen"
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <span>Proceed to GCP Screening Protocol</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Randomization Modal */}
      {randomizingParticipant && (
        <RandomizationModal
          participant={randomizingParticipant}
          onClose={() => setRandomizingParticipant(null)}
          onRandomize={handleExecuteRandomize}
        />
      )}
    </div>
  );
};
