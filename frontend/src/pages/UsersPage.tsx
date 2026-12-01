import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { userService, roleService } from '../services/userService';
import type { User, Role } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';
import {
  Users,
  UserPlus,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Shield,
  ShieldCheck,
  Check,
  X
} from 'lucide-react';
import { FIVE_ROLES } from '../data/rolesConfig';

export const UsersPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = searchParams.get('tab') || 'users';

  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedRole, setSelectedRole] = useState<number | undefined>(undefined);
  const [selectedStatus, setSelectedStatus] = useState<boolean | undefined>(undefined);

  // Create User Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [roleId, setRoleId] = useState<number>(3); // default to Study Coordinator
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const handleTabChange = (tabKey: string) => {
    const newParams = new URLSearchParams(searchParams);
    if (tabKey === 'users') {
      newParams.delete('tab');
    } else {
      newParams.set('tab', tabKey);
    }
    setSearchParams(newParams);
  };

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [usersData, rolesData] = await Promise.all([
        userService.getUsers(search || undefined, selectedRole, selectedStatus),
        roleService.getRoles()
      ]);
      setUsers(usersData);
      setRoles(rolesData);
    } catch (err: any) {
      console.error('Failed to load users', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search, selectedRole, selectedStatus]);

  const handleToggleStatus = async (user: User) => {
    try {
      const updated = await userService.toggleUserStatus(user.id, !user.is_active);
      setUsers(users.map(u => u.id === user.id ? updated : u));
      setActionSuccess(`User '${user.username}' was ${updated.is_active ? 'activated' : 'deactivated'}.`);
      setTimeout(() => setActionSuccess(null), 3500);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update user status.');
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setIsSubmitting(true);

    try {
      const newUser = await userService.createUser({
        full_name: fullName,
        username,
        email,
        role_id: roleId,
        password
      });

      setUsers([...users, newUser]);
      setIsModalOpen(false);
      setFullName('');
      setUsername('');
      setEmail('');
      setPassword('');
      setActionSuccess(`User '${newUser.username}' created successfully with encrypted credentials.`);
      setTimeout(() => setActionSuccess(null), 3500);
    } catch (err: any) {
      setModalError(err.response?.data?.message || err.response?.data?.detail || 'Failed to create user.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Canonical RBAC permission catalog matrix
  const PERMISSION_MODULES = [
    { permission: 'trial.view', label: 'View Clinical Trials & Sites', researcher: true, investigator: true, coordinator: true, ethics: true, admin: true },
    { permission: 'trial.create', label: 'Create & Amend Protocols', researcher: false, investigator: true, coordinator: false, ethics: false, admin: true },
    { permission: 'participant.screen', label: 'Screen & Evaluate Criteria', researcher: false, investigator: true, coordinator: true, ethics: false, admin: true },
    { permission: 'participant.enroll', label: 'Enroll Cleared Volunteers', researcher: false, investigator: true, coordinator: true, ethics: false, admin: true },
    { permission: 'participant.randomize', label: 'Execute Arm Randomization', researcher: false, investigator: true, coordinator: false, ethics: false, admin: true },
    { permission: 'safety.report', label: 'Record SAE / AE Adverse Events', researcher: false, investigator: true, coordinator: true, ethics: false, admin: true },
    { permission: 'ethics.review', label: 'Approve / Reject IEC Filings', researcher: false, investigator: false, coordinator: false, ethics: true, admin: false },
    { permission: 'audit.view', label: 'Inspect 21 CFR 11 Audit Trail', researcher: false, investigator: false, coordinator: false, ethics: false, admin: true },
    { permission: 'user.manage', label: 'User Provisioning & Roles', researcher: false, investigator: false, coordinator: false, ethics: false, admin: true },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Users className="w-6 h-6 text-teal-700" />
            <h1 className="text-xl font-bold text-slate-900">User Management &amp; Access Control</h1>
            <span className="bg-teal-100 text-teal-800 text-xs px-2.5 py-0.5 rounded-full font-semibold">
              Admin Only
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Maintain authorized CTMS personnel, enforce role assignments, and govern system access.
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-ayush-800 hover:bg-ayush-900 text-white rounded-lg text-sm font-semibold shadow-sm transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          <span>Create New User</span>
        </button>
      </div>

      {/* Distinct Tab Navigation */}
      <div className="flex items-center space-x-2 border-b border-slate-200 pb-px">
        <button
          onClick={() => handleTabChange('users')}
          className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
            currentTab === 'users'
              ? 'border-teal-600 text-teal-800 bg-white shadow-xs'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Authorized Stakeholders Directory</span>
          <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] bg-slate-100 text-slate-600 font-mono">
            {users.length}
          </span>
        </button>

        <button
          onClick={() => handleTabChange('roles')}
          className={`flex items-center space-x-2 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
            currentTab === 'roles'
              ? 'border-teal-600 text-teal-800 bg-white shadow-xs'
              : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-teal-600" />
          <span>Roles &amp; RBAC Permissions Matrix</span>
          <span className="ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] bg-teal-50 text-teal-700 border border-teal-200 font-mono">
            5 Canonical Roles
          </span>
        </button>
      </div>

      {/* Action Success Alert */}
      {actionSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center space-x-3 text-emerald-800 text-xs animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* TAB 1: USERS DIRECTORY VIEW */}
      {currentTab === 'users' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* Filters bar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
            {/* Search */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name, username, email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-ayush-600 focus:border-ayush-600 bg-slate-50/50"
              />
            </div>

            {/* Role Filter & Status Filter */}
            <div className="flex flex-wrap gap-2 w-full md:w-auto">
              <select
                value={selectedRole || ''}
                onChange={(e) => setSelectedRole(e.target.value ? Number(e.target.value) : undefined)}
                className="text-xs border border-slate-300 rounded-lg px-3 py-2 bg-slate-50/50 text-slate-700 focus:ring-2 focus:ring-ayush-600"
              >
                <option value="">All Roles ({roles.length})</option>
                {roles.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>

              <select
                value={selectedStatus === undefined ? '' : String(selectedStatus)}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedStatus(val === '' ? undefined : val === 'true');
                }}
                className="text-xs border border-slate-300 rounded-lg px-3 py-2 bg-slate-50/50 text-slate-700 focus:ring-2 focus:ring-ayush-600"
              >
                <option value="">All Statuses</option>
                <option value="true">Active Only</option>
                <option value="false">Deactivated</option>
              </select>
            </div>
          </div>

          {/* User Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            {isLoading ? (
              <div className="p-12 flex justify-center items-center">
                <Loader2 className="w-8 h-8 animate-spin text-ayush-700" />
              </div>
            ) : users.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                <Users className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <p className="text-sm font-semibold text-slate-700">No users found</p>
                <p className="text-xs text-slate-400 mt-1">Try modifying your search or role filters.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="py-3 px-4">User</th>
                      <th className="py-3 px-4">System Role</th>
                      <th className="py-3 px-4">Account Status</th>
                      <th className="py-3 px-4">Created At</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900">{u.full_name}</div>
                          <div className="text-[11px] text-slate-500 flex items-center space-x-1.5 mt-0.5">
                            <span className="font-mono text-slate-600">@{u.username}</span>
                            <span>•</span>
                            <span>{u.email}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={u.role?.name || 'USER'} type="role" />
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={u.is_active} type="status" />
                        </td>
                        <td className="py-3 px-4 text-slate-500">
                          {new Date(u.created_at).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleToggleStatus(u)}
                            className={`px-3 py-1 rounded-md font-semibold text-[11px] transition-colors ${
                              u.is_active
                                ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                                : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                            }`}
                          >
                            {u.is_active ? 'Deactivate' : 'Activate'}
                          </button>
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

      {/* TAB 2: ROLES & RBAC MATRIX VIEW */}
      {currentTab === 'roles' && (
        <div className="space-y-6 animate-in fade-in duration-150">
          {/* Roles Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {FIVE_ROLES.map((r) => (
              <div key={r.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
                <div className="flex items-center space-x-2">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs ${r.themeColor.activeSidebar}`}>
                    {r.title.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">{r.title}</h4>
                    <span className="text-[10px] text-slate-400 font-mono">@{r.demoUser.username}</span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 leading-snug line-clamp-2">
                  {r.purpose}
                </p>
                <div className="pt-2 border-t border-slate-100 text-[10px] flex items-center justify-between">
                  <span className="text-emerald-700 font-semibold">{r.keyAccess.length} Allowed</span>
                  <span className="text-rose-600 font-semibold">{r.restrictions.length} Blocked</span>
                </div>
              </div>
            ))}
          </div>

          {/* Full RBAC Permissions Matrix Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-teal-600" />
                <h3 className="font-bold text-slate-900 text-sm">
                  Role-Based Access Control (RBAC) Entitlements Matrix
                </h3>
              </div>
              <span className="text-xs text-slate-500 font-mono">21 CFR Part 11 Segregation of Duties</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Functional Permission &amp; Scope</th>
                    <th className="py-3 px-4 text-center">Researcher</th>
                    <th className="py-3 px-4 text-center">Investigator</th>
                    <th className="py-3 px-4 text-center">Coordinator</th>
                    <th className="py-3 px-4 text-center">Ethics Team</th>
                    <th className="py-3 px-4 text-center">Administrator</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {PERMISSION_MODULES.map((pm, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">{pm.label}</div>
                        <div className="text-[11px] font-mono text-slate-400">{pm.permission}</div>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {pm.researcher ? (
                          <span className="inline-flex p-1 rounded-full bg-emerald-100 text-emerald-700"><Check className="w-3.5 h-3.5" /></span>
                        ) : (
                          <span className="inline-flex p-1 rounded-full bg-slate-100 text-slate-300"><X className="w-3.5 h-3.5" /></span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {pm.investigator ? (
                          <span className="inline-flex p-1 rounded-full bg-blue-100 text-blue-700"><Check className="w-3.5 h-3.5" /></span>
                        ) : (
                          <span className="inline-flex p-1 rounded-full bg-slate-100 text-slate-300"><X className="w-3.5 h-3.5" /></span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {pm.coordinator ? (
                          <span className="inline-flex p-1 rounded-full bg-emerald-100 text-emerald-700"><Check className="w-3.5 h-3.5" /></span>
                        ) : (
                          <span className="inline-flex p-1 rounded-full bg-slate-100 text-slate-300"><X className="w-3.5 h-3.5" /></span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {pm.ethics ? (
                          <span className="inline-flex p-1 rounded-full bg-purple-100 text-purple-700"><Check className="w-3.5 h-3.5" /></span>
                        ) : (
                          <span className="inline-flex p-1 rounded-full bg-slate-100 text-slate-300"><X className="w-3.5 h-3.5" /></span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {pm.admin ? (
                          <span className="inline-flex p-1 rounded-full bg-teal-100 text-teal-700"><Check className="w-3.5 h-3.5" /></span>
                        ) : (
                          <span className="inline-flex p-1 rounded-full bg-slate-100 text-slate-300"><X className="w-3.5 h-3.5" /></span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Register CTMS Stakeholder"
      >
        <form onSubmit={handleCreateUser} className="space-y-4 text-xs">
          {modalError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-700 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{modalError}</span>
            </div>
          )}

          <div>
            <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Full Legal / Professional Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Dr. Ramesh Gupta, MD"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-ayush-600 bg-slate-50/50 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Username
              </label>
              <input
                type="text"
                required
                placeholder="e.g. dr.gupta"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-ayush-600 bg-slate-50/50 text-sm font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Institutional Email
              </label>
              <input
                type="email"
                required
                placeholder="dr.gupta@aiia.gov.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-ayush-600 bg-slate-50/50 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Assign System Role
            </label>
            <select
              value={roleId}
              onChange={(e) => setRoleId(Number(e.target.value))}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-ayush-600 bg-slate-50/50 text-sm"
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name.replace(/_/g, ' ')} — {r.description?.slice(0, 45)}...
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Temporary Initial Password
            </label>
            <div className="relative">
              <input
                type="password"
                required
                minLength={8}
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-ayush-600 bg-slate-50/50 text-sm"
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-400 flex items-center space-x-1">
              <Shield className="w-3.5 h-3.5 text-emerald-600" />
              <span>Passwords are cryptographically hashed using Argon2/bcrypt upon submission.</span>
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-100 font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-ayush-800 hover:bg-ayush-900 text-white rounded-lg font-semibold shadow-sm transition-colors flex items-center space-x-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Hashing &amp; Saving...</span>
                </>
              ) : (
                <span>Register User</span>
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
