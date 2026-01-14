'use client';

import { useEffect, useMemo, useRef, useState } from "react";

type RoastLevel = "light" | "medium" | "medium-dark" | "dark";

type CoffeeProfile = {
  id: string;
  name: string;
  subtitle: string;
  intensity: number; // 1..5
  roast: RoastLevel;
  origin: string;
  notes: string[];
  sweetness: number; // 0..1
  creaminess: number; // 0..1
  acidity: number; // 0..1
  bitterness: number; // 0..1
  aromaKeywords: string[];
};

type MoodSignature =
  | "Midnight Pulse"
  | "Velvet Morning"
  | "Citrus Bloom"
  | "Caramel Lounge"
  | "Nordic Breeze";

type Recommendation = {
  mood: MoodSignature;
  tempo: number;
  energyLevel: number;
  description: string;
  tags: string[];
  colorHint: string;
};

type MoodPreset = {
  baseFrequency: number;
  tempo: number;
  wave: OscillatorType;
  envelope: {
    attack: number;
    decay: number;
    sustain: number;
  };
  harmonicSpread: number[];
  padDetune: number;
  noiseColor: "warm" | "bright" | "deep";
};

const coffeeCatalog: CoffeeProfile[] = [
  {
    id: "dark-espresso",
    name: "Эспрессо Ночной Ритм",
    subtitle: "Коротаем вечер на барной стойке",
    intensity: 5,
    roast: "dark",
    origin: "Эфиопия + Бразилия",
    notes: ["горький шоколад", "какао", "дымчатость"],
    sweetness: 0.2,
    creaminess: 0.15,
    acidity: 0.25,
    bitterness: 0.78,
    aromaKeywords: ["ночь", "город", "индустриальный"]
  },
  {
    id: "flat-white",
    name: "Флэт Уайт Велюр",
    subtitle: "Нежность молока и сбалансированная крепость",
    intensity: 3,
    roast: "medium",
    origin: "Колумбия",
    notes: ["карамель", "миндаль", "сливки"],
    sweetness: 0.6,
    creaminess: 0.85,
    acidity: 0.35,
    bitterness: 0.3,
    aromaKeywords: ["бархат", "уют", "лаунж"]
  },
  {
    id: "citrus-v60",
    name: "В60 Цитрусовый Рассвет",
    subtitle: "Яркое фильтр-кофе для утра",
    intensity: 2,
    roast: "light",
    origin: "Кения",
    notes: ["бергамот", "цитрус", "смородина"],
    sweetness: 0.5,
    creaminess: 0.2,
    acidity: 0.82,
    bitterness: 0.18,
    aromaKeywords: ["утро", "свежесть", "фонтан"]
  },
  {
    id: "iced-latte",
    name: "Айс-Латте Городской Ритм",
    subtitle: "Холодный микс для дневного драйва",
    intensity: 3,
    roast: "medium-dark",
    origin: "Гватемала",
    notes: ["ириска", "ваниль", "лед"],
    sweetness: 0.72,
    creaminess: 0.7,
    acidity: 0.28,
    bitterness: 0.32,
    aromaKeywords: ["мегаполис", "урбан", "ритм"]
  },
  {
    id: "aeropress",
    name: "Аэропресс Северный Ветер",
    subtitle: "Чистый профиль и минеральность",
    intensity: 4,
    roast: "light",
    origin: "Эфиопия натуральная",
    notes: ["черника", "лайм", "кедр"],
    sweetness: 0.45,
    creaminess: 0.25,
    acidity: 0.6,
    bitterness: 0.4,
    aromaKeywords: ["сканди", "чистота", "воздух"]
  }
];

