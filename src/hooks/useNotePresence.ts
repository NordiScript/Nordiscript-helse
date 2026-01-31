import { useEffect, useState, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { RealtimeChannel } from "@supabase/supabase-js";

// Predefined colors for collaborators
const COLLABORATOR_COLORS = [
  "#FF6B6B", // Red
  "#4ECDC4", // Teal
  "#45B7D1", // Blue
  "#96CEB4", // Green
  "#FFEAA7", // Yellow
  "#DDA0DD", // Plum
  "#98D8C8", // Mint
  "#F7DC6F", // Gold
  "#BB8FCE", // Purple
  "#85C1E9", // Light Blue
];

export interface Collaborator {
  id: string;
  name: string;
  initials: string;
  color: string;
  noteId: string;
  cursorPosition: number | null;
  isTyping: boolean;
  lastActivity: number;
}

interface PresenceState {
  userId: string;
  name: string;
  noteId: string;
  cursorPosition: number | null;
  isTyping: boolean;
  timestamp: number;
}

function getInitials(name: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function getColorForUser(userId: string, existingColors: Map<string, string>): string {
  if (existingColors.has(userId)) {
    return existingColors.get(userId)!;
  }
  
  const usedColors = new Set(existingColors.values());
  const availableColor = COLLABORATOR_COLORS.find(c => !usedColors.has(c));
  return availableColor || COLLABORATOR_COLORS[Math.floor(Math.random() * COLLABORATOR_COLORS.length)];
}

export function useNotePresence(teamId: string, noteId: string | null, userName: string | null) {
  const { user } = useAuth();
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [currentUserPresence, setCurrentUserPresence] = useState<Collaborator | null>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const colorMapRef = useRef<Map<string, string>>(new Map());
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentUserColorRef = useRef<string>(COLLABORATOR_COLORS[0]);

  // Track current user's presence
  const updatePresence = useCallback(async (cursorPosition: number | null, isTyping: boolean) => {
    if (!user?.id || !noteId) return;

    const state: PresenceState = {
      userId: user.id,
      name: userName || "Anonymous",
      noteId,
      cursorPosition,
      isTyping,
      timestamp: Date.now(),
    };

    // Update local current user presence for display
    setCurrentUserPresence({
      id: user.id,
      name: userName || "Anonymous",
      initials: getInitials(userName),
      color: currentUserColorRef.current,
      noteId,
      cursorPosition,
      isTyping,
      lastActivity: Date.now(),
    });

    if (channelRef.current) {
      await channelRef.current.track(state);
    }
  }, [user?.id, noteId, userName]);

  // Handle cursor position update with typing indicator
  const updateCursor = useCallback((cursorPosition: number) => {
    updatePresence(cursorPosition, true);

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set typing to false after 2 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      updatePresence(cursorPosition, false);
    }, 2000);
  }, [updatePresence]);

  // Setup presence channel
  useEffect(() => {
    if (!teamId || !noteId || !user?.id) return;

    const channelName = `note-presence:${teamId}:${noteId}`;
    
    const channel = supabase.channel(channelName, {
      config: {
        presence: {
          key: user.id,
        },
      },
    });

    channel
      .on("presence", { event: "sync" }, () => {
        const presenceState = channel.presenceState<PresenceState>();
        
        const newCollaborators: Collaborator[] = [];
        
        Object.entries(presenceState).forEach(([key, presences]) => {
          const presence = presences[0];
          if (!presence || presence.userId === user.id) return;
          
          // Only show collaborators on the same note
          if (presence.noteId !== noteId) return;

          const color = getColorForUser(presence.userId, colorMapRef.current);
          colorMapRef.current.set(presence.userId, color);

          newCollaborators.push({
            id: presence.userId,
            name: presence.name,
            initials: getInitials(presence.name),
            color,
            noteId: presence.noteId,
            cursorPosition: presence.cursorPosition,
            isTyping: presence.isTyping,
            lastActivity: presence.timestamp,
          });
        });

        setCollaborators(newCollaborators);
      })
      .on("presence", { event: "join" }, ({ key, newPresences }) => {
        console.log("User joined note:", key, newPresences);
      })
      .on("presence", { event: "leave" }, ({ key, leftPresences }) => {
        console.log("User left note:", key, leftPresences);
        colorMapRef.current.delete(key);
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          // Track initial presence
          await channel.track({
            userId: user.id,
            name: userName || "Anonymous",
            noteId,
            cursorPosition: null,
            isTyping: false,
            timestamp: Date.now(),
          } as PresenceState);
        }
      });

    channelRef.current = channel;

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
  }, [teamId, noteId, user?.id, userName]);

  // Initialize current user presence when noteId changes
  useEffect(() => {
    if (user?.id && noteId && userName) {
      setCurrentUserPresence({
        id: user.id,
        name: userName,
        initials: getInitials(userName),
        color: currentUserColorRef.current,
        noteId,
        cursorPosition: null,
        isTyping: false,
        lastActivity: Date.now(),
      });
    }
  }, [user?.id, noteId, userName]);

  return {
    collaborators,
    currentUserPresence,
    updateCursor,
    updatePresence,
  };
}
