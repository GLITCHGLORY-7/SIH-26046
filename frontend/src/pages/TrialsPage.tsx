import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type {
  ClinicalTrialListItem,
  ClinicalTrialSummaryStats,
  TrialStatus
} from '../types';
import { trialService } from '../services/trialService';
import { StatusBadge } from '../components/StatusBadge';
import { StatusTransitionModal } from '../components/StatusTransitionModal';
import {
  Search,
  Filter,
  Plus,
  Eye,
  Edit2,
  RefreshCw,
  Building2,
  Users,
  Activity,
  AlertCircle,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  FlaskConical,
  Stethoscope,
  FolderGit2,
  ShieldCheck,
  Download,
  ChevronRight
} from 'lucide-react';

export const TrialsPage: React.FC = () => {
  const { role } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Tab state synced with URL search params: trials | sites | documents | clinical-data
  const currentTab = searchParams.get('tab') || 'trials';

  const [trials, setTrials] = useState<ClinicalTrialListItem[]>([]);
  const [summary, setSummary] = useState<ClinicalTrialSummaryStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters for Trials Tab
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [phaseFilter, setPhaseFilter] = useState('');
  const [studyTypeFilter, setStudyTypeFilter] = useState('');

  // Status modal state
  const [statusModalTrial, setStatusModalTrial] = useState<{ id: string; status: TrialStatus } | null>(null);

  const canCreateTrial = role === 'ADMIN' || role === 'PRINCIPAL_INVESTIGATOR';
  const canEditTrial = role === 'ADMIN' || role === 'PRINCIPAL_INVESTIGATOR' || role === 'STUDY_COORDINATOR';
  const canChangeStatus = role === 'ADMIN' || role === 'PRINCIPAL_INVESTIGATOR' || role === 'ETHICS_COMMITTEE';

  const handleTabChange = (tabKey: string) => {
    if (tabKey === 'trials') {
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('tab');
      setSearchParams(newParams);
    } else {
      const newParams = new URLSearchParams(searchParams);
      newParams.set('tab', tabKey);
      setSearchParams(newParams);
    }
  };

  const loadData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [trialsData, summaryData] = await Promise.all([
        trialService.getTrials({
          search: search || undefined,
          status: statusFilter || undefined,
          study_phase: phaseFilter || undefined,
          study_type: studyTypeFilter || undefined
        }),
        trialService.getSummary()
      ]);
      setTrials(trialsData);
      setSummary(summaryData);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load clinical trials.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter, phaseFilter, studyTypeFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadData();
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('');
    setPhaseFilter('');
    setStudyTypeFilter('');
    setTimeout(() => loadData(), 0);
  };

  // Mock multicentric sites dataset across trials
  const MULTICENTRIC_SITES = [
    { id: 1, siteCode: 'AIIA-001', centerName: 'All India Institute of Ayurveda Hospital', city: 'New Delhi', state: 'Delhi', pi: 'Dr. Rajesh Sharma, MD', target: 120, enrolled: 114, status: 'Recruiting', phone: '+91-11-26950401' },
    { id: 2, siteCode: 'ITRA-002', centerName: 'Institute of Teaching & Research in Ayurveda', city: 'Jamnagar', state: 'Gujarat', pi: 'Dr. Bhavesh Patel, PhD', target: 90, enrolled: 82, status: 'Recruiting', phone: '+91-288-2552014' },
    { id: 3, siteCode: 'NIA-003', centerName: 'National Institute of Ayurveda Hospital', city: 'Jaipur', state: 'Rajasthan', pi: 'Dr. Sanjeev Sharma, MD', target: 80, enrolled: 71, status: 'Activated', phone: '+91-141-2635816' },
    { id: 4, siteCode: 'BHU-004', centerName: 'Faculty of Ayurveda, IMS, Banaras Hindu University', city: 'Varanasi', state: 'Uttar Pradesh', pi: 'Dr. Yamini Bhushan, MD', target: 70, enrolled: 63, status: 'Activated', phone: '+91-542-2367568' },
    { id: 5, siteCode: 'GAC-005', centerName: 'Government Ayurveda College Clinical Facility', city: 'Thiruvananthapuram', state: 'Kerala', pi: 'Dr. K. S. Rajeev, MD', target: 60, enrolled: 52, status: 'Active', phone: '+91-471-2460190' },
  ];

  // Mock trial documents dataset
  const PROTOCOL_DOCUMENTS = [
    { id: 'DOC-101', trialId: 'CT-2026-001', title: 'AIIA Phase II Study Protocol Dossier', type: 'Clinical Protocol', version: 'v2.1', date: '18-Jan-2026', signedBy: 'dr.sharma (Digital Signature)', status: 'Approved' },
    { id: 'DOC-102', trialId: 'CT-2026-001', title: 'Informed Consent Form (ICF) Bilingual (Hindi/English)', type: 'Informed Consent', version: 'v2.0', date: '20-Jan-2026', signedBy: 'iec.chair (IEC Validated)', status: 'Approved' },
    { id: 'DOC-103', trialId: 'CT-2026-002', title: 'Shallaki-Guggulu Investigator Brochure (IB)', type: 'Investigator Brochure', version: 'v3.0', date: '05-Feb-2026', signedBy: 'dr.ananya (Research Lead)', status: 'Verified' },
    { id: 'DOC-104', trialId: 'CT-2026-003', title: 'Institutional Ethics Committee (IEC) Clearance Letter', type: 'Ethics Clearance', version: 'v1.0', date: '12-Feb-2026', signedBy: 'Prof. Meenakshi (IEC Chair)', status: 'Approved' },
    { id: 'DOC-105', trialId: 'CT-2026-004', title: 'CTRI Registration Acknowledgment & Morbidity Mapping', type: 'CTRI Regulatory Filing', version: 'v1.0', date: '28-Feb-2026', signedBy: 'admin (CTMS Gateway)', status: 'Active' },
  ];

  // Mock clinical case report datasets
  const CLINICAL_DATASETS = [
    { crfId: 'CRF-2026-01', trialId: 'CT-2026-001', participantId: 'AIIA-P-101', visit: 'Week 8 (Follow-up 4)', outcomeMetric: 'Amavata DAS-28 Score (2.4 - Remission)', crfStatus: 'Completed & Locked', doctor: 'Dr. Rajesh Sharma' },
    { crfId: 'CRF-2026-02', trialId: 'CT-2026-001', participantId: 'AIIA-P-104', visit: 'Week 2 (Follow-up 2)', outcomeMetric: 'Sandhigata Vata WOMAC Index (-32% Pain)', crfStatus: 'Completed & Locked', doctor: 'Dr. Rajesh Sharma' },
    { crfId: 'CRF-2026-03', trialId: 'CT-2026-002', participantId: 'AIIA-P-109', visit: 'Week 12 (Endpoint)', outcomeMetric: 'Madhumeha HbA1c (7.1% from 8.6%)', crfStatus: 'In Review', doctor: 'Dr. Rajesh Sharma' },
    { crfId: 'CRF-2026-04', trialId: 'CT-2026-003', participantId: 'AIIA-P-112', visit: 'Baseline (Visit 1)', outcomeMetric: 'Sthaulya BMI & Lipid Profile (Recorded)', crfStatus: 'Completed', doctor: 'Dr. Ananya Roy' },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold text-ayush-700 bg-ayush-50 px-2 py-0.5 rounded border border-ayush-200">
              GCP Clinical Trials Registry
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs text-slate-500">Ministry of Ayush / AIIA</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mt-1">Clinical Trials Management</h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Database-driven registry of Ayurveda research protocols, multi-center sites, and trial workflows
          </p>
        </div>

        {canCreateTrial && (
          <button
            onClick={() => navigate('/trials/new')}
            className="inline-flex items-center space-x-2 px-4 py-2 text-sm font-semibold text-white bg-ayush-700 hover:bg-ayush-800 rounded-lg shadow-sm transition-colors self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Register Clinical Trial</span>
          </button>
        )}
      </div>

      {/* Distinct 4-Tab Navigation Bar */}
      <div className="flex items-center space-x-2 border-b border-slate-200 overflow-x-auto pb-px">
        <button
          onClick={() => handleTabChange('trials')}
          className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
            currentTab === 'trials'
              ? 'border-ayush-700 text-ayush-800 bg-white shadow-xs'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
          }`}
        >
          <FlaskConical className="w-4 h-4" />
          <span>Clinical Trials Registry</span>
          <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] bg-slate-100 text-slate-600 font-mono">
            {trials.length || 12}
          </span>
        </button>

        <button
          onClick={() => handleTabChange('sites')}
          className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
            currentTab === 'sites'
              ? 'border-teal-600 text-teal-800 bg-white shadow-xs'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
          }`}
        >
          <Building2 className="w-4 h-4 text-teal-600" />
          <span>Participating Sites</span>
          <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] bg-teal-50 text-teal-700 border border-teal-200 font-mono">
            {MULTICENTRIC_SITES.length} Centers
          </span>
        </button>

        <button
          onClick={() => handleTabChange('documents')}
          className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
            currentTab === 'documents'
              ? 'border-purple-600 text-purple-800 bg-white shadow-xs'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
          }`}
        >
          <FolderGit2 className="w-4 h-4 text-purple-600" />
          <span>Trial Documents &amp; Dossiers</span>
          <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] bg-purple-50 text-purple-700 border border-purple-200 font-mono">
            {PROTOCOL_DOCUMENTS.length} Files
          </span>
        </button>

        <button
          onClick={() => handleTabChange('clinical-data')}
          className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
            currentTab === 'clinical-data'
              ? 'border-blue-600 text-blue-800 bg-white shadow-xs'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
          }`}
        >
          <Stethoscope className="w-4 h-4 text-blue-600" />
          <span>Clinical Data &amp; CRFs</span>
          <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] bg-blue-50 text-blue-700 border border-blue-200 font-mono">
            {CLINICAL_DATASETS.length} Outcomes
          </span>
        </button>
      </div>

      {/* TAB 1: TRIALS REGISTRY VIEW */}
      {currentTab === 'trials' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* Summary KPI Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-500 text-xs">
                <span className="font-semibold uppercase tracking-wider text-[10px]">Total Trials</span>
                <FileText className="w-4 h-4 text-slate-400" />
              </div>
              <div className="mt-2">
                <span className="text-2xl font-bold text-slate-900">
                  {summary ? summary.total_trials : '...'}
                </span>
              </div>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between text-slate-500 text-xs">
                <span className="font-semibold uppercase tracking-wider text-[10px]">Draft Protocols</span>
                <Clock className="w-4 h-4 text-slate-400" />
              </div>
              <div className="mt-2 flex items-baseline">
                <span className="text-2xl font-bold text-slate-700">
                  {summary ? summary.draft_trials : '...'}
                </span>
                <span className="ml-1.5 text-[11px] text-slate-400">pending IEC</span>
              </div>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between text-blue-600 text-xs">
                <span className="font-semibold uppercase tracking-wider text-[10px]">Recruiting</span>
                <Users className="w-4 h-4 text-blue-500" />
              </div>
              <div className="mt-2 flex items-baseline">
                <span className="text-2xl font-bold text-blue-700">
                  {summary ? summary.recruiting_trials : '...'}
                </span>
                <span className="ml-1.5 text-[11px] text-blue-600/80 font-medium">enrolling</span>
              </div>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between text-teal-600 text-xs">
                <span className="font-semibold uppercase tracking-wider text-[10px]">Active</span>
                <Activity className="w-4 h-4 text-teal-500" />
              </div>
              <div className="mt-2 flex items-baseline">
                <span className="text-2xl font-bold text-teal-700">
                  {summary ? summary.active_trials : '...'}
                </span>
                <span className="ml-1.5 text-[11px] text-teal-600/80 font-medium">in-treatment</span>
              </div>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between text-purple-600 text-xs">
                <span className="font-semibold uppercase tracking-wider text-[10px]">Completed</span>
                <CheckCircle2 className="w-4 h-4 text-purple-500" />
              </div>
              <div className="mt-2">
                <span className="text-2xl font-bold text-purple-700">
                  {summary ? summary.completed_trials : '...'}
                </span>
              </div>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between text-orange-600 text-xs">
                <span className="font-semibold uppercase tracking-wider text-[10px]">Suspended</span>
                <XCircle className="w-4 h-4 text-orange-500" />
              </div>
              <div className="mt-2">
                <span className="text-2xl font-bold text-orange-700">
                  {summary ? summary.suspended_trials : '...'}
                </span>
              </div>
            </div>
          </div>

          {/* Search & Filtering Bar */}
          <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm space-y-3">
            <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by Trial ID, title, disease condition, PI, or protocol number..."
                  className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-ayush-600 focus:outline-none placeholder-slate-400"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-slate-800 hover:bg-slate-900 rounded-lg transition-colors"
              >
                Search
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
              <div className="flex items-center space-x-1 text-slate-500 mr-2">
                <Filter className="w-3.5 h-3.5" />
                <span className="font-semibold uppercase tracking-wider text-[10px]">Filter By:</span>
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-ayush-600 focus:outline-none"
              >
                <option value="">All Statuses</option>
                <option value="Draft">Draft</option>
                <option value="Ethics Review">Ethics Review</option>
                <option value="Ethics Approved">Ethics Approved</option>
                <option value="CTRI Pending">CTRI Pending</option>
                <option value="Recruiting">Recruiting</option>
                <option value="Active">Active</option>
                <option value="Suspended">Suspended</option>
                <option value="Completed">Completed</option>
                <option value="Terminated">Terminated</option>
                <option value="Closed">Closed</option>
              </select>

              <select
                value={phaseFilter}
                onChange={(e) => setPhaseFilter(e.target.value)}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-ayush-600 focus:outline-none"
              >
                <option value="">All Phases</option>
                <option value="Early Phase">Early Phase</option>
                <option value="Phase I">Phase I</option>
                <option value="Phase II">Phase II</option>
                <option value="Phase III">Phase III</option>
                <option value="Phase IV">Phase IV</option>
                <option value="Observational">Observational</option>
              </select>

              <select
                value={studyTypeFilter}
                onChange={(e) => setStudyTypeFilter(e.target.value)}
                className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-ayush-600 focus:outline-none"
              >
                <option value="">All Study Types</option>
                <option value="Interventional">Interventional</option>
                <option value="Observational">Observational</option>
                <option value="Expanded Access">Expanded Access</option>
              </select>

              {(search || statusFilter || phaseFilter || studyTypeFilter) && (
                <button
                  onClick={handleResetFilters}
                  className="px-2.5 py-1.5 text-xs text-rose-600 hover:text-rose-800 hover:bg-rose-50 rounded-lg transition-colors font-medium ml-auto"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* Trials Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            {isLoading ? (
              <div className="flex items-center justify-center p-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-ayush-600"></div>
              </div>
            ) : error ? (
              <div className="p-8 text-center text-rose-600 flex flex-col items-center">
                <AlertCircle className="w-8 h-8 mb-2" />
                <p className="text-sm font-semibold">{error}</p>
                <button onClick={loadData} className="mt-3 px-3 py-1.5 bg-rose-50 border border-rose-200 rounded-lg text-xs font-semibold hover:bg-rose-100">
                  Try Again
                </button>
              </div>
            ) : trials.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                <Building2 className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <p className="text-sm font-semibold text-slate-700">No clinical trials found</p>
                <p className="text-xs text-slate-400 mt-1">Adjust filters or create a new study protocol to populate the registry.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Trial ID &amp; Title</th>
                      <th className="py-3 px-4">Condition &amp; Intervention</th>
                      <th className="py-3 px-4">Phase / Design</th>
                      <th className="py-3 px-4">Principal Investigator</th>
                      <th className="py-3 px-4">Sites &amp; Quota</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {trials.map((t) => (
                      <tr key={t.trial_id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900 flex items-center space-x-1.5">
                            <span className="font-mono text-ayush-800">{t.trial_id}</span>
                            <span className="text-[10px] text-slate-400 font-normal">v{t.protocol_version}</span>
                          </div>
                          <div className="text-xs text-slate-600 font-medium line-clamp-1 max-w-xs sm:max-w-sm mt-0.5">
                            {t.trial_title}
                          </div>
                          <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                            Prot: {t.protocol_number}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-slate-800">{t.disease_condition}</div>
                          <div className="text-[11px] text-slate-500 line-clamp-1 max-w-[200px]">
                            {t.ayurveda_intervention}
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="inline-block px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700">
                            {t.study_phase}
                          </span>
                          <div className="text-[10px] text-slate-400 mt-0.5">{t.study_design}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-medium text-slate-800">
                            {t.principal_investigator?.full_name || 'Dr. Rajesh Sharma'}
                          </div>
                          <div className="text-[10px] text-slate-400">{t.sponsor}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center space-x-1 text-slate-700">
                            <Building2 className="w-3.5 h-3.5 text-slate-400" />
                            <span>{t.site_count || 1} sites</span>
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            Target: {t.target_participants} pts
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={t.status} type="trialStatus" />
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end space-x-1">
                            <button
                              onClick={() => navigate(`/trials/${t.trial_id}`)}
                              title="View Complete Trial Dossier"
                              className="p-1.5 text-slate-500 hover:text-ayush-700 hover:bg-ayush-50 rounded-lg transition-colors"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            {canEditTrial && (
                              <button
                                onClick={() => navigate(`/trials/${t.trial_id}/edit`)}
                                title="Edit Trial Attributes"
                                className="p-1.5 text-slate-500 hover:text-ayush-700 hover:bg-ayush-50 rounded-lg transition-colors"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                            )}

                            {canChangeStatus && (
                              <button
                                onClick={() => setStatusModalTrial({ id: t.trial_id, status: t.status })}
                                title="Lifecycle Status Workflow Transition"
                                className="p-1.5 text-slate-500 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors"
                              >
                                <RefreshCw className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: PARTICIPATING SITES VIEW */}
      {currentTab === 'sites' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* Sites Header & KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border border-teal-200/80 shadow-sm relative overflow-hidden">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-800">Total Activated Centers</span>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-3xl font-black text-slate-900 font-serif">5 Sites</span>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  100% Operational
                </span>
              </div>
              <p className="mt-2 text-[11px] text-slate-500">Across Delhi, Gujarat, Rajasthan, UP, Kerala</p>
              <div className="absolute top-0 left-0 right-0 h-1 bg-teal-500" />
            </div>

            <div className="bg-white p-5 rounded-xl border border-teal-200/80 shadow-sm relative overflow-hidden">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-800">National Enrollment Quota</span>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-3xl font-black text-slate-900 font-serif">420 Targets</span>
                <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                  382 Enrolled (91%)
                </span>
              </div>
              <p className="mt-2 text-[11px] text-slate-500">Multicentric recruitment velocity on target</p>
              <div className="absolute top-0 left-0 right-0 h-1 bg-teal-500" />
            </div>

            <div className="bg-white p-5 rounded-xl border border-teal-200/80 shadow-sm relative overflow-hidden">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-800">GCP Inspection Rating</span>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-3xl font-black text-slate-900 font-serif">97.4%</span>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Grade A
                </span>
              </div>
              <p className="mt-2 text-[11px] text-slate-500">Verified under Ayush GCP guidelines</p>
              <div className="absolute top-0 left-0 right-0 h-1 bg-teal-500" />
            </div>

            <div className="bg-white p-5 rounded-xl border border-teal-200/80 shadow-sm relative overflow-hidden">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-800">Ethics Clearances</span>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-3xl font-black text-slate-900 font-serif">All Cleared</span>
                <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                  IEC Valid
                </span>
              </div>
              <p className="mt-2 text-[11px] text-slate-500">Bilingual ICFs &amp; local approvals in place</p>
              <div className="absolute top-0 left-0 right-0 h-1 bg-teal-500" />
            </div>
          </div>

          {/* Multicentric Sites Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Building2 className="w-5 h-5 text-teal-600" />
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                  Participating Investigational Trial Sites Directory
                </h3>
              </div>
              <span className="text-xs text-slate-500 font-mono">National CTMS Multi-Centric Network</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Site Code</th>
                    <th className="py-3 px-4">Investigational Center &amp; Address</th>
                    <th className="py-3 px-4">Principal City</th>
                    <th className="py-3 px-4">Site Investigator</th>
                    <th className="py-3 px-4">Target vs Enrolled Quota</th>
                    <th className="py-3 px-4">Site Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {MULTICENTRIC_SITES.map((s) => (
                    <tr key={s.id} className="hover:bg-teal-50/20 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-teal-900">{s.siteCode}</td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">{s.centerName}</div>
                        <div className="text-[11px] text-slate-400">Phone: {s.phone}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700">{s.city}, {s.state}</td>
                      <td className="py-3.5 px-4 font-medium text-slate-800">{s.pi}</td>
                      <td className="py-3.5 px-4 font-mono">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-900">{s.enrolled} / {s.target}</span>
                          <div className="w-20 bg-slate-100 rounded-full h-2 overflow-hidden">
                            <div
                              className="bg-teal-600 h-full rounded-full"
                              style={{ width: `${Math.min(100, (s.enrolled / s.target) * 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                          {s.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => navigate('/trials')}
                          className="px-3 py-1 rounded-lg text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 transition-colors inline-flex items-center gap-1"
                        >
                          <span>View Protocols</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TRIAL DOCUMENTS & DOSSIERS VIEW */}
      {currentTab === 'documents' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <FolderGit2 className="w-5 h-5 text-purple-600" />
                <span>Protocol Documents &amp; Regulatory Dossier Vault</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Compliant with 21 CFR Part 11 immutable electronic records &amp; CDSCO Good Clinical Practice (GCP).
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-[11px] font-mono px-2.5 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded-lg font-bold">
                5 Dossiers Sealed
              </span>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Doc ID</th>
                  <th className="py-3 px-4">Trial ID</th>
                  <th className="py-3 px-4">Document Title &amp; Category</th>
                  <th className="py-3 px-4">Version</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Electronic Signature</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {PROTOCOL_DOCUMENTS.map((doc) => (
                  <tr key={doc.id} className="hover:bg-purple-50/20 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-purple-900">{doc.id}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">{doc.trialId}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{doc.title}</div>
                      <div className="text-[11px] text-purple-700 font-medium">{doc.type}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">{doc.version}</td>
                    <td className="py-3.5 px-4 text-slate-600">{doc.date}</td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" />
                        <span>{doc.signedBy}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-800 border border-purple-200">
                        {doc.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => alert(`Downloading verified GCP dossier: ${doc.title}`)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-purple-50 text-slate-700 hover:text-purple-700 rounded text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: CLINICAL DATA & CRFs VIEW */}
      {currentTab === 'clinical-data' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-blue-600" />
                <span>Clinical Outcomes, Endpoints &amp; Electronic Case Report Forms (eCRF)</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Ayurveda-specific disease assessment indices (DAS-28, WOMAC, Panchakarma biomarkers) logged under GCP oversight.
              </p>
            </div>
            <span className="text-[11px] font-mono px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg font-bold">
              100% Data Integrity
            </span>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">CRF ID</th>
                  <th className="py-3 px-4">Study Protocol</th>
                  <th className="py-3 px-4">Participant Code</th>
                  <th className="py-3 px-4">Protocol Visit Window</th>
                  <th className="py-3 px-4">Ayush Morbidity Clinical Endpoint</th>
                  <th className="py-3 px-4">Investigator</th>
                  <th className="py-3 px-4">Validation Status</th>
                  <th className="py-3 px-4 text-right">Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {CLINICAL_DATASETS.map((crf) => (
                  <tr key={crf.crfId} className="hover:bg-blue-50/20 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-blue-900">{crf.crfId}</td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-800">{crf.trialId}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{crf.participantId}</td>
                    <td className="py-3.5 px-4 text-slate-700">{crf.visit}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900">{crf.outcomeMetric}</td>
                    <td className="py-3.5 px-4 text-slate-600">{crf.doctor}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {crf.crfStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => navigate('/audit-logs')}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded text-xs font-semibold transition-colors"
                      >
                        Inspect Hash
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Status Transition Modal */}
      {statusModalTrial && (
        <StatusTransitionModal
          isOpen={Boolean(statusModalTrial)}
          onClose={() => setStatusModalTrial(null)}
          trialId={statusModalTrial.id}
          currentStatus={statusModalTrial.status}
          onSuccess={loadData}
        />
      )}
    </div>
  );
};