const moodLibrary: Record<MoodSignature, MoodPreset> = {
  "Midnight Pulse": {
    baseFrequency: 110,
    tempo: 96,
    wave: "sawtooth",
    envelope: { attack: 0.4, decay: 0.8, sustain: 0.6 },
    harmonicSpread: [0, 3, 7, 10],
    padDetune: 14,
    noiseColor: "deep"
  },
  "Velvet Morning": {
    baseFrequency: 196,
    tempo: 82,
    wave: "sine",
    envelope: { attack: 0.6, decay: 1.6, sustain: 0.8 },
    harmonicSpread: [0, 4, 7, 11],
    padDetune: 6,
    noiseColor: "warm"
  },
  "Citrus Bloom": {
    baseFrequency: 220,
    tempo: 108,
    wave: "triangle",
    envelope: { attack: 0.2, decay: 1.3, sustain: 0.55 },
    harmonicSpread: [0, 2, 7, 9],
    padDetune: 9,
    noiseColor: "bright"
  },
  "Caramel Lounge": {
    baseFrequency: 174,
    tempo: 90,
    wave: "sine",
    envelope: { attack: 0.5, decay: 1.4, sustain: 0.75 },
    harmonicSpread: [0, 5, 9],
    padDetune: 8,
    noiseColor: "warm"
  },
  "Nordic Breeze": {
    baseFrequency: 207,
    tempo: 104,
    wave: "triangle",
    envelope: { attack: 0.28, decay: 1.1, sustain: 0.52 },
    harmonicSpread: [0, 3, 7, 12],
    padDetune: 12,
    noiseColor: "bright"
  }
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function generateRecommendation(coffee: CoffeeProfile): Recommendation {
  const acidityWeight = coffee.acidity * 100;
  const sweetnessWeight = coffee.sweetness * 100;
  const intensityBoost = coffee.intensity * 11;
  const bitternessWeight = coffee.bitterness * 45;

  let mood: MoodSignature = "Caramel Lounge";

  if (coffee.intensity >= 4 && coffee.bitterness > 0.55) {
    mood = "Midnight Pulse";
  } else if (coffee.creaminess > 0.65 && coffee.sweetness > 0.55) {
    mood = "Velvet Morning";
  } else if (coffee.acidity > 0.7) {
    mood = "Citrus Bloom";
  } else if (coffee.acidity > 0.5 && coffee.bitterness < 0.45) {
    mood = "Nordic Breeze";
  } else {
    mood = "Caramel Lounge";
  }

  const moodPreset = moodLibrary[mood];

  const tempo =
    moodPreset.tempo +
    clamp(Math.round(acidityWeight / 15) - Math.round(coffee.creaminess * 10), -8, 10);

  const energyLevel = clamp(
    Math.round(intensityBoost / 25 + bitternessWeight / 35 + acidityWeight / 70),
    1,
    5
  );

  const descriptors = new Map<MoodSignature, string>([
    [
      "Midnight Pulse",
      "Плотный бас и неоновые синты, повторяющие энергию насыщенного эспрессо."
    ],
    ["Velvet Morning", "Мягкие клавиши и бархатные аккорды для сливочного напитка."],
    ["Citrus Bloom", "Свежие арпеджио и воздушные ударные для яркой кислотности."],
    ["Caramel Lounge", "Неоновый соул и мягкий грув, подчеркивающий карамельную сладость."],
    ["Nordic Breeze", "Чистый электронный бриз и прозрачные тональные волны."]
  ]);

  const tags = [
    `${tempo} BPM`,
    energyLevel >= 4 ? "Энергичный бит" : "Спокойный пульс",
    acidityWeight > 60 ? "Цитрус" : bitternessWeight > 40 ? "Глубокие ноты" : "Велюр",
    coffee.roast === "light" ? "Лайт-рост" : coffee.roast === "dark" ? "Темная обжарка" : "Баланс"
  ];

  return {
    mood,
    tempo,
    energyLevel,
    description: descriptors.get(mood) ?? "",
    tags,
    colorHint:
      mood === "Citrus Bloom"
        ? "#ffc969"
        : mood === "Midnight Pulse"
          ? "#4b5cff"
          : mood === "Nordic Breeze"
            ? "#9dd7ff"
            : "#ff9f76"
  };
}

function createNoiseBuffer(
  context: AudioContext,
  color: MoodPreset["noiseColor"]
): AudioBuffer {
  const seconds = 1.2;
  const sampleRate = context.sampleRate;
  const buffer = context.createBuffer(1, sampleRate * seconds, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    const shaped =
      color === "deep" ? white * (1 - i / data.length) : color === "bright" ? white * (i / data.length) : white;
    data[i] = shaped * 0.6;
  }
  return buffer;
}

function scheduleRecommendationPlayback(
  context: AudioContext,
  preset: MoodPreset,
  durationSeconds: number
) {
  const masterGain = context.createGain();
  masterGain.gain.setValueAtTime(0.0, context.currentTime);
  masterGain.connect(context.destination);
  masterGain.gain.linearRampToValueAtTime(0.7, context.currentTime + 0.8);

  const padGain = context.createGain();
  padGain.gain.setValueAtTime(0.0, context.currentTime);
  padGain.gain.linearRampToValueAtTime(0.36, context.currentTime + 1.2);
  padGain.connect(masterGain);

  const tempo = preset.tempo;
  const secondsPerBeat = 60 / tempo;
  const totalBeats = Math.floor(durationSeconds / secondsPerBeat);

  for (let beat = 0; beat < totalBeats; beat++) {
    const startTime = context.currentTime + beat * secondsPerBeat;
    const chord = preset.harmonicSpread;
    chord.forEach((semitone, index) => {
      const osc = context.createOscillator();
      const gain = context.createGain();
      const freq =
        preset.baseFrequency * Math.pow(2, semitone / 12) * (index === 0 ? 1 : 1 + preset.padDetune / 1000);
      osc.type = preset.wave;
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.0, startTime);
      gain.gain.linearRampToValueAtTime(0.28, startTime + preset.envelope.attack);
      gain.gain.linearRampToValueAtTime(
        0.22,
        startTime + preset.envelope.attack + preset.envelope.decay
      );
      gain.gain.linearRampToValueAtTime(
        0.0,
        startTime + secondsPerBeat * (preset.envelope.sustain + 0.2)
      );
      osc.connect(gain).connect(padGain);
      osc.start(startTime);
      osc.stop(startTime + secondsPerBeat * 2);
    });

    if (beat % 4 === 0) {
      const noiseSource = context.createBufferSource();
      noiseSource.buffer = createNoiseBuffer(context, preset.noiseColor);
      const filter = context.createBiquadFilter();
      filter.type = "bandpass";
      filter.Q.value = 10;
      filter.frequency.setValueAtTime(
        preset.noiseColor === "deep" ? 160 : preset.noiseColor === "bright" ? 1800 : 800,
        startTime
      );
      const noiseGain = context.createGain();
      noiseGain.gain.setValueAtTime(0.0, startTime);
      noiseGain.gain.linearRampToValueAtTime(0.32, startTime + 0.08);
      noiseGain.gain.linearRampToValueAtTime(0.0, startTime + 0.5);
      noiseSource.connect(filter).connect(noiseGain).connect(masterGain);
      noiseSource.start(startTime);
      noiseSource.stop(startTime + 0.6);
    }
  }

  const shutdownTime = context.currentTime + durationSeconds;
  masterGain.gain.setValueAtTime(masterGain.gain.value, shutdownTime - 1);
  masterGain.gain.linearRampToValueAtTime(0.0, shutdownTime);

  return () => {
    try {
      masterGain.gain.cancelScheduledValues(context.currentTime);
      masterGain.gain.setTargetAtTime(0, context.currentTime, 0.1);
    } catch {
      // ignore clean-up race
    }
  };
}

