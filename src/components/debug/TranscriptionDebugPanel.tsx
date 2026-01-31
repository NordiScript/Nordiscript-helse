import { useAdminRole } from "@/hooks/useAdminRole";
import { Bug } from "lucide-react";

export interface TranscriptionDebugInfo {
  /** Number of DB rows fetched for this session */
  rowCount: number;
  /** Character count of the final merged transcription */
  mergedCharCount: number;
  /** Whether the last chunk was cumulative (contained all previous text) */
  lastChunkWasCumulative: boolean;
  /** Timestamp of the last update */
  lastUpdatedAt: string;
}

interface TranscriptionDebugPanelProps {
  debugInfo: TranscriptionDebugInfo | null;
}

export function TranscriptionDebugPanel({ debugInfo }: TranscriptionDebugPanelProps) {
  const { isAdmin } = useAdminRole();

  // Only render for admins
  if (!isAdmin || !debugInfo) return null;

  return (
    <div className="rounded-lg border border-dashed border-amber-500/50 bg-amber-500/5 p-3 text-xs font-mono">
      <div className="flex items-center gap-2 mb-2 text-amber-600 dark:text-amber-400">
        <Bug className="h-3.5 w-3.5" />
        <span className="font-semibold uppercase tracking-wide">Debug (Admin)</span>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-muted-foreground">
        <span>DB-rader:</span>
        <span className="text-foreground">{debugInfo.rowCount}</span>

        <span>Merged chars:</span>
        <span className="text-foreground">{debugInfo.mergedCharCount.toLocaleString()}</span>

        <span>Siste chunk:</span>
        <span className={debugInfo.lastChunkWasCumulative ? "text-amber-600" : "text-green-600"}>
          {debugInfo.lastChunkWasCumulative ? "Kumulativ" : "Inkrementell"}
        </span>

        <span>Oppdatert:</span>
        <span className="text-foreground">{debugInfo.lastUpdatedAt}</span>
      </div>
    </div>
  );
}
