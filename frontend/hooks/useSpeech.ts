"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { readStored, writeStored } from "@/lib/storage";
import {
  DEFAULT_SPEECH_RATE,
  SPEECH_LANGUAGE,
  clampSpeechRate,
  findIndonesianVoice,
  isSpeechSupported,
  splitIntoChunks,
} from "@/lib/tts";

export type SpeechStatus = "idle" | "speaking" | "paused";

const RATE_KEY = "speech.rate";
const IGNORED_ERRORS = new Set(["canceled", "interrupted"]);
const rateListeners = new Set<() => void>();

function isRate(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function getRateSnapshot(): number {
  return clampSpeechRate(readStored(RATE_KEY, DEFAULT_SPEECH_RATE, isRate));
}

function subscribeRate(listener: () => void): () => void {
  rateListeners.add(listener);
  return () => {
    rateListeners.delete(listener);
  };
}

function setRateSnapshot(rate: number): void {
  writeStored(RATE_KEY, clampSpeechRate(rate));
  rateListeners.forEach((listener) => listener());
}

function subscribeNothing(): () => void {
  return () => {};
}

function getSupportSnapshot(): boolean {
  return isSpeechSupported();
}

function getVoiceSnapshot(): string {
  if (!isSpeechSupported()) return "";
  return findIndonesianVoice(window.speechSynthesis.getVoices())?.voiceURI ?? "";
}

function subscribeVoices(listener: () => void): () => void {
  if (!isSpeechSupported()) return () => {};
  const synth = window.speechSynthesis;
  synth.addEventListener("voiceschanged", listener);
  return () => synth.removeEventListener("voiceschanged", listener);
}

export function useSpeech() {
  const supported = useSyncExternalStore(subscribeNothing, getSupportSnapshot, () => null);
  const voiceUri = useSyncExternalStore(subscribeVoices, getVoiceSnapshot, () => "");
  const rate = useSyncExternalStore(subscribeRate, getRateSnapshot, () => DEFAULT_SPEECH_RATE);
  const [status, setStatus] = useState<SpeechStatus>("idle");
  const [error, setError] = useState<string | null>(null);
  const sessionRef = useRef(0);

  useEffect(() => {
    return () => {
      sessionRef.current += 1;
      if (isSpeechSupported()) window.speechSynthesis.cancel();
    };
  }, []);

  const stop = useCallback(() => {
    sessionRef.current += 1;
    if (isSpeechSupported()) window.speechSynthesis.cancel();
    setStatus("idle");
  }, []);

  const play = useCallback((text: string) => {
    if (!isSpeechSupported() || text.trim().length === 0) return;

    const synth = window.speechSynthesis;
    const session = sessionRef.current + 1;
    sessionRef.current = session;
    synth.cancel();

    const chunks = splitIntoChunks(text);
    const voice = findIndonesianVoice(synth.getVoices());
    const currentRate = getRateSnapshot();
    let remaining = chunks.length;

    for (const chunk of chunks) {
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.lang = SPEECH_LANGUAGE;
      utterance.rate = currentRate;
      if (voice) utterance.voice = voice;
      utterance.onend = () => {
        if (session !== sessionRef.current) return;
        remaining -= 1;
        if (remaining === 0) setStatus("idle");
      };
      utterance.onerror = (event) => {
        if (session !== sessionRef.current) return;
        if (IGNORED_ERRORS.has(event.error)) return;
        setError("Pembacaan suara gagal. Coba lagi.");
        setStatus("idle");
      };
      synth.speak(utterance);
    }

    setError(null);
    setStatus("speaking");
  }, []);

  const pause = useCallback(() => {
    if (!isSpeechSupported()) return;
    window.speechSynthesis.pause();
    setStatus("paused");
  }, []);

  const resume = useCallback(() => {
    if (!isSpeechSupported()) return;
    window.speechSynthesis.resume();
    setStatus("speaking");
  }, []);

  const setRate = useCallback((next: number) => {
    setRateSnapshot(next);
  }, []);

  return {
    supported,
    hasIndonesianVoice: voiceUri !== "",
    status,
    rate,
    error,
    play,
    pause,
    resume,
    stop,
    setRate,
  };
}
