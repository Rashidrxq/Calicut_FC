import { useEffect, useState } from 'react';
import { Check, Copy, KeyRound, Plus, Shield, Trash2, UserCheck, UserX, X } from 'lucide-react';
import { apiJson } from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Field } from '../../components/ui/Field';
import { Modal } from '../../components/ui/Modal';

interface AdminItem {
  id: string;
  email: string;
  role: 'SUPER_ADMIN' | 'ADMIN' | 'EDITOR';
  disabled: boolean;
  hasPassword: boolean;
  hasPasskey: boolean;
  invitePending: boolean;
}

export function AdministratorsPage() {
  const [admins, setAdmins] = useState<AdminItem[]>([]);
  const [myRole, setMyRole] = useState<string>('ADMIN');
  const [myId, setMyId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'ADMIN' | 'EDITOR'>('ADMIN');
  const [issuedSecret, setIssuedSecret] = useState<{ label: string; code: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      const [session, list] = await Promise.all([
        apiJson<{ adminId?: string; role?: string }>('/auth/session'),
        apiJson<AdminItem[]>('/administrators'),
      ]);
      setMyId(session.adminId ?? '');
      setMyRole(session.role ?? 'ADMIN');
      setAdmins(list);
      setError('');
    } catch {
      setError('Unable to load administrators.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const isSuper = myRole === 'SUPER_ADMIN';

  async function submitInvite(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const res = await apiJson<{ admin: AdminItem; inviteCode: string }>('/administrators', {
        method: 'POST',
        body: JSON.stringify({ email: inviteEmail.trim(), role: inviteRole }),
      });
      setInviteOpen(false);
      setInviteEmail('');
      setIssuedSecret({ label: `Invitation code for ${res.admin.email} (valid 24h)`, code: res.inviteCode });
      await load();
    } catch {
      setError('Failed to invite administrator (email may already be enrolled).');
    } finally {
      setBusy(false);
    }
  }

  async function toggleDisable(item: AdminItem) {
    setBusy(true);
    try {
      await apiJson(`/administrators/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ disabled: !item.disabled }),
      });
      await load();
    } catch {
      setError('Unable to update administrator status.');
    } finally {
      setBusy(false);
    }
  }

  async function changeRole(item: AdminItem, role: 'ADMIN' | 'EDITOR') {
    setBusy(true);
    try {
      await apiJson(`/administrators/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      });
      await load();
    } catch {
      setError('Unable to change role.');
    } finally {
      setBusy(false);
    }
  }

  async function issueRecovery(item: AdminItem) {
    setBusy(true);
    try {
      const res = await apiJson<{ resetCode: string }>(`/administrators/${item.id}/recover`, { method: 'POST', body: '{}' });
      setIssuedSecret({ label: `Password recovery code for ${item.email} (valid 30m)`, code: res.resetCode });
    } catch {
      setError('Unable to generate recovery code.');
    } finally {
      setBusy(false);
    }
  }

  async function removeAdmin(item: AdminItem) {
    if (!confirm(`Delete administrator ${item.email}?`)) return;
    setBusy(true);
    try {
      await apiJson(`/administrators/${item.id}`, { method: 'DELETE' });
      await load();
    } catch {
      setError('Unable to delete administrator.');
    } finally {
      setBusy(false);
    }
  }

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <section className="panel" style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2>Administrators & Roles</h2>
          <p>
            Your role: <strong>{myRole}</strong> · Only <strong>SUPER_ADMIN</strong> can invite, change roles, disable, or delete accounts.
          </p>
        </div>
        {isSuper && (
          <Button variant="primary" onClick={() => setInviteOpen(true)}>
            <Plus size={16} /> Invite administrator
          </Button>
        )}
      </div>

      {issuedSecret && (
        <div
          role="status"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            padding: 12,
            borderRadius: 12,
            border: '1px solid var(--ds-accent)',
            background: 'var(--ds-selected)',
          }}
        >
          <div>
            <div style={{ fontSize: 12, fontWeight: 700 }}>{issuedSecret.label}</div>
            <code style={{ fontSize: 13 }}>{issuedSecret.code}</code>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <Button type="button" onClick={() => void copyCode(issuedSecret.code)}>
              {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copied' : 'Copy'}
            </Button>
            <Button type="button" onClick={() => setIssuedSecret(null)}>
              <X size={14} />
            </Button>
          </div>
        </div>
      )}

      {error && <p role="alert">{error}</p>}

      {loading ? (
        <p>Loading administrators…</p>
      ) : (
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                <th>Email</th>
                <th>Role</th>
                <th>Auth</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((item) => {
                const protectedSuper = item.role === 'SUPER_ADMIN';
                const authKinds = [
                  item.hasPassword ? 'Password' : null,
                  item.hasPasskey ? 'Passkey' : null,
                  item.invitePending ? 'Invite pending' : null,
                ]
                  .filter(Boolean)
                  .join(' · ') || 'Not enrolled';

                return (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.email}</strong>
                      {item.id === myId && <span style={{ marginLeft: 8, fontSize: 11, opacity: 0.7 }}>(You)</span>}
                    </td>
                    <td>
                      {isSuper && !protectedSuper ? (
                        <select
                          aria-label={`Role for ${item.email}`}
                          value={item.role}
                          disabled={busy}
                          onChange={(e) => void changeRole(item, e.target.value as 'ADMIN' | 'EDITOR')}
                          style={{ width: 'auto', padding: '6px 10px', fontSize: 12 }}
                        >
                          <option value="ADMIN">ADMIN</option>
                          <option value="EDITOR">EDITOR</option>
                        </select>
                      ) : (
                        <span className="status" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          {protectedSuper && <Shield size={12} />} {item.role}
                        </span>
                      )}
                    </td>
                    <td>{authKinds}</td>
                    <td>
                      <span className="status">{item.disabled ? 'Disabled' : 'Active'}</span>
                    </td>
                    <td>
                      {isSuper ? (
                        <div style={{ display: 'flex', gap: 6 }}>
                          {!item.disabled && (
                            <Button
                              type="button"
                              title="Issue password recovery code"
                              data-tip="Recovery code"
                              disabled={busy}
                              onClick={() => void issueRecovery(item)}
                            >
                              <KeyRound size={15} />
                            </Button>
                          )}
                          {!protectedSuper && item.id !== myId && (
                            <>
                              <Button
                                type="button"
                                title={item.disabled ? 'Enable account' : 'Disable account'}
                                data-tip={item.disabled ? 'Enable' : 'Disable'}
                                disabled={busy}
                                onClick={() => void toggleDisable(item)}
                              >
                                {item.disabled ? <UserCheck size={15} /> : <UserX size={15} />}
                              </Button>
                              <Button
                                type="button"
                                title="Delete administrator"
                                data-tip="Delete"
                                disabled={busy}
                                onClick={() => void removeAdmin(item)}
                              >
                                <Trash2 size={15} />
                              </Button>
                            </>
                          )}
                        </div>
                      ) : (
                        <span style={{ fontSize: 12, opacity: 0.7 }}>{protectedSuper ? 'Protected' : 'View only'}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {inviteOpen && (
        <Modal title="Invite administrator" onDismiss={() => setInviteOpen(false)}>
          <form className="cms-modal-card" onSubmit={submitInvite}>
            <div className="cms-modal-head">
              <h2>Invite administrator</h2>
              <button type="button" aria-label="Close modal" className="cms-modal-close" onClick={() => setInviteOpen(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="cms-modal-body">
              <Field label="Administrator Email">
                <input type="email" required value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} />
              </Field>
              <Field label="Role">
                <select value={inviteRole} onChange={(e) => setInviteRole(e.target.value as 'ADMIN' | 'EDITOR')}>
                  <option value="ADMIN">ADMIN (Full content & operations)</option>
                  <option value="EDITOR">EDITOR (Content editing)</option>
                </select>
              </Field>
            </div>
            <div className="cms-modal-foot">
              <Button type="button" onClick={() => setInviteOpen(false)}>Cancel</Button>
              <Button variant="primary" disabled={busy}>{busy ? 'Generating…' : 'Create invite'}</Button>
            </div>
          </form>
        </Modal>
      )}
    </section>
  );
}
