import { useState, useRef, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import i18n from "@/lib/i18n";

const CHUNK_DURATION_MS = 3000;
const SAMPLE_RATE = 16000;

interface UseAudioCaptureOptions {
  targetLanguage: string;
  onChunkQueued?: () => void;
}

export function useAudioCapture({ targetLanguage, onChunkQueued }: UseAudioCaptureOptions) {
  const [isCapturing, setIsCapturing] = useState(false);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const workletNodeRef = useRef<AudioWorkletNode | null>(null);
  const audioBufferRef = useRef<Float32Array[]>([]);
  const chunkIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const sessionIdRef = useRef<string | null>(null);

  const processAudioChunk = useCallback(async (audioData: Float32Array, sessionId: string) => {
    try {
      // Convert Float32Array to Int16Array (PCM16)
      const pcm16 = new Int16Array(audioData.length);
      for (let i = 0; i < audioData.length; i++) {
        const s = Math.max(-1, Math.min(1, audioData[i]));
        pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }

      // Base64 encode
      const bytes = new Uint8Array(pcm16.buffer);
      let binary = "";
      for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const base64Audio = btoa(binary);

      // Send to edge function
      await supabase.functions.invoke("process-audio", {
        body: {
          action: "transcribe",
          audio: base64Audio,
          sessionId,
          persona: "student",
          target_language: targetLanguage,
          speedMode: true,
        },
      });

      onChunkQueued?.();
    } catch (error) {
      console.error("Error processing audio chunk:", error);
    }
  }, [targetLanguage, onChunkQueued]);

  const startCapture = useCallback(async (sessionId: string) => {
    try {
      sessionIdRef.current = sessionId;
      
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: SAMPLE_RATE,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });

      mediaStreamRef.current = stream;

      const audioContext = new AudioContext({ sampleRate: SAMPLE_RATE });
      audioContextRef.current = audioContext;

      // Load audio worklet for processing
      await audioContext.audioWorklet.addModule(
        URL.createObjectURL(
          new Blob([`
            class AudioProcessor extends AudioWorkletProcessor {
              process(inputs) {
                const input = inputs[0];
                if (input && input[0]) {
                  this.port.postMessage(input[0]);
                }
                return true;
              }
            }
            registerProcessor('audio-processor', AudioProcessor);
          `], { type: "application/javascript" })
        )
      );

      const source = audioContext.createMediaStreamSource(stream);
      const workletNode = new AudioWorkletNode(audioContext, "audio-processor");
      workletNodeRef.current = workletNode;

      workletNode.port.onmessage = (event) => {
        audioBufferRef.current.push(new Float32Array(event.data));
      };

      source.connect(workletNode);
      workletNode.connect(audioContext.destination);

      // Set up interval to process chunks
      chunkIntervalRef.current = setInterval(() => {
        if (audioBufferRef.current.length > 0 && sessionIdRef.current) {
          const totalLength = audioBufferRef.current.reduce((acc, arr) => acc + arr.length, 0);
          const combined = new Float32Array(totalLength);
          let offset = 0;
          for (const arr of audioBufferRef.current) {
            combined.set(arr, offset);
            offset += arr.length;
          }
          audioBufferRef.current = [];
          processAudioChunk(combined, sessionIdRef.current);
        }
      }, CHUNK_DURATION_MS);

      setIsCapturing(true);
      return true;
    } catch (error) {
      console.error("Error starting audio capture:", error);
      toast({
        title: i18n.t("recording.micError"),
        description: i18n.t("recording.checkMicPermissions"),
        variant: "destructive",
      });
      return false;
    }
  }, [processAudioChunk]);

  const pauseCapture = useCallback(() => {
    if (chunkIntervalRef.current) {
      clearInterval(chunkIntervalRef.current);
      chunkIntervalRef.current = null;
    }
  }, []);

  const resumeCapture = useCallback(() => {
    if (!chunkIntervalRef.current && sessionIdRef.current) {
      chunkIntervalRef.current = setInterval(() => {
        if (audioBufferRef.current.length > 0 && sessionIdRef.current) {
          const totalLength = audioBufferRef.current.reduce((acc, arr) => acc + arr.length, 0);
          const combined = new Float32Array(totalLength);
          let offset = 0;
          for (const arr of audioBufferRef.current) {
            combined.set(arr, offset);
            offset += arr.length;
          }
          audioBufferRef.current = [];
          processAudioChunk(combined, sessionIdRef.current);
        }
      }, CHUNK_DURATION_MS);
    }
  }, [processAudioChunk]);

  const stopCapture = useCallback(() => {
    if (chunkIntervalRef.current) {
      clearInterval(chunkIntervalRef.current);
      chunkIntervalRef.current = null;
    }

    if (workletNodeRef.current) {
      workletNodeRef.current.disconnect();
      workletNodeRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    audioBufferRef.current = [];
    sessionIdRef.current = null;
    setIsCapturing(false);
  }, []);

  return {
    isCapturing,
    startCapture,
    pauseCapture,
    resumeCapture,
    stopCapture,
  };
}
