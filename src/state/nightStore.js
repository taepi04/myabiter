// 성인 모드의 사운드스케이프와 수면 타이머 상태.
// 화면을 옮겨 다녀도 소리와 타이머가 계속 이어지도록 화면 밖(모듈)에 둬요.
import { useEffect, useState, useSyncExternalStore } from 'react';
import { startAmbient, stopAmbient, setAmbientLevel } from '../audio/sound.js';

let st = { sound: null, playing: false, endAt: null, pausedLeft: null, duration: 30 * 60 };
const subs = new Set();
const emit = () => subs.forEach((f) => f());
const set = (patch) => { st = { ...st, ...patch }; emit(); };

export const useNight = () => useSyncExternalStore((cb) => { subs.add(cb); return () => subs.delete(cb); }, () => st);

export function playSound(id) {
  setAmbientLevel(1);
  startAmbient(id);
  set({ sound: id, playing: true });
}
export function pauseSound() {
  stopAmbient();
  set({ playing: false });
}

export function startTimer(minutes) {
  setAmbientLevel(1);
  set({ duration: minutes * 60, endAt: Date.now() + minutes * 60000, pausedLeft: null });
}
export function pauseTimer() {
  if (!st.endAt) return;
  set({ pausedLeft: Math.max(0, st.endAt - Date.now()), endAt: null });
}
export function resumeTimer() {
  if (st.pausedLeft == null) return;
  set({ endAt: Date.now() + st.pausedLeft, pausedLeft: null });
}
export function resetTimer() {
  setAmbientLevel(1);
  set({ endAt: null, pausedLeft: null });
}

export function timeLeft(s = st) {
  if (s.endAt) return Math.max(0, Math.round((s.endAt - Date.now()) / 1000));
  if (s.pausedLeft != null) return Math.round(s.pausedLeft / 1000);
  return s.duration;
}

let onDone = null;
export const onTimerDone = (fn) => { onDone = fn; };

// 마지막 1분 동안 소리를 천천히 줄이고, 끝나면 멈춰요.
setInterval(() => {
  if (!st.endAt) return;
  const left = st.endAt - Date.now();
  if (st.playing && left <= 60000) setAmbientLevel(Math.max(0, left / 60000));
  if (left <= 0) {
    set({ endAt: null, pausedLeft: null });
    if (st.playing) { stopAmbient(); set({ playing: false }); }
    setTimeout(() => setAmbientLevel(1), 3000);
    onDone?.();
  }
}, 500);

// 1초마다 다시 그리기 (타이머 표시용)
export function useTick(active = true) {
  const [, setN] = useState(0);
  useEffect(() => {
    if (!active) return undefined;
    const id = setInterval(() => setN((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [active]);
}

export const fmt = (sec) => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
