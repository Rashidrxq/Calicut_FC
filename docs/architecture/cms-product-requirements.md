# Calicut FC CMS product requirements
Status: proposed contracts, not implemented modules. Independent supporter project, not official club operations. Admin email/password, Argon2id, server sessions, CSRF, rate limiting, invitation only. Public frontend remains unchanged until explicit integration gate. No real payment, ticket issuance, supporter PII or public vote collection without separate authorization.

## Module contracts and acceptance
| Module | Existing consumers | Entities | API resource | Permission domain | Acceptance |
|---|---|---|---|---|---|
| Overview | Editorial, all modules | derived counts, Activity | overview | read dashboard | Counts match authorized records |
| Squad | Community, Players; squad.json | Player, Staff, SeasonStat | players, staff | football | Unique slug; archive preserves history |
| News | Editorial, NewsHero, BlogImages; news.json | Article, Category, Revision | articles | editorial | Draft hidden; source link preserved |
| Fixtures | Matches, NextFixtureCard, FixturePoster; fixtures.json | Team, Competition, Season, Venue, Match | matches | football | Nullable kickoff; valid score; next fixture deterministic |
| Match centre | MatchdayLineup, matchday-lineup-model | Lineup, LineupEntry, MatchEvent, MatchStat | lineups, events | football | No duplicate players; preview clearly labeled |
| Tickets | MatchTickets, TicketPage, TicketHero, DigitalTicket, MyTickets, ticket-model, demo-ticket-wallet, ticket-checkout-model | TicketListing, TicketTier, TicketZone | ticket-listings | commercial | Capacity nonnegative; demo wallet remains local; no payment |
| Voting | MonthlyVote, monthly-vote-model | Poll, Nominee, Vote | polls | community | Time window enforced; no fabricated votes; public voting separately approved |
| Moments & TV | InstantVideos; instant-videos.json | Video, VideoCategory | videos | media | Validated YouTube ID or approved uploaded video; empty state retained |
| Sponsors | PartnersPage, KitShowcase, SponsorLogo, SponsorLaser | Sponsor, SponsorTier, Partnership | sponsors | commercial | Tier/order/date validation; no invented official partner |
| Store | ClubStore, StorePage, store-preview-model; store-products.json | Product, Variant, Inventory | products | commercial | Nonnegative stock; demo bag remains local; no checkout |
| Honours | ClubHub, HomeHero; honours.json | Honour | honours | football | Season/date/source preserved; trophy media optional |
| Club information | ClubHub, AboutClub, ManagementPage, StadiumPage, StadiumGlobe, ScoutsPage, scout-preview-model; club-sections.json | ClubPage, Leader, Venue, EnquiryLink | club-pages | editorial | Stable route keys; no real scouting submissions |
| Media | BlogImages, assets, public assets | MediaAsset, MediaVariant | media | media | Type/size validation; draft access; originals preserved |
| Homepage | HomeHero, Editorial, FanHero | HomepageConfig, FeaturedItem | homepage | editorial | Allowlisted slots; no arbitrary layout or scripts |
| Supporters | Community, FanRegistration, SupporterAccount, SupporterProfile, supporter-preview-model, supporter-profile-model | Campaign, CommunityLink, RegistrationConfig | campaigns | community | Preview only; no real personal data |
| SEO | route-meta, entry-server, main, Layout | PageMetadata | metadata | seo | Stable URLs; canonical and indexability tests |
| Administrators | new CMS only | User, Role, Permission, Session | users, roles | identity | Invite only; session revocation; last admin protected |
| Audit | new CMS only | AuditEvent, Revision | audit | audit | Append-only for CMS roles; no secrets |
| Settings | Layout, KitThemeSwitch, socials | SiteSetting | settings | settings | Allowlisted typed settings; no secrets exposed |

## API conventions
Admin resources under /api/v1/admin/{resource}: GET list/detail, POST create, PATCH update with revision precondition, POST /:id/publish and /:id/archive for publishable content. Read-only overview/audit; identity uses dedicated invitation/revocation endpoints. Public GET /api/v1/{resource} only for explicitly public published projections. Pagination bounded, UUID identifiers, stable public slugs, ISO timestamps UTC, money integer minor units INR. 400 invalid, 401 unauthenticated, 403 forbidden, 404 absent, 409 conflict. No generic arbitrary JSON mutation. DTOs and OpenAPI per module before implementation.

## Permissions
Default deny. Super admin manages identity/settings; admin assigned domain read/write/publish; editor editorial read/write/publish; author own draft read/write; media manager media read/write; analyst authorized read only. Separate domain.action permissions; server checks ownership and publication state. Audit read restricted to admin/auditor. No client-side-only enforcement. Every mutation records actor, resource, revision and time without secrets. Publish transaction stores immutable published snapshot; edits do not change public version until publish. Archive preserves history.

## Delivery
Finish foundation; database and identity; CMS shell; media and publishing foundation; then squad, news, fixtures, match centre, moments, sponsors, honours, tickets, voting, store, club, homepage, supporters, SEO, settings. Each vertical slice requires migration, API, UI, permission tests, public projection and preview integration tests. No production integration until visual, accessibility, SEO and functional gates pass. No deployment or merge.
