import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { Module } from '../../model';
import { settingsApi, type SiteSettingItem } from '../../services/api';
import { MediaField } from '../../components/MediaField';
import { Button } from '../../components/ui/Button';
import { Field } from '../../components/ui/Field';

const MODULE_SETTING_KEY: Partial<Record<Module, { key: string; title: string; hint: string }>> = {
  'Club information': {
    key: 'club-info',
    title: 'Club Information & Sections',
    hint: 'Manage club identity, stadium details, crest, and about-club sections.',
  },
  'Homepage': {
    key: 'homepage',
    title: 'Homepage Content & Campaign Copy',
    hint: 'Manage hero headlines, home-shirt campaign copy, and featured calls to action.',
  },
  'SEO': {
    key: 'seo',
    title: 'SEO & Social Metadata',
    hint: 'Manage site title and meta description defaults.',
  },
  'Supporters': {
    key: 'supporters',
    title: 'Supporters & Beacons Guide',
    hint: 'Manage Beacons supporter group copy and EMS matchday stand guide images.',
  },
};

interface ClubSection {
  path: string;
  label: string;
  description: string;
}

export function SiteSettingsEditor({ module }: { module: Module }) {
  const meta = MODULE_SETTING_KEY[module];
  const [data, setData] = useState<Record<string, unknown>>({});
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!meta) return;
    let active = true;
    setLoading(true);
    setNotice('');
    setError('');
    settingsApi
      .list()
      .then((rows: SiteSettingItem[]) => {
        if (!active) return;
        const found = rows.find((r) => r.key === meta.key);
        setData((found?.value as Record<string, unknown>) ?? {});
        setDescription(found?.description ?? meta.hint);
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setError('Unable to load settings.');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [meta]);

  if (!meta) return null;

  const str = (k: string) => (typeof data[k] === 'string' ? (data[k] as string) : '');
  const set = (k: string, v: unknown) => setData((prev) => ({ ...prev, [k]: v }));

  const sections: ClubSection[] = Array.isArray(data.sections)
    ? (data.sections as ClubSection[])
    : [];
  const standImages = (data.standImages as Record<string, string> | undefined) ?? {};

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!meta || busy) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await settingsApi.upsert(meta.key, data, description);
      setNotice('Saved to database.');
    } catch {
      setError('Unable to save settings.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel" style={{ display: 'grid', gap: 16 }}>
      <div>
        <h2>{meta.title}</h2>
        <p>{meta.hint}</p>
      </div>

      {loading ? (
        <p>Loading…</p>
      ) : (
        <form onSubmit={save} style={{ display: 'grid', gap: 14 }}>
          {module === 'Club information' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                <Field label="Club Name"><input value={str('clubName')} onChange={(e) => set('clubName', e.target.value)} /></Field>
                <Field label="Short Name"><input value={str('shortName')} onChange={(e) => set('shortName', e.target.value)} /></Field>
                <Field label="City"><input value={str('city')} onChange={(e) => set('city', e.target.value)} /></Field>
                <Field label="Home Stadium"><input value={str('stadium')} onChange={(e) => set('stadium', e.target.value)} /></Field>
              </div>

              <MediaField
                label="Club Crest"
                folder="general"
                value={str('crestUrl')}
                previewUrl={str('crestUrl')}
                onChange={(val) => set('crestUrl', val)}
              />

              <div style={{ display: 'grid', gap: 10, marginTop: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <strong style={{ fontSize: 13 }}>Club Page Sections</strong>
                  <Button
                    type="button"
                    onClick={() =>
                      set('sections', [...sections, { path: 'club/new', label: '', description: '' }])
                    }
                  >
                    <Plus size={14} /> Add section
                  </Button>
                </div>
                {sections.map((sec, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'grid',
                      gap: 8,
                      padding: 12,
                      border: '1px solid var(--ds-border)',
                      borderRadius: 12,
                      background: 'var(--ds-bg)',
                    }}
                  >
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8, alignItems: 'end' }}>
                      <Field label="Section Label">
                        <input
                          value={sec.label ?? ''}
                          onChange={(e) => {
                            const next = [...sections];
                            next[idx] = { ...sec, label: e.target.value };
                            set('sections', next);
                          }}
                        />
                      </Field>
                      <Field label="Route Path">
                        <input
                          value={sec.path ?? ''}
                          onChange={(e) => {
                            const next = [...sections];
                            next[idx] = { ...sec, path: e.target.value };
                            set('sections', next);
                          }}
                        />
                      </Field>
                      <Button
                        type="button"
                        title="Remove section"
                        onClick={() => set('sections', sections.filter((_, i) => i !== idx))}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                    <Field label="Description">
                      <input
                        value={sec.description ?? ''}
                        onChange={(e) => {
                          const next = [...sections];
                          next[idx] = { ...sec, description: e.target.value };
                          set('sections', next);
                        }}
                      />
                    </Field>
                  </div>
                ))}
              </div>
            </>
          )}

          {module === 'Homepage' && (
            <>
              <Field label="Hero Eyebrow"><input value={str('heroEyebrow')} onChange={(e) => set('heroEyebrow', e.target.value)} /></Field>
              <Field label="Hero Headline"><input value={str('heroHeadline')} onChange={(e) => set('heroHeadline', e.target.value)} /></Field>
              <Field label="Hero Subheadline"><textarea rows={2} value={str('heroSubheadline')} onChange={(e) => set('heroSubheadline', e.target.value)} /></Field>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                <Field label="Campaign Title"><input value={str('campaignTitle')} onChange={(e) => set('campaignTitle', e.target.value)} /></Field>
                <Field label="Campaign Subtitle"><input value={str('campaignSubtitle')} onChange={(e) => set('campaignSubtitle', e.target.value)} /></Field>
              </div>
              <h3>Opening announcement</h3>
              <Field label="Show a featured story on the homepage"><input type="checkbox" checked={data.announcementEnabled === true} onChange={(e) => set('announcementEnabled', e.target.checked)} /></Field>
              <Field label="Announcement title"><input maxLength={100} value={str('announcementTitle')} onChange={(e) => set('announcementTitle', e.target.value)} /></Field>
              <Field label="Announcement summary"><textarea rows={2} maxLength={200} value={str('announcementSummary')} onChange={(e) => set('announcementSummary', e.target.value)} /></Field>
              <Field label="Story path (for example, /news/match-report)"><input value={str('announcementHref')} onChange={(e) => set('announcementHref', e.target.value)} /></Field>
              <Field label="Announcement image URL"><input value={str('announcementImage')} onChange={(e) => set('announcementImage', e.target.value)} /></Field>
              <Field label="Image description"><input value={str('announcementImageAlt')} onChange={(e) => set('announcementImageAlt', e.target.value)} /></Field>
              <Field label="Image credit text"><input value={str('announcementImageCredit')} onChange={(e) => set('announcementImageCredit', e.target.value)} /></Field>
              <Field label="Image source URL"><input type="url" value={str('announcementImageSource')} onChange={(e) => set('announcementImageSource', e.target.value)} /></Field>
            </>
          )}

          {module === 'SEO' && (
            <>
              <Field label="Default Site Title"><input value={str('title')} onChange={(e) => set('title', e.target.value)} /></Field>
              <Field label="Meta Description"><textarea rows={3} value={str('description')} onChange={(e) => set('description', e.target.value)} /></Field>
            </>
          )}

          {module === 'Supporters' && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                <Field label="Supporter Group Name"><input value={str('supporterGroup')} onChange={(e) => set('supporterGroup', e.target.value)} /></Field>
                <Field label="Matchday Guide Title"><input value={str('standGuideTitle')} onChange={(e) => set('standGuideTitle', e.target.value)} /></Field>
              </div>
              <MediaField
                label="Aster Gallery Stand Image"
                folder="general"
                value={standImages.asterGallery ?? ''}
                previewUrl={standImages.asterGallery}
                onChange={(val) => set('standImages', { ...standImages, asterGallery: val })}
              />
              <MediaField
                label="Beacons Stand Image"
                folder="general"
                value={standImages.beacons ?? ''}
                previewUrl={standImages.beacons}
                onChange={(val) => set('standImages', { ...standImages, beacons: val })}
              />
              <MediaField
                label="Futurepoint Stand Image"
                folder="general"
                value={standImages.futurepoint ?? ''}
                previewUrl={standImages.futurepoint}
                onChange={(val) => set('standImages', { ...standImages, futurepoint: val })}
              />
            </>
          )}

          {notice && <p role="status">{notice}</p>}
          {error && <p role="alert">{error}</p>}
          <div>
            <Button variant="primary" disabled={busy}>
              {busy ? 'Saving…' : 'Save changes'}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
