import VillageAudio from './VillageAudio';

function node() {
  const parameter = () => ({ value: 0, setValueAtTime: jest.fn(), linearRampToValueAtTime: jest.fn(), exponentialRampToValueAtTime: jest.fn() });
  return { connect: jest.fn(), disconnect: jest.fn(), start: jest.fn(), stop: jest.fn(), gain: parameter(), frequency: parameter(), pan: parameter() };
}

class FakeAudioContext {
  constructor() { this.state = 'suspended'; this.sampleRate = 8000; this.currentTime = 1; this.destination = {}; this.created = []; }
  async resume() { this.state = 'running'; }
  async close() { this.state = 'closed'; }
  createGain() { return node(); }
  createBiquadFilter() { return node(); }
  createStereoPanner() { return node(); }
  createBuffer() { return { getChannelData: () => new Float32Array(8000) }; }
  source() { const n = node(); this.created.push(n); return n; }
  createOscillator() { return this.source(); }
  createBufferSource() { return this.source(); }
}

let previousContext;
beforeEach(() => { previousContext = window.AudioContext; window.AudioContext = FakeAudioContext; });
afterEach(() => { window.AudioContext = previousContext; });

test('the witch and king mouths sample active laughs and close between sounds', async () => {
  const audio = new VillageAudio();
  await audio.enable();
  jest.spyOn(audio, 'loadCastleSample').mockResolvedValue({ duration: 4 });
  jest.useFakeTimers();
  const schedule = jest.spyOn(global, 'setTimeout');
  try {
    await audio.cursedCastle('witch-intro-laugh');
    audio.startKingLaughs();
    await schedule.mock.calls.at(-1)[0]();
    for (const [boss, source] of [['witch', audio.witchSource], ['king', audio.kingLaughState.source]]) {
      const { envelope, start } = source.villageLaugh;
      const voiced = envelope.search(/[1-9]/);
      audio.context.currentTime = start + (voiced + .5) / 25;
      expect(audio.laughMouthLevel(boss)).toBeGreaterThan(0);
      audio.context.currentTime = start + (envelope.length + .5) / 25;
      expect(audio.laughMouthLevel(boss)).toBe(0);
    }
    audio.setChannels({ interactions: false });
    expect(audio.laughMouthLevel('witch')).toBe(0);
    expect(audio.laughMouthLevel('king')).toBe(0);
  } finally {
    audio.dispose();
    schedule.mockRestore();
    jest.useRealTimers();
  }
});

test('nenhum áudio é criado antes de ativar o som; silenciar interrompe os efeitos', async () => {
  const audio = new VillageAudio();
  audio.interact(2);
  expect(audio.context).toBeNull();
  expect(await audio.enable()).toBe(true);
  audio.interact(0);
  expect(audio.context.created).toHaveLength(5);
  const sources = [...audio.sources]; audio.mute();
  sources.forEach(s => expect(s.stop).toHaveBeenCalledTimes(2));
  audio.interact(1);
  expect(audio.context.created).toHaveLength(5);
  audio.dispose();
});

test('cada edifício possui uma assinatura sonora', async () => {
  const audio = new VillageAudio(); await audio.enable();
  for (const [site, count] of [[0, 5], [1, 5], [2, 8], [3, 4]]) {
    const before = audio.context.created.length; audio.interact(site);
    expect(audio.context.created.length - before).toBe(count);
  }
  audio.dispose();
});

test('desligar uma categoria interrompe só seus efeitos em andamento', async () => {
  const audio = new VillageAudio(); await audio.enable();
  audio.interact(0);
  const sources = [...audio.sources];
  const count = audio.context.created.length;
  audio.setChannels({ interactions: false });
  sources.forEach(source => expect(source.stop).toHaveBeenCalledTimes(2));
  audio.closeDoor(); audio.interact(3);
  expect(audio.context.created).toHaveLength(count);
  audio.dispose();
});

