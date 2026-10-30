'use client';

import { useEffect, useState } from 'react';
import {
  cardClass,
  dangerButtonClass,
  ErrorBanner,
  inputClass,
  labelClass,
  PageHeader,
  primaryButtonClass,
  secondaryButtonClass,
} from '@/components/admin/ui';
import { ApiError } from '@/lib/api-client';
import {
  createUser,
  deleteUser,
  listUsers,
  updateUser,
  type AdminUser,
  type UserRole,
  type UserStatus,
} from '@/lib/admin-api';
import { useAuth } from '@/components/admin/AuthProvider';

interface FormState {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  status: UserStatus;
}

const EMPTY_FORM: FormState = {
  name: '',
  email: '',
  password: '',
  role: 'BLOGGER',
  status: 'ACTIVE',
};

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);
  const reload = () => setReloadToken((token) => token + 1);

  useEffect(() => {
    let cancelled = false;

    listUsers()
      .then((result) => {
        if (cancelled) return;
        setUsers(result);
        setError(null);
        setLoading(false);
      })
      .catch((cause: unknown) => {
        if (cancelled) return;
        setError(messageOf(cause));
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  function startEdit(user: AdminUser) {
    setEditingId(user.id);
    setForm({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      status: user.status,
    });
    setError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      if (editingId) {
        const payload: Parameters<typeof updateUser>[1] = {
          name: form.name.trim(),
          email: form.email.trim(),
          role: form.role,
          status: form.status,
        };
        if (form.password.trim()) {
          payload.password = form.password;
        }
        await updateUser(editingId, payload);
      } else {
        if (form.password.length < 8) {
          setError('Password must be at least 8 characters.');
          setSaving(false);
          return;
        }
        await createUser({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role,
        });
      }
      cancelEdit();
      reload();
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(user: AdminUser) {
    if (user.id === currentUser.id) {
      setError('You cannot delete your own account.');
      return;
    }
    if (!window.confirm(`Delete the user “${user.name}”?`)) {
      return;
    }

    try {
      await deleteUser(user.id);
      if (editingId === user.id) cancelEdit();
      reload();
    } catch (cause) {
      setError(messageOf(cause));
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Super Admins manage accounts. The last active Super Admin cannot be removed."
      />

      <ErrorBanner message={error} />

      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className={`${cardClass} overflow-hidden`}>
          {loading ? (
            <p className="p-6 text-sm text-slate-500 dark:text-slate-400">
              Loading…
            </p>
          ) : users.length === 0 ? (
            <p className="p-6 text-sm text-slate-500 dark:text-slate-400">
              No users yet.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Role</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-slate-100 last:border-0 dark:border-slate-800"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {user.name}
                        {user.id === currentUser.id && (
                          <span className="ml-2 text-xs font-normal text-slate-400">
                            you
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {user.email}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                      {user.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Blogger'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill status={user.status} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(user)}
                          className={secondaryButtonClass}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(user)}
                          disabled={user.id === currentUser.id}
                          className={dangerButtonClass}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <form onSubmit={handleSubmit} className={`${cardClass} space-y-4 p-5`}>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {editingId ? 'Edit user' : 'New user'}
          </h2>

          <div>
            <label className={labelClass} htmlFor="user-name">
              Name
            </label>
            <input
              id="user-name"
              className={inputClass}
              value={form.name}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
              required
              maxLength={255}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="user-email">
              Email
            </label>
            <input
              id="user-email"
              type="email"
              className={inputClass}
              value={form.email}
              onChange={(event) =>
                setForm({ ...form, email: event.target.value })
              }
              required
              maxLength={255}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="user-password">
              Password
              {editingId && (
                <span className="ml-1 font-normal text-slate-400">
                  (leave blank to keep)
                </span>
              )}
            </label>
            <input
              id="user-password"
              type="password"
              className={inputClass}
              value={form.password}
              onChange={(event) =>
                setForm({ ...form, password: event.target.value })
              }
              required={!editingId}
              minLength={editingId ? undefined : 8}
              autoComplete="new-password"
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="user-role">
              Role
            </label>
            <select
              id="user-role"
              className={inputClass}
              value={form.role}
              onChange={(event) =>
                setForm({ ...form, role: event.target.value as UserRole })
              }
            >
              <option value="BLOGGER">Blogger</option>
              <option value="SUPER_ADMIN">Super Admin</option>
            </select>
          </div>

          {editingId && (
            <div>
              <label className={labelClass} htmlFor="user-status">
                Status
              </label>
              <select
                id="user-status"
                className={inputClass}
                value={form.status}
                onChange={(event) =>
                  setForm({
                    ...form,
                    status: event.target.value as UserStatus,
                  })
                }
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className={primaryButtonClass}
            >
              {saving ? 'Saving…' : editingId ? 'Save changes' : 'Create'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className={secondaryButtonClass}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: UserStatus }) {
  const active = status === 'ACTIVE';
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
        active
          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
      }`}
    >
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}

function messageOf(cause: unknown): string {
  if (cause instanceof ApiError) {
    return cause.message;
  }
  return 'Something went wrong. Please try again.';
}
