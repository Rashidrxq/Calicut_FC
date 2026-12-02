import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { Module } from '../model';
import { structuredApi } from '../services/api';
import { MediaField } from './MediaField';
import { Button } from './ui/Button';
import { Field } from './ui/Field';
import { Modal } from './ui/Modal';

interface ModuleEditorProps {
  module: Module;
  record: Record<string, unknown> | null;
  onDismiss: () => void;
  onSaved: () => void;
}

export function ModuleEditor({ module, record, onDismiss, onSaved }: ModuleEditorProps) {
  const isNew = !record?.id;
  const [form, setForm] = useState<Record<string, unknown>>(() => ({
    status: 'DRAFT',
    ...(record ?? {}),
  }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fixtures, setFixtures] = useState<Array<{ id: string; opponent: string; stage: string }>>([]);

  useEffect(() => {
    if (module !== 'Tickets') return;
    structuredApi.listRaw('Fixtures & results').then((rows) => {
      setFixtures(rows.map((r) => ({ id: String(r.id), opponent: String(r.opponent ?? ''), stage: String(r.stage ?? '') })));
    }).catch(() => undefined);
  }, [module]);

  const str = (k: string, fallback = '') => (typeof form[k] === 'string' ? (form[k] as string) : fallback);
  const num = (k: string, fallback = '') => (form[k] !== undefined && form[k] !== null ? String(form[k]) : fallback);
  const set = (k: string, v: unknown) => setForm((prev) => ({ ...prev, [k]: v }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const payload = buildPayload(module, form);
      await structuredApi.saveRaw(module, isNew ? null : String(record?.id), payload);
      onSaved();
    } catch {
      setError('Unable to save record. Check required fields.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title={`${isNew ? 'Add' : 'Edit'} ${module}`} onDismiss={onDismiss}>
      <form className="cms-modal-card" onSubmit={submit}>
        <div className="cms-modal-head">
          <h2>{isNew ? `Add ${module}` : `Edit ${module}`}</h2>
          <button type="button" aria-label="Close modal" className="cms-modal-close" onClick={onDismiss}>
            <X size={18} />
          </button>
        </div>

        <div className="cms-modal-body">
          {module === 'Squad & staff' && (
            <>
              <Field label="Name"><input required value={str('name')} onChange={(e) => set('name', e.target.value)} /></Field>
              <div className="cms-modal-row2">
                <Field label="Squad Number"><input type="number" min={0} required value={num('number', '0')} onChange={(e) => set('number', Number(e.target.value))} /></Field>
                <Field label="Position">
                  <select value={str('position', 'MID')} onChange={(e) => set('position', e.target.value)}>
                    {['GK', 'DEF', 'MID', 'FWD', 'COACH'].map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </Field>
              </div>
              <Field label="Country"><input required value={str('country', 'IND')} onChange={(e) => set('country', e.target.value)} /></Field>
              <MediaField
                label="Player Photo"
                folder="players"
                value={str('photo')}
                previewUrl={str('photoUrl')}
                onChange={(val, url) => { set('photo', val); set('photoUrl', url ?? val); }}
              />
            </>
          )}

          {module === 'News & editorial' && (
            <>
              <Field label="Title"><input required value={str('title')} onChange={(e) => set('title', e.target.value)} /></Field>
              <Field label="Category"><input required value={str('category', 'Club News')} onChange={(e) => set('category', e.target.value)} /></Field>
              <Field label="Summary"><textarea required rows={2} value={str('summary')} onChange={(e) => set('summary', e.target.value)} /></Field>
              <Field label="Full Article Body"><textarea rows={5} value={str('body')} onChange={(e) => set('body', e.target.value)} /></Field>
              <MediaField
                label="Cover Image"
                folder="news"
                value={str('coverImage')}
                previewUrl={str('coverImageUrl')}
                onChange={(val, url) => { set('coverImage', val); set('coverImageUrl', url ?? val); }}
              />
            </>
          )}

          {module === 'Fixtures & results' && (
            <>
              <Field label="Opponent"><input required value={str('opponent')} onChange={(e) => set('opponent', e.target.value)} /></Field>
              <div className="cms-modal-row2">
                <Field label="Competition"><input value={str('competition', 'Super League Kerala')} onChange={(e) => set('competition', e.target.value)} /></Field>
                <Field label="Stage"><input value={str('stage', 'League Stage')} onChange={(e) => set('stage', e.target.value)} /></Field>
              </div>
              <Field label="Venue"><input value={str('venue', 'EMS Corporation Stadium, Kozhikode')} onChange={(e) => set('venue', e.target.value)} /></Field>
              <div className="cms-modal-row3">
                <Field label="Match Status">
                  <select value={str('matchStatus', 'SCHEDULED')} onChange={(e) => set('matchStatus', e.target.value)}>
                    {['SCHEDULED', 'LIVE', 'COMPLETED', 'POSTPONED'].map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </Field>
                <Field label="Calicut Score"><input type="number" min={0} value={num('clubScore')} onChange={(e) => set('clubScore', e.target.value === '' ? null : Number(e.target.value))} /></Field>
                <Field label="Opponent Score"><input type="number" min={0} value={num('opponentScore')} onChange={(e) => set('opponentScore', e.target.value === '' ? null : Number(e.target.value))} /></Field>
              </div>
              <MediaField
                label="Opponent Crest"
                folder="fixtures"
                value={str('opponentCrest')}
                previewUrl={str('opponentCrestUrl')}
                onChange={(val, url) => { set('opponentCrest', val); set('opponentCrestUrl', url ?? val); }}
              />
            </>
          )}

          {module === 'Honours' && (
            <>
              <Field label="Honour / Trophy"><input required value={str('honour')} onChange={(e) => set('honour', e.target.value)} /></Field>
              <div className="cms-modal-row2">
                <Field label="Season"><input type="number" required value={num('season', '1')} onChange={(e) => set('season', Number(e.target.value))} /></Field>
                <Field label="Year"><input type="number" required value={num('year', String(new Date().getFullYear()))} onChange={(e) => set('year', Number(e.target.value))} /></Field>
              </div>
              <Field label="Summary"><textarea rows={3} value={str('summary')} onChange={(e) => set('summary', e.target.value)} /></Field>
            </>
          )}

          {module === 'Moments & TV' && (
            <>
              <Field label="Title"><input required value={str('title')} onChange={(e) => set('title', e.target.value)} /></Field>
              <Field label="Kind">
                <select value={str('kind', 'VIDEO')} onChange={(e) => set('kind', e.target.value)}>
                  {['VIDEO', 'PHOTO', 'HIGHLIGHT'].map((k) => <option key={k} value={k}>{k}</option>)}
                </select>
              </Field>
              <MediaField
                label="Uploaded Video / Photo"
                folder="moments"
                value={str('mediaUrl')}
                previewUrl={str('resolvedMediaUrl')}
                onChange={(val, url) => { set('mediaUrl', val); set('resolvedMediaUrl', url ?? val); }}
              />
              <Field label="Or External URL (YouTube / Instagram)"><input value={str('externalUrl')} onChange={(e) => set('externalUrl', e.target.value)} /></Field>
            </>
          )}

          {module === 'Sponsors' && (
            <>
              <Field label="Sponsor Name"><input required value={str('name')} onChange={(e) => set('name', e.target.value)} /></Field>
              <div className="cms-modal-row2">
                <Field label="Tier"><input required value={str('tier', 'Partner')} onChange={(e) => set('tier', e.target.value)} /></Field>
                <Field label="Season Year"><input type="number" required value={num('season', String(new Date().getFullYear()))} onChange={(e) => set('season', Number(e.target.value))} /></Field>
              </div>
              <Field label="Website URL"><input value={str('websiteUrl')} onChange={(e) => set('websiteUrl', e.target.value)} /></Field>
              <MediaField
                label="Sponsor Logo"
                folder="sponsors"
                value={str('logoUrl')}
                previewUrl={str('resolvedLogoUrl')}
                onChange={(val, url) => { set('logoUrl', val); set('resolvedLogoUrl', url ?? val); }}
              />
            </>
          )}

          {module === 'Tickets' && (
            <>
              <Field label="Fixture">
                <select required value={str('fixtureId', fixtures[0]?.id ?? '')} onChange={(e) => set('fixtureId', e.target.value)}>
                  <option value="">Select fixture…</option>
                  {fixtures.map((f) => <option key={f.id} value={f.id}>{f.opponent} · {f.stage}</option>)}
                </select>
              </Field>
              <Field label="Stand Name"><input required placeholder="e.g. East Stand / Beacons" value={str('standName')} onChange={(e) => set('standName', e.target.value)} /></Field>
              <div className="cms-modal-row2">
                <Field label="Price (INR)"><input type="number" min={0} required value={num('priceInr', '250')} onChange={(e) => set('priceInr', Number(e.target.value))} /></Field>
                <Field label="Capacity"><input type="number" min={1} required value={num('capacity', '500')} onChange={(e) => set('capacity', Number(e.target.value))} /></Field>
              </div>
            </>
          )}

          {module === 'Voting & polls' && (
            <>
              <Field label="Poll Question"><input required value={str('question')} onChange={(e) => set('question', e.target.value)} /></Field>
              <Field label="Description"><textarea rows={2} value={str('description')} onChange={(e) => set('description', e.target.value)} /></Field>
              {isNew && (
                <Field label="Options (one per line)">
                  <textarea
                    required
                    rows={4}
                    placeholder={'Maximiliano Urruti\nFederico Boasso\nLéo David'}
                    value={str('optionsText')}
                    onChange={(e) => set('optionsText', e.target.value)}
                  />
                </Field>
              )}
            </>
          )}

          {module === 'Club store' && (
            <>
              <Field label="Product Name"><input required value={str('name')} onChange={(e) => set('name', e.target.value)} /></Field>
              <div className="cms-modal-row2">
                <Field label="Category"><input required value={str('category', 'Kits')} onChange={(e) => set('category', e.target.value)} /></Field>
                <Field label="Price (INR)"><input type="number" min={0} required value={num('priceInr', '999')} onChange={(e) => set('priceInr', Number(e.target.value))} /></Field>
              </div>
              <Field label="Description"><textarea rows={3} value={str('description')} onChange={(e) => set('description', e.target.value)} /></Field>
              <MediaField
                label="Product Image"
                folder="store"
                value={str('imageUrl')}
                previewUrl={str('resolvedImageUrl')}
                onChange={(val, url) => { set('imageUrl', val); set('resolvedImageUrl', url ?? val); }}
              />
            </>
          )}

          <Field label="Publication Status">
            <select value={str('status', 'DRAFT')} onChange={(e) => set('status', e.target.value)}>
              <option value="DRAFT">Draft</option>
              <option value="PUBLISHED">Published</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </Field>

          {error && <p role="alert">{error}</p>}
        </div>

        <div className="cms-modal-foot">
          <Button type="button" onClick={onDismiss}>Cancel</Button>
          <Button variant="primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</Button>
        </div>
      </form>
    </Modal>
  );
}

function buildPayload(module: Module, form: Record<string, unknown>): Record<string, unknown> {
  const status = form.status ?? 'DRAFT';
  if (module === 'Squad & staff') {
    return { name: form.name, number: Number(form.number ?? 0), position: form.position || 'MID', country: form.country || 'IND', photo: form.photo || null, status };
  }
  if (module === 'News & editorial') {
    return { title: form.title, category: form.category || 'Club News', summary: form.summary, body: form.body || form.summary, coverImage: form.coverImage || null, status };
  }
  if (module === 'Fixtures & results') {
    return {
      opponent: form.opponent,
      competition: form.competition || 'Super League Kerala',
      stage: form.stage || 'League Stage',
      venue: form.venue || 'EMS Corporation Stadium, Kozhikode',
      matchStatus: form.matchStatus || 'SCHEDULED',
      clubScore: form.clubScore ?? null,
      opponentScore: form.opponentScore ?? null,
      opponentCrest: form.opponentCrest || null,
      status,
    };
  }
  if (module === 'Honours') {
    return { honour: form.honour, season: Number(form.season ?? 1), year: Number(form.year ?? new Date().getFullYear()), summary: form.summary || null, status };
  }
  if (module === 'Moments & TV') {
    return { title: form.title, kind: form.kind || 'VIDEO', mediaUrl: form.mediaUrl || null, externalUrl: form.externalUrl || null, status };
  }
  if (module === 'Sponsors') {
    return { name: form.name, tier: form.tier || 'Partner', season: Number(form.season ?? new Date().getFullYear()), websiteUrl: form.websiteUrl || null, logoUrl: form.logoUrl || null, status };
  }
  if (module === 'Tickets') {
    return { fixtureId: form.fixtureId, standName: form.standName, priceInr: Number(form.priceInr ?? 250), capacity: Number(form.capacity ?? 500), status };
  }
  if (module === 'Voting & polls') {
    const options = typeof form.optionsText === 'string'
      ? form.optionsText.split('\n').map((s) => s.trim()).filter(Boolean)
      : undefined;
    return { question: form.question, description: form.description || null, ...(options ? { options } : {}), status };
  }
  return { name: form.name, category: form.category || 'Kits', priceInr: Number(form.priceInr ?? 999), description: form.description || null, imageUrl: form.imageUrl || null, status };
}
