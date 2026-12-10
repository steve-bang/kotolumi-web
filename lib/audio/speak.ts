let current: HTMLAudioElement | undefined;

export function canSpeak(): boolean {
  return (
    typeof window !== 'undefined' && ('speechSynthesis' in window || typeof Audio !== 'undefined')
  );
}

/** Plays the recorded file when we have one, otherwise the browser's Japanese voice. */
export function pronounce(opts: { text: string; audio?: string }): void {
  if (typeof window === 'undefined') return;
  current?.pause();
  window.speechSynthesis?.cancel();
  if (opts.audio) {
    current = new Audio(opts.audio);
    void current.play().catch(() => speakText(opts.text));
    return;
  }
  speakText(opts.text);
}

function speakText(text: string) {
  if (!('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ja-JP';
  u.rate = 0.8;
  window.speechSynthesis.speak(u);
}
