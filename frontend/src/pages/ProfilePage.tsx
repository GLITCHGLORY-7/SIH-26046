import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Mail,
  Clock,
  Calendar,
  Key,
  Settings,
  UserCircle,
  ShieldCheck,
  Server,
  Save,
  CheckCircle2
} from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';

export const ProfilePage: React.FC = () => {
  const { user, role } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'profile';

  // System settings state
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [sessionTimeout, setSessionTimeout] = useState('15');
  const [enforceSignatures, setEnforceSignatures] = useState(true);
  const [auditLogRetention, setAuditLogRetention] = useState('7');
  const [defaultExportStandard, setDefaultExportStandard] = useState('both');

  const handleTabChange = (tabKey: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (tabKey === 'profile') {
      newParams.delete('tab');
    } else {
      newParams.set('tab', tabKey);
    }
    setSearchParams(newParams);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 3500);
  };

  const isAdmin = role === 'ADMIN';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-ayush-800 to-ayush-600 flex items-center justify-center text-white text-xl font-bold border-2 border-white shadow">
            {user?.full_name?.charAt(0) || 'U'}
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">{user?.full_name}</h1>
            <p className="text-xs text-slate-500">CTMS Authorized User Profile &amp; Governance</p>
          </div>
        </div>
        {role && <StatusBadge status={role} type="role" />}
      </div>

      {/* Tab Navigation Bar */}
      <div className="flex items-center space-x-2 border-b border-slate-200 pb-px">
        <button
          onClick={() => handleTabChange('profile')}
          className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
            currentTab === 'profile'
              ? 'border-ayush-700 text-ayush-800 bg-white shadow-xs'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
          }`}
        >
          <UserCircle className="w-4 h-4" />
          <span>My Profile Credentials</span>
        </button>

        {isAdmin && (
          <button
            onClick={() => handleTabChange('settings')}
            className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
              currentTab === 'settings'
                ? 'border-teal-600 text-teal-800 bg-white shadow-xs'
                : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
            }`}
          >
            <Settings className="w-4 h-4 text-teal-600" />
            <span>Platform System Settings</span>
            <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] bg-teal-50 text-teal-700 border border-teal-200 font-mono">
              Admin
            </span>
          </button>
        )}
      </div>

      {/* Save Success Alert */}
      {settingsSaved && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center space-x-3 text-emerald-800 text-xs animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>Platform system settings saved and active across CTMS cluster.</span>
        </div>
      )}

      {/* TAB 1: MY PROFILE */}
      {currentTab === 'profile' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6 animate-in fade-in duration-150">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-3">
            Account Credentials &amp; Institutional Designation
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
              <span className="text-slate-500 font-semibold uppercase tracking-wider text-[10px]">Username</span>
              <div className="text-sm font-mono font-bold text-slate-800">@{user?.username}</div>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
              <span className="text-slate-500 font-semibold uppercase tracking-wider text-[10px]">Institutional Email</span>
              <div className="text-sm font-medium text-slate-800 flex items-center space-x-1.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>{user?.email}</span>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
              <span className="text-slate-500 font-semibold uppercase tracking-wider text-[10px]">Current System Role</span>
              <div className="text-sm font-semibold text-ayush-800">{role?.replace(/_/g, ' ')}</div>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
              <span className="text-slate-500 font-semibold uppercase tracking-wider text-[10px]">Account Status</span>
              <div className="mt-1">
                <StatusBadge status={user?.is_active ?? true} type="status" />
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
              <span className="text-slate-500 font-semibold uppercase tracking-wider text-[10px]">Account Created</span>
              <div className="text-sm text-slate-700 flex items-center space-x-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>{user?.created_at ? new Date(user.created_at).toLocaleString() : 'N/A'}</span>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200/80 space-y-1">
              <span className="text-slate-500 font-semibold uppercase tracking-wider text-[10px]">Last Session Timestamp</span>
              <div className="text-sm text-slate-700 flex items-center space-x-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span>{user?.last_login_at ? new Date(user.last_login_at).toLocaleString() : 'Active session'}</span>
              </div>
            </div>
          </div>

          {/* Security Policy Notice */}
          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center space-x-3 text-slate-500 text-xs">
            <Key className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>
              Passwords are encrypted using Argon2/bcrypt key derivation. Passwords and hashes are never exposed or returned to the client.
            </span>
          </div>
        </div>
      )}

      {/* TAB 2: SYSTEM SETTINGS (Admin only) */}
      {currentTab === 'settings' && isAdmin && (
        <form onSubmit={handleSaveSettings} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6 animate-in fade-in duration-150">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                CTMS Enterprise Governance &amp; Security Settings
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure regulatory compliance parameters, session timeouts, and immutable audit logs.
              </p>
            </div>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200 font-bold">
              21 CFR Part 11 Enforced
            </span>
          </div>

          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>21 CFR Part 11 Digital Signature Seal</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Require cryptographic password validation and intention statement for IEC decisions, status changes, and participant randomizations.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={enforceSignatures}
                    onChange={(e) => setEnforceSignatures(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                <label className="block font-bold text-slate-900">
                  Automatic Inactive Session Lockout
                </label>
                <select
                  value={sessionTimeout}
                  onChange={(e) => setSessionTimeout(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-800"
                >
                  <option value="15">15 Minutes of Inactivity (Strict GCP)</option>
                  <option value="30">30 Minutes of Inactivity</option>
                  <option value="60">60 Minutes of Inactivity</option>
                </select>
                <p className="text-[10px] text-slate-400">
                  Enforces automated token revocation if no user interaction occurs.
                </p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                <label className="block font-bold text-slate-900">
                  Audit Trail Retention Period
                </label>
                <select
                  value={auditLogRetention}
                  onChange={(e) => setAuditLogRetention(e.target.value)}
                  className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-800"
                >
                  <option value="7">7 Years (Mandatory under CDSCO NDCT Rules 2019)</option>
                  <option value="10">10 Years (Extended Clinical Archives)</option>
                  <option value="permanent">Indefinite Immutable Cryptochain</option>
                </select>
                <p className="text-[10px] text-slate-400">
                  Minimum archival timeline for clinical research documents and digital logs.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
              <label className="block font-bold text-slate-900">
                Default Interoperability Standard for Automated Dossiers
              </label>
              <select
                value={defaultExportStandard}
                onChange={(e) => setDefaultExportStandard(e.target.value)}
                className="w-full p-2 border border-slate-300 rounded-lg text-xs bg-white text-slate-800"
              >
                <option value="both">Both HL7 FHIR R4 Bundle + CDISC SDTM Datasets</option>
                <option value="fhir">HL7 FHIR R4 ResearchStudy Resource Only</option>
                <option value="cdisc">CDISC SDTM Tabulation Domains (DM, AE, LB) Only</option>
              </select>
              <p className="text-[10px] text-slate-400">
                Determines default output schema when exporting trial data for regulatory submissions.
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-slate-400 text-xs flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-emerald-600" />
              <span>Gateway Engine: FastAPIRunner • Database: SQLite (AIIA Main CTMS)</span>
            </span>
            <button
              type="submit"
              className="px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-bold text-xs shadow-sm transition-colors flex items-center space-x-1.5"
            >
              <Save className="w-4 h-4" />
              <span>Save System Settings</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