test('os sons de fogos respeitam o canal de efeitos e podem ser cancelados sem interromper outros sons', async () => {
  const audio = new VillageAudio(); await audio.enable();
  audio.interact(0); const buildingSounds = [...audio.sources];
  audio.firework('launch'); audio.firework('burst');
  const fireworks = [...audio.sources].filter(source => source.villageEffect === 'fireworks');
  expect(fireworks.length).toBeGreaterThan(0);
  audio.stopFireworks();
  buildingSounds.forEach(source => expect(source.stop).toHaveBeenCalledTimes(1));
  fireworks.forEach(source => expect(source.stop).toHaveBeenCalledTimes(2));
  audio.setChannels({ interactions: false });
  const count = audio.context.created.length; audio.firework('burst'); expect(audio.context.created).toHaveLength(count);
  audio.dispose();
});


test('o som de chuva respeita os efeitos e para ao silenciar', async () => {
  const audio = new VillageAudio(); await audio.enable();
  audio.setWeather(.5); const rain = audio.weatherSource;
  expect(rain).toBeTruthy(); expect(rain.loop).toBe(true);
  audio.setWeather(.8); expect(audio.weatherSource).toBe(rain);
  audio.setChannels({ interactions: false });
  expect(rain.stop).toHaveBeenCalledTimes(1); expect(audio.weatherSource).toBeNull();
  audio.setChannels({ interactions: true }); audio.setWeather(1); const next = audio.weatherSource;
  audio.mute(); expect(next.stop).toHaveBeenCalledTimes(1); expect(audio.weatherSource).toBeNull();
  audio.dispose();
});

test('os efeitos das ruinas respeitam o canal de interacoes', async () => {
  const audio=new VillageAudio();await audio.enable();
  for(const effect of ['rune','gate','stone','wood','passage','talk']) {
    const before=audio.context.created.length;audio.ruins(effect);
    expect(audio.context.created.length).toBeGreaterThan(before);
  }
  audio.setChannels({interactions:false});
  const before=audio.context.created.length;audio.ruins('rune');audio.ruins('stone');
  expect(audio.context.created.length).toBe(before);
  audio.dispose();
});

test('chess pieces have distinct focus sounds on the interactions channel', async () => {
  const audio = new VillageAudio();
  await audio.enable();
  const tone = jest.spyOn(audio, 'tone');
  const signatures = new Set();
  for (const type of ['k', 'q', 'b', 'n', 'r', 'p']) {
    tone.mockClear();
    audio.chessPiece({ type, color: 'w' });
    signatures.add(JSON.stringify(tone.mock.calls));
  }
  expect(signatures.size).toBe(6);
  audio.chessPiece({ type: 'k', color: 'b' });
  expect(tone.mock.calls.at(-1)[4]).toBe('sawtooth');
  audio.setChannels({ interactions: false });
  tone.mockClear();
  audio.chessPiece({ type: 'k', color: 'w' });
  expect(tone).not.toHaveBeenCalled();
  audio.dispose();
});

test('all six chess attacks have distinct sounds and honor the interactions channel', async () => {
  const audio = new VillageAudio();
  await audio.enable();
  const tone = jest.spyOn(audio, 'tone');
  const rustle = jest.spyOn(audio, 'rustle');
  const signatures = new Set();
  for (const type of ['p', 'n', 'r', 'b', 'q', 'k']) {
    tone.mockClear();
    rustle.mockClear();
    audio.chessAttack(type);
    signatures.add(JSON.stringify([tone.mock.calls, rustle.mock.calls]));
  }
  expect(signatures.size).toBe(6);
  audio.setChannels({ interactions: false });
  tone.mockClear();
  rustle.mockClear();
  audio.chessAttack('r');
  expect(tone).not.toHaveBeenCalled();
  expect(rustle).not.toHaveBeenCalled();
  audio.dispose();
});
