import { useEffect, useState } from 'react';
import { Trash2, Upload, Copy, Check } from 'lucide-react';
import { mediaApi, type MediaAssetItem } from '../../services/api';

const FOLDERS = ['general', 'players', 'news', 'fixtures', 'sponsors', 'store', 'documents'];

export function MediaLibrary() {
  const [driver, setDriver] = useState<'local' | 'cloudinary' | 's3'>('local');
  const [items, setItems] = useState<MediaAssetItem[]>([]);
  const [folder, setFolder] = useState('general');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const load = async () => {
    try {
      const [cfg, list] = await Promise.all([mediaApi.config(), mediaApi.list()]);
      setDriver(cfg.driver);
      setItems(list);
      setError('');
    } catch {
      setError('Unable to load media library.');
    }
  };

  useEffect(() => {
    void load();
  }, []);

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const created = await mediaApi.upload(file, folder);
      setItems((prev) => [created, ...prev]);
    } catch {
      setError('Upload failed. Check file type/size or storage configuration.');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  }

  async function onDelete(id: string) {
    setBusy(true);
    try {
      await mediaApi.remove(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setError('Delete failed.');
    } finally {
      setBusy(false);
    }
  }

  async function onCopy(item: MediaAssetItem) {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <section className="panel" style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h2>Media Library</h2>
          <p>
            Active storage driver: <strong>{driver.toUpperCase()}</strong> · Supports images, videos (MP4/WebM/MOV), and documents (PDF/CSV/JSON).
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <select aria-label="Target folder" value={folder} onChange={(e) => setFolder(e.target.value)} style={{ width: 'auto' }}>
            {FOLDERS.map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
          <label className="primary" style={{ margin: 0, cursor: busy ? 'wait' : 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 10 }}>
            <Upload size={16} />
            <span>{busy ? 'Uploading…' : 'Upload file'}</span>
            <input type="file" accept="image/*,video/*,.pdf,.csv,.txt,.json" disabled={busy} onChange={onUpload} style={{ display: 'none' }} />
          </label>
        </div>
      </div>

      {error && <p role="alert">{error}</p>}

      <div className="tablewrap">
        <table>
          <thead>
            <tr>
              <th>Preview / File</th>
              <th>Kind</th>
              <th>Folder</th>
              <th>Driver</th>
              <th>Size</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={6}>No media uploaded yet.</td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {item.kind === 'image' && (
                        <img src={item.url} alt={item.originalName} style={{ width: 42, height: 42, objectFit: 'cover', borderRadius: 6 }} />
                      )}
                      <div>
                        <strong>{item.originalName}</strong>
                        <div style={{ fontSize: 11, opacity: 0.75 }}>{item.url}</div>
                      </div>
                    </div>
                  </td>
                  <td><span className="status">{item.kind}</span></td>
                  <td>{item.folder}</td>
                  <td>{item.driver}</td>
                  <td>{Math.max(1, Math.round(item.sizeBytes / 1024))} KB</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button type="button" onClick={() => void onCopy(item)} title="Copy URL">
                        {copiedId === item.id ? <Check size={15} /> : <Copy size={15} />}
                      </button>
                      <button type="button" disabled={busy} onClick={() => void onDelete(item.id)} title="Delete">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
