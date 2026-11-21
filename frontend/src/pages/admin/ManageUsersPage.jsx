import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  UserX,
  Mail,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Spinner } from '../../components/common/Spinner';

export const ManageUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Suspend Modal
  const [selectedUser, setSelectedUser] = useState(null);
  const [suspensionReason, setSuspensionReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchUsers = async () => {
    setIsLoading(true);
    try {
      const res = await adminService.getUsers({
        search: search || undefined,
        role: roleFilter || undefined,
      });
      if (res.success) {
        setUsers(res.data || []);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchUsers();
  };

  const handleToggleSuspension = async () => {
    if (!selectedUser) return;
    setIsSubmitting(true);
    try {
      const newSuspendedState = !selectedUser.isSuspended;
      const res = await adminService.toggleUserSuspension(
        selectedUser._id,
        newSuspendedState,
        suspensionReason
      );
      if (res.success) {
        setSelectedUser(null);
        setSuspensionReason('');
        fetchUsers();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update user status.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            User Account Management
          </h1>
          <p className="text-xs text-slate-500">
            Audit, verify, suspend, or reactivate candidate, recruiter, and administrator accounts
          </p>
        </div>
      </div>

      {/* Search & Role Filters Bar */}
      <Card className="p-4">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-center gap-3">
          <div className="flex-1 flex items-center gap-2.5 px-3 py-2 w-full rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search user by full name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent border-none text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none"
            />
          </div>

          <div className="w-full sm:w-48">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-slate-800 dark:text-slate-100"
            >
              <option value="">All Roles</option>
              <option value="candidate">Candidates</option>
              <option value="recruiter">Recruiters</option>
              <option value="admin">Administrators</option>
            </select>
          </div>

          <Button type="submit" size="sm" className="w-full sm:w-auto px-6">
            Search
          </Button>
        </form>
      </Card>

      {/* Users Table */}
      <Card className="p-6">
        {isLoading ? (
          <div className="py-20 flex justify-center">
            <Spinner size="lg" />
          </div>
        ) : users.length === 0 ? (
          <p className="text-center py-10 text-xs text-slate-400">No users found matching query.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 px-3">User</th>
                  <th className="py-2.5 px-3">Role</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Email Verified</th>
                  <th className="py-2.5 px-3">Joined Date</th>
                  <th className="py-2.5 px-3 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50">
                    <td className="py-3 px-3 font-semibold text-slate-900 dark:text-white flex items-center gap-2.5">
                      {u.avatar ? (
                        <img
                          src={u.avatar}
                          alt=""
                          className="w-7 h-7 rounded-full object-cover border border-slate-200"
                        />
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center font-bold text-[11px]">
                          {u.name?.charAt(0) || 'U'}
                        </div>
                      )}
                      <div>
                        <p>{u.name}</p>
                        <p className="text-[10px] text-slate-400 font-normal">{u.email}</p>
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <Badge variant={u.role === 'admin' ? 'purple' : u.role === 'recruiter' ? 'info' : 'primary'}>
                        {u.role}
                      </Badge>
                    </td>

                    <td className="py-3 px-3">
                      <Badge variant={u.isSuspended ? 'danger' : 'success'}>
                        {u.isSuspended ? 'Suspended' : 'Active'}
                      </Badge>
                    </td>

                    <td className="py-3 px-3">
                      {u.isEmailVerified ? (
                        <span className="text-emerald-600 flex items-center gap-1 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                        </span>
                      ) : (
                        <span className="text-slate-400 font-medium">Unverified</span>
                      )}
                    </td>

                    <td className="py-3 px-3 text-slate-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>

                    <td className="py-3 px-3 text-right">
                      {u.role !== 'admin' && (
                        <Button
                          variant={u.isSuspended ? 'success' : 'danger'}
                          size="sm"
                          className="text-[11px] py-1"
                          onClick={() => {
                            setSelectedUser(u);
                            setSuspensionReason(u.suspensionReason || '');
                          }}
                        >
                          {u.isSuspended ? 'Reactivate' : 'Suspend'}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Suspend / Reactivate Modal */}
      <Modal
        isOpen={!!selectedUser}
        onClose={() => setSelectedUser(null)}
        title={selectedUser?.isSuspended ? 'Reactivate Account' : 'Suspend User Account'}
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {selectedUser?.isSuspended
              ? `Reactivating ${selectedUser?.name} (${selectedUser?.email}) will restore full platform login and application capabilities.`
              : `Suspending ${selectedUser?.name} (${selectedUser?.email}) will immediately revoke session access and prevent further job actions.`}
          </p>

          {!selectedUser?.isSuspended && (
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Reason for Suspension
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Terms of service violation, reported spam..."
                value={suspensionReason}
                onChange={(e) => setSuspensionReason(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-slate-800 dark:text-slate-100"
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setSelectedUser(null)}>
              Cancel
            </Button>
            <Button
              variant={selectedUser?.isSuspended ? 'success' : 'danger'}
              size="sm"
              isLoading={isSubmitting}
              onClick={handleToggleSuspension}
            >
              {selectedUser?.isSuspended ? 'Confirm Reactivation' : 'Confirm Suspension'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
