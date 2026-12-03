import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { apiJson } from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Field } from '../../components/ui/Field';

interface FixtureRow {
  id: string;
  slug: string;
  opponent: string;
  stage: string;
  matchStatus: string;
  clubScore: number | null;
  opponentScore: number | null;
}

interface EventRow {
  id: string;
  minute: number;
  type: string;
  playerName: string;
  detail: string | null;
  isClub: boolean;
}

export function MatchCentreAdmin() {
  const [fixtures, setFixtures] = useState<FixtureRow[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [events, setEvents] = useState<EventRow[]>([]);
  const [minute, setMinute] = useState('45');
  const [type, setType] = useState('GOAL');
  const [playerName, setPlayerName] = useState('');
  const [detail, setDetail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiJson<FixtureRow[]>('/fixtures')
      .then((rows) => {
        setFixtures(rows);
        if (rows[0]) setSelectedId(rows[0].id);
      })
      .catch(() => setError('Unable to load fixtures.'));
  }, []);

  const current = fixtures.find((f) => f.id === selectedId);

  useEffect(() => {
    if (!current?.slug) {
      setEvents([]);
      return;
    }
    fetch(`/api/v1/public/fixtures/${encodeURIComponent(current.slug)}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => setEvents(Array.isArray(data?.events) ? data.events : []))
      .catch(() => setEvents([]));
  }, [current?.slug]);

  async function addEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId || busy) return;
    setBusy(true);
    setError('');
    try {
      const created = await apiJson<EventRow>(`/fixtures/${encodeURIComponent(selectedId)}/events`, {
        method: 'POST',
        body: JSON.stringify({
          minute: Number(minute),
          type,
          playerName: playerName.trim(),
          detail: detail.trim() || null,
          isClub: true,
        }),
      });
      setEvents((prev) => [...prev, created].sort((a, b) => a.minute - b.minute));
      setPlayerName('');
      setDetail('');
    } catch {
      setError('Unable to add match event.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel" style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2>Match Centre Timeline</h2>
          <p>Select a fixture to record goals, assists, cards, and substitutions.</p>
        </div>
        <select
          aria-label="Select fixture"
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          style={{ width: 'auto', minWidth: 260 }}
        >
          {fixtures.map((f) => (
            <option key={f.id} value={f.id}>
              vs {f.opponent} · {f.stage} ({f.matchStatus})
            </option>
          ))}
        </select>
      </div>

      {error && <p role="alert">{error}</p>}

      <form onSubmit={addEvent} style={{ display: 'grid', gridTemplateColumns: '90px 150px 1fr 1fr auto', gap: 10, alignItems: 'end' }}>
        <Field label="Minute"><input type="number" min={0} max={130} required value={minute} onChange={(e) => setMinute(e.target.value)} /></Field>
        <Field label="Event">
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {['GOAL', 'ASSIST', 'YELLOW_CARD', 'RED_CARD', 'SUBSTITUTION'].map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </Field>
        <Field label="Player Name"><input required value={playerName} onChange={(e) => setPlayerName(e.target.value)} /></Field>
        <Field label="Detail (optional)"><input value={detail} onChange={(e) => setDetail(e.target.value)} /></Field>
        <Button variant="primary" disabled={busy || !selectedId}>
          <Plus size={15} /> Add
        </Button>
      </form>

      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>Min</th>
              <th>Type</th>
              <th>Player</th>
              <th>Detail</th>
            </tr>
          </thead>
          <tbody>
            {events.length === 0 ? (
              <tr><td colSpan={4}>No match events recorded for this fixture yet.</td></tr>
            ) : (
              events.map((ev) => (
                <tr key={ev.id}>
                  <td><strong>{ev.minute}&apos;</strong></td>
                  <td><span className="status">{ev.type}</span></td>
                  <td>{ev.playerName}</td>
                  <td>{ev.detail || '—'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
