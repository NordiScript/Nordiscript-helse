/**
 * Audio Chunking Strategy
 * 
 * Fixed 10-minute chunks for efficient transcription processing.
 * No startup phase - all chunks are sent at the same interval.
 * 
 * Strategy:
 * - Send chunks every 10 minutes (600 seconds)
 * - Final flush when recording stops ensures no audio is lost
 */

export interface ChunkingStrategyConfig {
  /** Duration of the startup phase in seconds (0 = disabled) */
  startupPhaseDuration: number;
  /** Chunk interval during startup phase in seconds */
  startupChunkInterval: number;
  /** Chunk interval during stable phase in seconds */
  stableChunkInterval: number;
}

export interface ChunkingState {
  /** Time when recording started (ms) */
  startTime: number;
  /** Whether we're in the startup phase */
  isStartupPhase: boolean;
  /** Number of chunks sent in startup phase */
  startupChunksSent: number;
  /** Timer for next chunk */
  chunkTimer: NodeJS.Timeout | null;
}

/** Default configuration: Fixed 10-minute chunks, no startup phase */
export const DEFAULT_CHUNKING_CONFIG: ChunkingStrategyConfig = {
  startupPhaseDuration: 0,       // No startup phase
  startupChunkInterval: 600,     // Not used when startupPhaseDuration is 0
  stableChunkInterval: 600,      // 10 minutes (600 seconds)
};

/** Privacy Mode configuration: Same as default - fixed 10-minute chunks */
export const PRIVACY_MODE_CHUNKING_CONFIG: ChunkingStrategyConfig = {
  startupPhaseDuration: 0,       // No startup phase
  startupChunkInterval: 600,     // Not used when startupPhaseDuration is 0
  stableChunkInterval: 600,      // 10 minutes (600 seconds)
};

/**
 * Calculate the current chunk interval based on elapsed time
 */
export function getCurrentChunkInterval(
  elapsedSeconds: number,
  config: ChunkingStrategyConfig = DEFAULT_CHUNKING_CONFIG
): number {
  if (elapsedSeconds < config.startupPhaseDuration) {
    return config.startupChunkInterval;
  }
  return config.stableChunkInterval;
}

/**
 * Determine if we're still in the startup phase
 */
export function isInStartupPhase(
  elapsedSeconds: number,
  config: ChunkingStrategyConfig = DEFAULT_CHUNKING_CONFIG
): boolean {
  return elapsedSeconds < config.startupPhaseDuration;
}

/**
 * Create initial chunking state
 */
export function createChunkingState(): ChunkingState {
  return {
    startTime: Date.now(),
    isStartupPhase: true,
    startupChunksSent: 0,
    chunkTimer: null,
  };
}

/**
 * Calculate time until next chunk should be sent
 */
export function getTimeUntilNextChunk(
  state: ChunkingState,
  lastChunkTime: number,
  config: ChunkingStrategyConfig = DEFAULT_CHUNKING_CONFIG
): number {
  const now = Date.now();
  const elapsedSeconds = (now - state.startTime) / 1000;
  const currentInterval = getCurrentChunkInterval(elapsedSeconds, config);
  const timeSinceLastChunk = (now - lastChunkTime) / 1000;
  
  return Math.max(0, currentInterval - timeSinceLastChunk);
}
