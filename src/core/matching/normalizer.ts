/**
 * Indian Music Metadata Normalizer
 * Designed specifically for Bollywood, Punjabi, and South Indian regional tracks
 * where titles are cluttered with movie names, video types, and music label tags.
 */

const NOISE_PATTERNS = [
  // Movie references like "- From 'Aashiqui 2'" or "(From "Brahmastra")"
  /(\s*[-–(]?\s*from\s+["'].*?["'][)\]]?)/gi,
  // Video keywords
  /(\b(official|lyrical|full|video|audio|song|hd|4k|with lyrics|lyric video|music video)\b)/gi,
  // Record label suffixes/prefixes
  /(\b(t-series|sony music india|zee music company|saregama|tips official|yrf music|speed records|white hill music)\b)/gi,
  // Common bracketed tags
  /(\[.*?\]|\(.*?\))/g,
];

export interface NormalizedMetadata {
  rawTitle: string;
  cleanTitle: string;
  primaryArtist: string;
  allArtists: string[];
  movieOrAlbum?: string;
}

/**
 * Normalizes a track title and artist string for robust cross-platform comparison
 */
export function normalizeIndianMetadata(
  rawTitle: string,
  rawArtist: string,
  rawAlbum?: string
): NormalizedMetadata {
  let cleanTitle = rawTitle;

  // Extract movie/album if mentioned in title via "From '...'"
  let movieOrAlbum = rawAlbum;
  const fromMatch = rawTitle.match(/from\s+["'](.*?)["']/i);
  if (fromMatch && fromMatch[1]) {
    movieOrAlbum = fromMatch[1].trim();
  }

  // Strip noise patterns from title
  for (const pattern of NOISE_PATTERNS) {
    cleanTitle = cleanTitle.replace(pattern, ' ');
  }

  // Remove trailing dashes, pipes, and extra spaces
  cleanTitle = cleanTitle
    .replace(/[|–—-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

  // Parse multi-artist string (often comma or '&' separated)
  const allArtists = rawArtist
    .split(/[,&]/)
    .map(a => a.trim().toLowerCase())
    .filter(Boolean);

  const primaryArtist = allArtists[0] || rawArtist.toLowerCase();

  return {
    rawTitle,
    cleanTitle,
    primaryArtist,
    allArtists,
    movieOrAlbum,
  };
}
