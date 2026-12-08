// The site can publish verified score and story corrections before the CMS is refreshed.
// Let confirmed CMS details take precedence once they arrive.
const fixtureKey = match => JSON.stringify([match.date, match.home, match.away]);
const isFinal = stage => /\bfinal\b/i.test(stage || "") && !/semi/i.test(stage || "");
const sameStage = (left, right) => left === right || (isFinal(left) && isFinal(right));
const superseded = new Set(["upcoming-slk-semi-final-thiruvananthapuram-kombans-fc"]);

export function reconcileFixtures(rows, fallback) {
  const liveHasResults = rows.some(row => row.matchStatus === "COMPLETED" && row.kickoffAt &&
    row.clubScore != null && row.opponentScore != null);
  const baseResults = liveHasResults ? fallback.results.filter(match => match.stage) : fallback.results;
  const results = new Map(baseResults.map(match => [fixtureKey(match), match]));
  const upcoming = [];
  for (const row of rows) {
    if (row.matchStatus === "COMPLETED" && row.kickoffAt && row.clubScore != null && row.opponentScore != null) {
      const match = {
        date: String(row.kickoffAt).slice(0, 10),
        home: row.isHome ? "Calicut FC" : row.opponent,
        away: row.isHome ? row.opponent : "Calicut FC",
        score: row.isHome ? [row.clubScore, row.opponentScore] : [row.opponentScore, row.clubScore],
        venue: row.venue,
        opponentCrestUrl: row.opponentCrestUrl || null,
      };
      const key = fixtureKey(match);
      const local = results.get(key);
      results.set(key, {
        ...local, ...match,
        stage: local?.stage || (row.stage === "League Stage" ? undefined : row.stage),
      });
    } else if (["SCHEDULED", "LIVE"].includes(row.matchStatus) && !superseded.has(row.slug)) {
      upcoming.push({
        stage: row.stage,
        opponent: row.opponent,
        kickoff: row.kickoffAt || null,
        matchStatus: row.matchStatus,
        venue: row.venue || null,
        opponentCrestUrl: row.opponentCrestUrl || null,
      });
    }
  }
  const completed = [...results.values()];
  const reconciled = [...upcoming];
  for (const local of fallback.upcoming) {
    const hasMatch = upcoming.some(game => game.opponent === local.opponent && sameStage(game.stage, local.stage));
    const finished = completed.some(game => game.stage && sameStage(game.stage, local.stage) &&
      (game.home === local.opponent || game.away === local.opponent));
    const ended = rows.some(row => row.opponent === local.opponent && sameStage(row.stage, local.stage) &&
      ["COMPLETED", "POSTPONED", "CANCELLED"].includes(row.matchStatus));
    if (!hasMatch && !finished && !ended) reconciled.push(local);
  }
  return { ...fallback, results: completed.sort((a, b) => b.date.localeCompare(a.date)), upcoming: reconciled };
}

export function reconcileNews(live, fallback) {
  const corrected = fallback.filter(article => article.slug && article.body?.length);
  const slugs = new Set(corrected.map(article => article.slug));
  return [...corrected, ...live.filter(article => !slugs.has(article.slug))];
}
