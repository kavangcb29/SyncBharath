import { normalizeIndianMetadata } from './normalizer';

export type ConfidenceTier = 'high' | 'medium' | 'low';

export interface MatchCandidate {
  id: string;
  title: string;
  artist: string;
  album: string;
  durationSeconds: number;
  providerUrl?: string;
  thumbnailUrl?: string;
  isOfficial?: boolean;
}

export interface ScoredMatch {
  spotifyTrackId: string;
  candidate: MatchCandidate;
  score: number; // 0 - 100
  tier: ConfidenceTier;
  reasons: string[];
  alternatives: MatchCandidate[];
}

/**
 * Calculates Levenshtein similarity ratio between two strings (0.0 to 1.0)
 */
function levenshteinRatio(str1: string, str2: string): number {
  if (str1 === str2) return 1.0;
  if (!str1 || !str2) return 0.0;

  const m = str1.length;
  const n = str2.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }

  const distance = dp[m][n];
  const maxLen = Math.max(m, n);
  return Math.max(0, (maxLen - distance) / maxLen);
}

/**
 * Checks token overlap between two strings (useful when words are reordered like "Tum Hi Ho Arijit" vs "Arijit Tum Hi Ho")
 */
function tokenSetRatio(str1: string, str2: string): number {
  const tokens1 = new Set(str1.split(' ').filter(Boolean));
  const tokens2 = new Set(str2.split(' ').filter(Boolean));

  if (tokens1.size === 0 || tokens2.size === 0) return 0;

  let common = 0;
  for (const t of tokens1) {
    if (tokens2.has(t)) common++;
  }

  return common / Math.max(tokens1.size, tokens2.size);
}

/**
 * Evaluates a list of candidates against a Spotify track and returns the top ScoredMatch
 */
export function evaluateIndianTrackMatch(
  spotifyTitle: string,
  spotifyArtist: string,
  spotifyDuration: number,
  spotifyId: string,
  candidates: MatchCandidate[]
): ScoredMatch {
  const normalizedSource = normalizeIndianMetadata(spotifyTitle, spotifyArtist);

  let bestScore = -1;
  let bestCandidate = candidates[0];
  let bestReasons: string[] = [];

  const scoredCandidates = candidates.map((cand) => {
    const normTarget = normalizeIndianMetadata(cand.title, cand.artist, cand.album);
    const reasons: string[] = [];
    let totalScore = 0;

    // 1. Clean Title Similarity (50% weight)
    const titleLev = levenshteinRatio(normalizedSource.cleanTitle, normTarget.cleanTitle);
    const titleToken = tokenSetRatio(normalizedSource.cleanTitle, normTarget.cleanTitle);
    const titleScore = Math.max(titleLev, titleToken) * 50;
    totalScore += titleScore;
    if (titleScore >= 40) {
      reasons.push('Title Match');
    }

    // 2. Artist Similarity (30% weight)
    const artistLev = levenshteinRatio(normalizedSource.primaryArtist, normTarget.primaryArtist);
    const artistToken = tokenSetRatio(normalizedSource.primaryArtist, normTarget.primaryArtist);
    const artistScore = Math.max(artistLev, artistToken) * 30;
    totalScore += artistScore;
    if (artistScore >= 24) {
      reasons.push('Primary Singer Match');
    }

    // 3. Duration Consistency (20% weight)
    const durationDiff = Math.abs(spotifyDuration - cand.durationSeconds);
    if (durationDiff <= 4) {
      totalScore += 20;
      reasons.push('Exact Duration (±4s)');
    } else if (durationDiff <= 10) {
      totalScore += 10;
    } else if (durationDiff > 30) {
      totalScore -= 25; // Penalize compilations or short ringtones
      reasons.push('Duration Mismatch Warning');
    }

    // 4. Official Label / Video Bonus
    if (cand.isOfficial) {
      totalScore += 5;
      reasons.push('Official Label Track');
    }

    const finalScore = Math.min(100, Math.max(0, Math.round(totalScore)));
    return {
      candidate: cand,
      score: finalScore,
      reasons,
    };
  });

  // Sort by score descending
  scoredCandidates.sort((a, b) => b.score - a.score);

  const topMatch = scoredCandidates[0];
  const tier: ConfidenceTier =
    topMatch.score >= 85 ? 'high' : topMatch.score >= 65 ? 'medium' : 'low';

  return {
    spotifyTrackId: spotifyId,
    candidate: topMatch.candidate,
    score: topMatch.score,
    tier,
    reasons: topMatch.reasons,
    alternatives: scoredCandidates.slice(1).map((c) => c.candidate),
  };
}
