import { useState } from 'react';
import { Image as ImageIcon, Upload, X } from 'lucide-react';
import { mediaApi, type MediaAssetItem } from '../services/api';

interface MediaFieldProps {
  label: string;
  value: string;
  previewUrl?: string | null;
  folder: string;
  accept?: string;
  onChange: (value: string, previewUrl?: string) => void;
}

export function MediaField({
  label,
  value,
  previewUrl,
  folder,
  accept = 'image/*,video/*,.pdf',
  onChange,
}: MediaFieldProps) {
  const [busy, setBusy] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [showAllFolders, setShowAllFolders] = useState(false);
  const [assets, setAssets] = useState<MediaAssetItem[]>([]);
  const [error, setError] = useState('');

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError('');
    try {
      const created = await mediaApi.upload(file, folder);
      setAssets((prev) => [created, ...prev]);
      onChange(created.url, created.url);
    } catch {
      setError('Upload failed');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  }

  async function togglePicker() {
    const next = !pickerOpen;
    setPickerOpen(next);
    if (next && assets.length === 0) {
      try {
        setAssets(await mediaApi.list());
      } catch {
        setError('Unable to load media library');
      }
    }
  }

  const displayUrl = previewUrl || (value.startsWith('http') || value.startsWith('/') ? value : '');
  const visibleAssets = showAllFolders
    ? assets
    : assets.filter((a) => a.folder === folder || a.folder === 'general');

  return (
    <div className="cms-media-box">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ds-muted)' }}>{label}</span>
        {value && (
          <button type="button" onClick={() => onChange('', '')} style={{ fontSize: 11, padding: '4px 8px', minHeight: 26 }}>
            <X size={12} /> Remove
          </button>
        )}
      </div>

      <div className="cms-media-actions">
        {displayUrl && (
          <img
            src={displayUrl}
            alt={label}
            style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--ds-border)', flexShrink: 0 }}
          />
        )}
        <label
          className="primary"
          style={{
            margin: 0,
            cursor: busy ? 'wait' : 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '8px 12px',
            borderRadius: 9,
            fontSize: 12,
          }}
        >
          <Upload size={14} />
          <span>{busy ? 'Uploading…' : 'Upload file'}</span>
          <input type="file" accept={accept} disabled={busy} onChange={handleUpload} style={{ display: 'none' }} />
        </label>
        <button type="button" onClick={() => void togglePicker()} style={{ fontSize: 12 }}>
          <ImageIcon size={14} /> {pickerOpen ? 'Close library' : 'Choose from library'}
        </button>
      </div>

      <input
        type="text"
        aria-label={`${label} URL`}
        placeholder="Media URL (auto-filled on upload or pick)"
        value={value}
        onChange={(e) => onChange(e.target.value, e.target.value)}
        style={{ fontSize: 12 }}
      />

      {error && <small role="alert">{error}</small>}

      {pickerOpen && (
        <div className="cms-media-picker">
          <div className="cms-media-picker-head">
            <span>
              {showAllFolders ? 'All media' : `Folder: ${folder}`} ({visibleAssets.length})
            </span>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => setShowAllFolders((v) => !v)}
                style={{ fontSize: 11, padding: '4px 8px', minHeight: 26 }}
              >
                {showAllFolders ? `Filter: ${folder}` : 'Show all'}
              </button>
              <button
                type="button"
                aria-label="Close media library"
                onClick={() => setPickerOpen(false)}
                className="cms-modal-close"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          <div className="cms-media-grid">
            {visibleAssets.length === 0 ? (
              <small style={{ gridColumn: '1 / -1', padding: 8 }}>No media in this folder yet.</small>
            ) : (
              visibleAssets.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  className="cms-media-tile"
                  onClick={() => {
                    onChange(asset.url, asset.url);
                    setPickerOpen(false);
                  }}
                >
                  {asset.kind === 'image' ? (
                    <img src={asset.url} alt={asset.originalName} />
                  ) : (
                    <div
                      style={{
                        width: '100%',
                        aspectRatio: '1 / 1',
                        display: 'grid',
                        placeItems: 'center',
                        background: 'var(--ds-panel)',
                        borderRadius: 6,
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      {asset.kind.toUpperCase()}
                    </div>
                  )}
                  <span>{asset.originalName}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
