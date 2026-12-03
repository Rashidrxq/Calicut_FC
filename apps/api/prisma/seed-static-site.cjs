const { readFile } = require('node:fs/promises');
const { existsSync } = require('node:fs');
const { basename, extname, resolve } = require('node:path');
const { PrismaClient } = require('../dist/generated/prisma/client.js');
const { PrismaPg } = require('@prisma/adapter-pg');
const { storeMediaFile, resolveMediaUrl } = require('../dist/media/media.storage.js');

const ROOT = resolve(__dirname, '../../..');

const MIME_BY_EXT = {
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

function slugify(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'item';
}

async function ensureMedia(db, relPath, folder) {
  if (!relPath) return null;
  const fullPath = resolve(ROOT, relPath);
  if (!existsSync(fullPath)) return null;
  const originalName = basename(fullPath);
  const existing = await db.mediaAsset.findFirst({
    where: { folder, originalName, deletedAt: null },
  });
  if (existing) {
    return resolveMediaUrl(existing);
  }
  const buffer = await readFile(fullPath);
  const mimeType = MIME_BY_EXT[extname(fullPath).toLowerCase()] || 'application/octet-stream';
  const stored = await storeMediaFile({ buffer, originalName, mimeType, folder });
  const asset = await db.mediaAsset.create({
    data: {
      driver: stored.driver,
      key: stored.key,
      folder: stored.folder,
      originalName,
      mimeType,
      kind: stored.kind,
      sizeBytes: buffer.length,
      externalUrl: stored.externalUrl,
    },
  });
  return resolveMediaUrl(asset);
}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
  const db = new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 15000 }),
  });

  try {
    // 1. Players
    const squad = JSON.parse(await readFile(resolve(ROOT, 'data/squad.json'), 'utf8'));
    for (const p of squad) {
      const photoUrl = p.photo ? await ensureMedia(db, `public/${p.photo}`, 'players') : null;
      await db.player.upsert({
        where: { slug: p.slug || slugify(p.name) },
        create: {
          slug: p.slug || slugify(p.name),
          name: p.name,
          number: p.number,
          position: p.position,
          country: p.country || 'IND',
          photo: photoUrl,
          status: 'PUBLISHED',
        },
        update: {
          name: p.name,
          number: p.number,
          position: p.position,
          country: p.country || 'IND',
          ...(photoUrl ? { photo: photoUrl } : {}),
          status: 'PUBLISHED',
          deletedAt: null,
        },
      });
    }
    console.log(`Migrated ${squad.length} players`);

    // 2. Honours
    const honours = JSON.parse(await readFile(resolve(ROOT, 'data/honours.json'), 'utf8'));
    for (const h of honours) {
      await db.honour.upsert({
        where: { season_honour: { season: h.season, honour: h.honour } },
        create: {
          season: h.season,
          year: h.year,
          honour: h.honour,
          summary: h.summary || null,
          status: 'PUBLISHED',
        },
        update: { year: h.year, summary: h.summary || null, status: 'PUBLISHED', deletedAt: null },
      });
    }
    console.log(`Migrated ${honours.length} honours`);

    // 3. News articles
    const newsMap = { match: 'src/assets/match.webp', shield: 'src/assets/shield.webp', champions: 'src/assets/champions.webp' };
    const news = JSON.parse(await readFile(resolve(ROOT, 'data/news.json'), 'utf8'));
    for (const n of news) {
      const slug = slugify(n.title);
      const cover = n.image && newsMap[n.image] ? await ensureMedia(db, newsMap[n.image], 'news') : null;
      await db.newsArticle.upsert({
        where: { slug },
        create: {
          slug,
          title: n.title,
          summary: n.summary,
          body: `${n.summary}\n\nSource: ${n.source || 'Calicut FC'}${n.url ? ` (${n.url})` : ''}`,
          category: n.category || 'Club News',
          coverImage: cover,
          publishedAt: n.date ? new Date(n.date) : new Date(),
          status: 'PUBLISHED',
        },
        update: {
          title: n.title,
          summary: n.summary,
          category: n.category || 'Club News',
          ...(cover ? { coverImage: cover } : {}),
          status: 'PUBLISHED',
          deletedAt: null,
        },
      });
    }
    console.log(`Migrated ${news.length} news articles`);

    // 4. Fixtures (results + upcoming)
    const fixturesData = JSON.parse(await readFile(resolve(ROOT, 'data/fixtures.json'), 'utf8'));
    const crestMap = {
      'Kannur Warriors FC': 'public/opponents/kannur.webp',
      'Thiruvananthapuram Kombans FC': 'public/opponents/kombans.webp',
      'Malappuram FC': 'public/opponents/malappuram.webp',
      'Thrissur Magic FC': 'public/opponents/thrissur.webp',
      'Forca Kochi FC': 'public/kochi.webp',
    };
    for (const r of fixturesData.results || []) {
      const isHome = r.home === 'Calicut FC';
      const opponent = isHome ? r.away : r.home;
      const slug = slugify(`${r.date}-${opponent}`);
      const crest = await ensureMedia(db, crestMap[opponent], 'fixtures');
      await db.fixture.upsert({
        where: { slug },
        create: {
          slug,
          opponent,
          opponentCrest: crest,
          competition: `Super League Kerala ${fixturesData.season || ''}`.trim(),
          stage: 'League Stage',
          venue: r.venue || 'EMS Corporation Stadium, Kozhikode',
          isHome,
          kickoffAt: r.date ? new Date(r.date) : null,
          matchStatus: 'COMPLETED',
          clubScore: isHome ? r.score[0] : r.score[1],
          opponentScore: isHome ? r.score[1] : r.score[0],
          status: 'PUBLISHED',
        },
        update: {
          opponentCrest: crest,
          matchStatus: 'COMPLETED',
          clubScore: isHome ? r.score[0] : r.score[1],
          opponentScore: isHome ? r.score[1] : r.score[0],
          status: 'PUBLISHED',
          deletedAt: null,
        },
      });
    }
    for (const u of fixturesData.upcoming || []) {
      const slug = slugify(`upcoming-${u.stage}-${u.opponent}`);
      const crest = await ensureMedia(db, crestMap[u.opponent], 'fixtures');
      await db.fixture.upsert({
        where: { slug },
        create: {
          slug,
          opponent: u.opponent,
          opponentCrest: crest,
          competition: `Super League Kerala ${fixturesData.season || ''}`.trim(),
          stage: u.stage || 'Upcoming',
          venue: u.venue || 'EMS Corporation Stadium, Kozhikode',
          isHome: true,
          kickoffAt: u.kickoff ? new Date(u.kickoff) : null,
          matchStatus: 'SCHEDULED',
          status: 'PUBLISHED',
        },
        update: { opponentCrest: crest, status: 'PUBLISHED', deletedAt: null },
      });
    }
    console.log('Migrated fixtures');

    // 5. Store products
    const store = JSON.parse(await readFile(resolve(ROOT, 'data/store-products.json'), 'utf8'));
    for (const item of store) {
      const slug = slugify(item.id || item.name);
      await db.storeProduct.upsert({
        where: { slug },
        create: {
          slug,
          name: item.name,
          description: item.description || null,
          priceInr: 1499,
          category: item.category || 'Kits',
          variants: { sizes: item.sizes || [] },
          inStock: true,
          status: 'PUBLISHED',
        },
        update: {
          name: item.name,
          description: item.description || null,
          category: item.category || 'Kits',
          variants: { sizes: item.sizes || [] },
          status: 'PUBLISHED',
          deletedAt: null,
        },
      });
    }
    console.log(`Migrated ${store.length} store products`);

    // 6. Sponsors
    const sponsorSeeds = [
      { name: 'Aster MIMS', tier: 'Principal Partner', file: 'public/sponsors/aster.svg', sortOrder: 1 },
      { name: 'Future Point', tier: 'Official Partner', file: 'public/sponsors/futurepoint.svg', sortOrder: 2 },
      { name: 'IBS Software', tier: 'Official Partner', file: 'public/sponsors/ibs.svg', sortOrder: 3 },
      { name: 'Peekay', tier: 'Official Partner', file: 'public/sponsors/peekay.jpg', sortOrder: 4 },
      { name: 'Hyve', tier: 'Kit Partner', file: 'public/sponsors/hyve.svg', sortOrder: 5 },
    ];
    for (const sp of sponsorSeeds) {
      const existing = await db.sponsor.findFirst({ where: { name: sp.name, season: 2026, deletedAt: null } });
      const logoUrl = await ensureMedia(db, sp.file, 'sponsors');
      if (!existing) {
        await db.sponsor.create({
          data: { name: sp.name, tier: sp.tier, season: 2026, sortOrder: sp.sortOrder, logoUrl, status: 'PUBLISHED' },
        });
      }
    }
    console.log(`Migrated ${sponsorSeeds.length} sponsors`);

    // 7. Site settings (all static website texts & matchday guide images)
    const clubSections = JSON.parse(await readFile(resolve(ROOT, 'data/club-sections.json'), 'utf8'));
    const matchdayImages = {
      asterGallery: await ensureMedia(db, 'public/matchday/aster-gallery.webp', 'general'),
      beacons: await ensureMedia(db, 'public/matchday/beacons.webp', 'general'),
      futurepoint: await ensureMedia(db, 'public/matchday/futurepoint.webp', 'general'),
    };
    const crestUrl = await ensureMedia(db, 'public/crest.webp', 'general');

    const settings = [
      {
        key: 'club-info',
        description: 'Club identity, stadium details, and section descriptions',
        value: { clubName: 'Calicut FC', shortName: 'CFC', city: 'Kozhikode', stadium: 'EMS Corporation Stadium, Kozhikode', crestUrl, sections: clubSections },
      },
      {
        key: 'homepage',
        description: 'Homepage hero, home-shirt campaign, and featured copy',
        value: {
          heroEyebrow: 'KOZHIKODE • SUPER LEAGUE KERALA',
          heroHeadline: 'Calicut FC',
          heroSubheadline: 'Inaugural Super League Kerala Champions & Season 3 League Shield Winners.',
          campaignTitle: 'Season 3 Home Shirt',
          campaignSubtitle: 'Navy & Teal — Made for Kozhikode.',
        },
      },
      {
        key: 'seo',
        description: 'Site-wide SEO title, meta description, and OpenGraph defaults',
        value: {
          title: 'Calicut FC — Official Supporter & Club Portal',
          description: 'Fixtures, squad, match centre, news, honours, and supporter hub for Calicut FC in Kozhikode.',
        },
      },
      {
        key: 'supporters',
        description: 'The Beacons supporter group and EMS matchday stand guide',
        value: {
          supporterGroup: 'The Beacons',
          standGuideTitle: 'EMS Corporation Stadium Matchday Guide',
          standImages: matchdayImages,
        },
      },
    ];
    for (const s of settings) {
      await db.siteSetting.upsert({
        where: { key: s.key },
        create: { key: s.key, value: s.value, description: s.description },
        update: { value: s.value, description: s.description, deletedAt: null },
      });
    }
    console.log('Migrated site settings & static website copy');
  } finally {
    await db.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
