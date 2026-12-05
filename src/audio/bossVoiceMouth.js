import envelopes from './bossVoiceEnvelopes.json';

export function bossVoiceEnvelope(boss, locale, clip) {
  return envelopes[boss]?.[locale.toLowerCase()]?.[clip];
}

// The recorded speech band is sampled over 40 ms windows. Zero denotes silence.
export function voiceMouthLevel(audio, envelope) {
  if (!audio || !envelope || audio.paused || audio.ended || audio.seeking
      || audio.muted || !audio.volume || audio.readyState < 3) return 0;
  return mouthLevelAt(envelope, audio.currentTime);
}

export function mouthLevelAt(envelope, seconds) {
  const sample = envelope?.[Math.floor(seconds * 25)];
  return sample === undefined ? 0 : Number(sample) / 9;
}