export default function Home() {
  const [selectedCoffee, setSelectedCoffee] = useState<CoffeeProfile>(coffeeCatalog[0]);
  const recommendation = useMemo(
    () => generateRecommendation(selectedCoffee),
    [selectedCoffee]
  );

  const audioContextRef = useRef<AudioContext | null>(null);
  const stopPlaybackRef = useRef<(() => void) | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    return () => {
      if (stopPlaybackRef.current) {
        stopPlaybackRef.current();
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
    };
  }, []);

  const handlePlay = async () => {
    if (stopPlaybackRef.current) {
      stopPlaybackRef.current();
      stopPlaybackRef.current = null;
    }

    if (!audioContextRef.current || audioContextRef.current.state === "closed") {
      audioContextRef.current = new AudioContext();
    }

    const context = audioContextRef.current;

    if (context.state === "suspended") {
      await context.resume();
    }

    setIsPlaying(true);
    const duration = 46;
    const preset = moodLibrary[recommendation.mood];
    const stop = scheduleRecommendationPlayback(context, preset, duration);
    stopPlaybackRef.current = () => {
      stop();
      setIsPlaying(false);
    };

    setTimeout(() => {
      setIsPlaying(false);
    }, duration * 1000);
  };

  return (
    <main>
      <header className="screen-header">
        <div>
          <span>Кофе & музыка</span>
          <h1 className="brand-accent">Coffee Harmony</h1>
        </div>
        <div className="pulse" aria-hidden />
      </header>

      <p className="intro">
        Выберите напиток, и наш ИИ создаст подходящий саундтрек, синхронизируя темп с ароматикой,
        насыщенностью и ритмом кофе.
      </p>

      <section className="coffee-carousel">
        {coffeeCatalog.map((coffee) => (
          <button
            key={coffee.id}
            className="coffee-card"
            data-active={selectedCoffee.id === coffee.id}
            onClick={() => setSelectedCoffee(coffee)}
            aria-pressed={selectedCoffee.id === coffee.id}
          >
            <h3>{coffee.name}</h3>
            <p>{coffee.subtitle}</p>
            <div className="coffee-meta">
              <span className="coffee-note">Интенсивность: {coffee.intensity}/5</span>
              <span className="coffee-note">{coffee.origin}</span>
              {coffee.notes.map((note) => (
                <span className="coffee-note" key={note}>
                  {note}
                </span>
              ))}
            </div>
          </button>
        ))}
      </section>

      <section className="ai-panel">
        <div className="ai-header">
          <h2>ИИ-подбор музыки</h2>
          <div className="eq" aria-hidden>
            <span style={{ animationPlayState: isPlaying ? "running" : "paused" }} />
            <span style={{ animationPlayState: isPlaying ? "running" : "paused" }} />
            <span style={{ animationPlayState: isPlaying ? "running" : "paused" }} />
            <span style={{ animationPlayState: isPlaying ? "running" : "paused" }} />
          </div>
        </div>

        <div className="ai-summary">
          <strong>{recommendation.mood}</strong>
          <p>{recommendation.description}</p>
        </div>

        <div className="ai-tags">
          {recommendation.tags.map((tag) => (
            <span className="ai-tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>

        <button type="button" className="play-button" onClick={handlePlay}>
          <span>{isPlaying ? "Музыка звучит" : "Воспроизвести пару"}</span>
        </button>
      </section>
    </main>
  );
}
