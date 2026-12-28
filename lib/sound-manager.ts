import { logger } from "@/lib/logger";
import { useState, useEffect, useCallback } from 'react';

// Sound Manager for Medieval Habit Tracker
class SoundManager {
  private audioContext: AudioContext | null = null;
  private sounds: Map<string, AudioBuffer> = new Map();
  private isEnabled: boolean = true;
  private volume: number = 0.5;
  private initialized: boolean = false;

  constructor() {
    // Lazy initialization: do not fetch 19 WAV files or open AudioContext until first sound is played
    if (typeof window !== 'undefined') {
      this.loadSettings();
    }
  }

  private async initialize() {
    if (this.initialized) return;
    this.initialized = true;
    await this.initializeAudioContext();
    this.generateSounds();
  }

  private async initializeAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (error) {
      logger.warn('Web Audio API not supported:', error);
    }
  }

  private async loadSounds() {
    if (!this.audioContext) return;

    // Map sound names to file paths
    const soundFiles: Record<string, string> = {
      'questComplete': '/audio/quest-complete.wav',
      'levelUp': '/audio/level-up.wav',
      'buttonClick': '/audio/button-click.wav',
      'achievement': '/audio/achievement-unlock.wav',
      'success': '/audio/gold-earned.wav',
      'xpEarned': '/audio/xp-earned.wav',
      'streak': '/audio/magic-spell.wav',
      'monsterSpawn': '/audio/door-open.wav',
      'battleWin': '/audio/sword-clash.wav',
      'allianceOath': '/audio/magic-spell.wav',
      'dungeonChallenge': '/audio/chest-open.wav',
      'ambientTavern': '/audio/medieval-tavern.wav',
      'ambientBattle': '/audio/medieval-battle.wav',
      'ambientCastle': '/audio/medieval-castle.wav',
      'ambientForest': '/audio/medieval-forest.wav',
      'ambientAdventure': '/audio/medieval-adventure.wav',
      'ambientEpic': '/audio/medieval-epic.wav',
      'ambientVillage': '/audio/medieval-village.wav',
      'ambientMystical': '/audio/medieval-mystical.wav',
      'ambientCalm': '/audio/medieval-calm.wav'
    };

    // Try to load real files first
    const promises = Object.entries(soundFiles).map(async ([key, url]) => {
      try {
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Failed to fetch ${url}`);
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await this.audioContext!.decodeAudioData(arrayBuffer);
        this.sounds.set(key, audioBuffer);
      } catch (e) {
        logger.warn(`Failed to load sound ${key}, falling back to generated`, e);
      }
    });

    await Promise.all(promises);

    // Fill missing sounds with generated ones
    this.generateSounds();
  }

  private generateSounds() {
    if (!this.audioContext) return;

    // Helper to conditionally set if not exists
    const setIfNotExists = (key: string, generator: () => AudioBuffer) => {
      if (!this.sounds.has(key)) {
        this.sounds.set(key, generator());
      }
    };

    // Quest completion sound (coin drop)
    setIfNotExists('questComplete', () => this.generateCoinSound());

    // Level up sound (fanfare)
    setIfNotExists('levelUp', () => this.generateFanfareSound());

    // Button click sound (sword clang)
    setIfNotExists('buttonClick', () => this.generateSwordSound());

    // Achievement unlock sound (magic chime)
    setIfNotExists('achievement', () => this.generateMagicSound());

    // Error sound (dull thud)
    setIfNotExists('error', () => this.generateErrorSound());

    // Success sound (bell chime)
    setIfNotExists('success', () => this.generateBellSound());

    // Hover sound (subtle whoosh)
    setIfNotExists('hover', () => this.generateWhooshSound());

    // Streak sound (fire crackle)
    setIfNotExists('streak', () => this.generateFireSound());

    // Medieval RPG Game Action Sounds
    setIfNotExists('diceRoll', () => this.generateDiceRollSound());
    setIfNotExists('petFeed', () => this.generatePetFeedSound());
    setIfNotExists('etherLaunch', () => this.generateEtherLaunchSound());
    setIfNotExists('virtueToast', () => this.generateVirtueToastSound());
    setIfNotExists('zenBowl', () => this.generateZenBowlSound());
    setIfNotExists('bardLute', () => this.generateBardLuteSound());
    setIfNotExists('heraldFanfare', () => this.generateHeraldFanfareSound());

    // New procedural fallbacks
    setIfNotExists('monsterSpawn', () => this.generateErrorSound()); // Ominous thud
    setIfNotExists('battleWin', () => this.generateSwordSound());
    setIfNotExists('battleLoss', () => this.generateErrorSound());
    setIfNotExists('allianceOath', () => this.generateMagicSound());
    setIfNotExists('dungeonChallenge', () => this.generateWhooshSound());
    setIfNotExists('packRip', () => this.generatePackRipSound());
    setIfNotExists('packTearTick', () => this.generatePackTearTickSound());
    setIfNotExists('coinScratch', () => this.generateCoinScratchSound());
    setIfNotExists('matchChime', () => this.generateMatchChimeSound());
    setIfNotExists('woodSlide', () => this.generateWoodSlideSound());
    setIfNotExists('waxSeal', () => this.generateWaxSealSound());
  }

  private generateCoinScratchSound(): AudioBuffer {
    if (!this.audioContext) return null as any;
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.08;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    let prev = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const white = Math.random() * 2 - 1;
      const metallic = white - prev * 0.82;
      prev = white;
      const grain = 0.7 + 0.3 * Math.sin(2 * Math.PI * 1900 * t);
      const env = Math.sin((Math.PI * t) / duration);
      data[i] = metallic * grain * env * 0.16;
    }
    return buffer;
  }

  private generateMatchChimeSound(): AudioBuffer {
    if (!this.audioContext) return null as any;
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.45;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Gentle two-note rising fifth (A4 -> E5) for calm 2/3 match anticipation
      const note1 = t < 0.2 ? Math.sin(2 * Math.PI * 440 * t) * Math.exp(-t * 9) : 0;
      const note2 = t >= 0.1 ? Math.sin(2 * Math.PI * 659.25 * (t - 0.1)) * Math.exp(-(t - 0.1) * 7.5) : 0;
      data[i] = (note1 * 0.18 + note2 * 0.22);
    }
    return buffer;
  }

  private generateWoodSlideSound(): AudioBuffer {
    if (!this.audioContext) return null as any;
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.12;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Soft wooden block clack/thud
      const body = Math.sin(2 * Math.PI * (240 - t * 650) * t) * Math.exp(-t * 32);
      const knock = Math.sin(2 * Math.PI * 520 * t) * Math.exp(-t * 55) * 0.4;
      data[i] = (body * 0.32 + knock * 0.18);
    }
    return buffer;
  }

  private generateWaxSealSound(): AudioBuffer {
    if (!this.audioContext) return null as any;
    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.24;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Soft tactile stamp thud followed by a crisp warm coin chime
      const stamp = t < 0.06 ? Math.sin(2 * Math.PI * 165 * t) * Math.exp(-t * 45) * 0.35 : 0;
      const chime = t >= 0.03 ? (Math.sin(2 * Math.PI * 784 * (t - 0.03)) + 0.5 * Math.sin(2 * Math.PI * 1174.66 * (t - 0.03))) * Math.exp(-(t - 0.03) * 14) * 0.16 : 0;
      data[i] = stamp + chime;
    }
    return buffer;
  }

  private generatePackTearTickSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.09;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    let lastOut = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      const white = Math.random() * 2 - 1;
      const crisp = white - lastOut * 0.78;
      lastOut = white;
      const crinkle = 0.65 + 0.35 * Math.sin(2 * Math.PI * 52 * t);
      const env = Math.min(1, t / 0.008) * Math.exp(-t * 28);
      data[i] = crisp * 0.42 * crinkle * env;
    }

    return buffer;
  }

  private generatePackRipSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.42;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    let last1 = 0;
    let last2 = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Rich layered foil zip-rip + bright metallic crinkle + soft release pop
      const white = Math.random() * 2 - 1;
      const hp = white - last1 * 0.72 + last2 * 0.18;
      last2 = last1;
      last1 = white;

      // Rapid rhythmic tooth-tear modulation (simulates perforated foil ripping)
      const toothRip = 0.6 + 0.4 * Math.sin(2 * Math.PI * (34 + t * 55) * t);
      const bodyEnv = Math.min(1, t / 0.02) * (t < 0.28 ? 1 : Math.exp(-(t - 0.28) * 18));
      const pop =
        t > 0.26 && t < 0.33
          ? Math.sin(2 * Math.PI * (780 + (t - 0.26) * 2600) * (t - 0.26)) *
            Math.exp(-(t - 0.26) * 42) *
            0.24
          : 0;
      const shimmer =
        t > 0.28
          ? Math.sin(2 * Math.PI * 1046.5 * (t - 0.28)) *
            Math.exp(-(t - 0.28) * 14) *
            0.12
          : 0;

      data[i] = Math.max(-1, Math.min(1, hp * 0.55 * toothRip * bodyEnv + pop + shimmer));
    }

    return buffer;
  }

  private generateCoinSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.3;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Generate a coin drop sound with multiple frequencies
      const freq1 = 800 * Math.exp(-t * 3);
      const freq2 = 1200 * Math.exp(-t * 4);
      const envelope = Math.exp(-t * 8);
      data[i] = (Math.sin(2 * Math.PI * freq1 * t) + Math.sin(2 * Math.PI * freq2 * t)) * envelope * 0.3;
    }

    return buffer;
  }

  private generateFanfareSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 1.0;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Generate a triumphant fanfare
      const freq1 = 523.25; // C5
      const freq2 = 659.25; // E5
      const freq3 = 783.99; // G5
      const envelope = Math.exp(-t * 2) * (1 - Math.exp(-t * 10));
      data[i] = (Math.sin(2 * Math.PI * freq1 * t) +
        Math.sin(2 * Math.PI * freq2 * t) +
        Math.sin(2 * Math.PI * freq3 * t)) * envelope * 0.2;
    }

    return buffer;
  }

  private generateSwordSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.2;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Generate a metallic clang
      const freq = 2000 * Math.exp(-t * 5);
      const envelope = Math.exp(-t * 15);
      data[i] = Math.sin(2 * Math.PI * freq * t) * envelope * 0.4;
    }

    return buffer;
  }

  private generateMagicSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.8;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Generate a magical chime
      const freq1 = 1046.5; // C6
      const freq2 = 1318.5; // E6
      const freq3 = 1568.0; // G6
      const envelope = Math.exp(-t * 1.5) * Math.sin(2 * Math.PI * 2 * t);
      data[i] = (Math.sin(2 * Math.PI * freq1 * t) +
        Math.sin(2 * Math.PI * freq2 * t) +
        Math.sin(2 * Math.PI * freq3 * t)) * envelope * 0.25;
    }

    return buffer;
  }

  private generateErrorSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.4;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Generate a dull error sound
      const freq = 200 * Math.exp(-t * 2);
      const envelope = Math.exp(-t * 8);
      data[i] = Math.sin(2 * Math.PI * freq * t) * envelope * 0.3;
    }

    return buffer;
  }

  private generateBellSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.6;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Generate a bell chime
      const freq = 880; // A5
      const envelope = Math.exp(-t * 3) * (1 - Math.exp(-t * 20));
      data[i] = Math.sin(2 * Math.PI * freq * t) * envelope * 0.3;
    }

    return buffer;
  }

  private generateWhooshSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.1;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Generate a subtle whoosh
      const freq = 1000 * Math.exp(-t * 10);
      const envelope = Math.exp(-t * 20);
      data[i] = Math.sin(2 * Math.PI * freq * t) * envelope * 0.1;
    }

    return buffer;
  }

  private generateFireSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.5;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Generate a fire crackle
      const freq = 300 + Math.random() * 200;
      const envelope = Math.exp(-t * 4);
      data[i] = Math.sin(2 * Math.PI * freq * t) * envelope * 0.2;
    }

    return buffer;
  }

  private generateDiceRollSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.6;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Simulate multiple wooden dice tumbles on oak table
      let sample = 0;
      [0.0, 0.12, 0.25, 0.38, 0.45].forEach(impactTime => {
        if (t >= impactTime) {
          const dt = t - impactTime;
          const freq = 450 * Math.exp(-dt * 20);
          const env = Math.exp(-dt * 30);
          sample += (Math.sin(2 * Math.PI * freq * dt) + (Math.random() * 0.3)) * env * 0.25;
        }
      });
      data[i] = sample;
    }

    return buffer;
  }

  private generatePetFeedSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 0.5;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Cute dual-harmonic chime + sparkle crunch
      const f1 = 880 * Math.exp(-t * 2);
      const f2 = 1320 * Math.exp(-t * 2.5);
      const env = Math.exp(-t * 4) * (1 - Math.exp(-t * 30));
      const crunch = (Math.random() - 0.5) * Math.exp(-t * 15) * 0.1;
      data[i] = ((Math.sin(2 * Math.PI * f1 * t) + Math.sin(2 * Math.PI * f2 * t)) * 0.2 + crunch) * env;
    }

    return buffer;
  }

  private generateEtherLaunchSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 1.2;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Deep soaring wind sweep with rising pitch resonances
      const freq = 150 + (t * 400);
      const noise = (Math.random() - 0.5) * 0.2;
      const env = Math.sin(Math.PI * (t / duration));
      data[i] = (Math.sin(2 * Math.PI * freq * t) * 0.3 + noise) * env * 0.3;
    }

    return buffer;
  }

  private generateVirtueToastSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 1.4;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Cathedral brass chime triad (F5, A5, C6)
      const f1 = 698.46;
      const f2 = 880.00;
      const f3 = 1046.50;
      const env = Math.exp(-t * 1.8) * (1 - Math.exp(-t * 40));
      data[i] = (Math.sin(2 * Math.PI * f1 * t) + Math.sin(2 * Math.PI * f2 * t) + Math.sin(2 * Math.PI * f3 * t)) * env * 0.15;
    }

    return buffer;
  }

  private generateZenBowlSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 2.4;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // 432Hz sacred harmonic tuning with warm resonant overtones and serene decay
      const f1 = 432.0;
      const f2 = 864.0;
      const f3 = 1296.0;
      const beat = 1 + 0.03 * Math.sin(2 * Math.PI * 3.5 * t);
      const env = Math.exp(-t * 1.1) * (1 - Math.exp(-t * 60));
      data[i] = (Math.sin(2 * Math.PI * f1 * t * beat) * 0.35 +
                 Math.sin(2 * Math.PI * f2 * t) * 0.12 +
                 Math.sin(2 * Math.PI * f3 * t) * 0.04) * env * 0.25;
    }

    return buffer;
  }

  private generateBardLuteSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 2.2;
    const buffer = this.audioContext.createBuffer(1, sampleRate * duration, sampleRate);
    const data = buffer.getChannelData(0);

    // Arpeggio notes (D4, A4, D5, F#5) plucked sequentially
    const notes = [
      { freq: 293.66, time: 0.00 },
      { freq: 440.00, time: 0.22 },
      { freq: 587.33, time: 0.44 },
      { freq: 739.99, time: 0.66 },
    ];

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      let sample = 0;

      for (const note of notes) {
        if (t >= note.time) {
          const noteTime = t - note.time;
          const env = Math.exp(-noteTime * 3.5) * (1 - Math.exp(-noteTime * 80));
          const pluck = Math.sin(2 * Math.PI * note.freq * noteTime) * 0.25 +
                        Math.sin(2 * Math.PI * (note.freq * 2) * noteTime) * 0.12 +
                        Math.sin(2 * Math.PI * (note.freq * 3) * noteTime) * 0.05;
          sample += pluck * env;
        }
      }
      data[i] = sample * 0.4;
    }

    return buffer;
  }

  private generateHeraldFanfareSound(): AudioBuffer {
    if (!this.audioContext) return null as any;

    const sampleRate = this.audioContext.sampleRate;
    const duration = 1.6;
    const buffer = this.audioContext.createBuffer(1, Math.floor(sampleRate * duration), sampleRate);
    const data = buffer.getChannelData(0);

    // Triumphant royal brass fanfare arpeggio: C4, G4, C5, E5, G5 (longer sustained chord)
    const notes = [
      { freq: 261.63, start: 0.0, duration: 0.22 }, // C4
      { freq: 392.00, start: 0.20, duration: 0.22 }, // G4
      { freq: 523.25, start: 0.40, duration: 0.30 }, // C5
      { freq: 659.25, start: 0.65, duration: 0.35 }, // E5
      { freq: 783.99, start: 0.95, duration: 0.65 }, // G5 (sustained peak)
    ];

    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      let sample = 0;

      for (const note of notes) {
        if (t >= note.start && t < note.start + note.duration) {
          const noteTime = t - note.start;
          const attack = Math.min(1, noteTime / 0.03);
          const decay = Math.max(0, 1 - (noteTime / note.duration));
          const env = attack * decay;

          // Rich brass harmonics: fundamental + 2nd + 3rd + 4th + 5th harmonics
          const fundamental = Math.sin(2 * Math.PI * note.freq * noteTime);
          const h2 = Math.sin(2 * Math.PI * (note.freq * 2) * noteTime) * 0.55;
          const h3 = Math.sin(2 * Math.PI * (note.freq * 3) * noteTime) * 0.35;
          const h4 = Math.sin(2 * Math.PI * (note.freq * 4) * noteTime) * 0.20;
          const h5 = Math.sin(2 * Math.PI * (note.freq * 5) * noteTime) * 0.10;

          const brassTone = (fundamental + h2 + h3 + h4 + h5) / 2.2;
          sample += brassTone * env;
        }
      }
      data[i] = sample * 0.45;
    }

    return buffer;
  }

  // Play a sound (lazy-initializes AudioContext + procedural buffers on first play)
  async play(soundName: string): Promise<void> {
    if (!this.isEnabled || !isAudioGloballyEnabled()) {
      return;
    }

    if (!this.initialized) {
      await this.initialize();
    }

    if (!this.audioContext || !this.sounds.has(soundName)) {
      return;
    }

    try {
      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume();
      }

      const buffer = this.sounds.get(soundName);
      if (!buffer) return;

      const source = this.audioContext.createBufferSource();
      const gainNode = this.audioContext.createGain();

      source.buffer = buffer;
      gainNode.gain.value = this.volume;

      source.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      source.start();
    } catch (error) {
      logger.warn('Failed to play sound:', error);
    }
  }

  // Enable/disable sounds
  setEnabled(enabled: boolean): void {
    this.isEnabled = enabled;
    localStorage.setItem('medieval-sounds-enabled', enabled.toString());
  }

  // Get enabled state
  getEnabled(): boolean {
    return this.isEnabled;
  }

  // Set volume
  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(1, volume));
    localStorage.setItem('medieval-sounds-volume', this.volume.toString());
  }

  // Get volume
  getVolume(): number {
    return this.volume;
  }

  // Load settings from localStorage
  loadSettings(): void {
    const enabled = localStorage.getItem('medieval-sounds-enabled');
    if (enabled !== null) {
      this.isEnabled = enabled === 'true';
    }

    const volume = localStorage.getItem('medieval-sounds-volume');
    if (volume !== null) {
      this.volume = parseFloat(volume);
    }
  }

  // Save settings to localStorage
  saveSettings(): void {
    localStorage.setItem('medieval-sounds-enabled', this.isEnabled.toString());
    localStorage.setItem('medieval-sounds-volume', this.volume.toString());
  }
}

// Create singleton instance - lazily or with checks
export const soundManager = new SoundManager();

// React hook for sound management
export function useSound() {
  const [isEnabled, setIsEnabled] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    // Initialize settings only on client
    if (typeof window !== 'undefined') {
      soundManager.loadSettings();
      setIsEnabled(soundManager.getEnabled());
      setVolume(soundManager.getVolume());
    }
  }, []);

  const playSound = useCallback(async (soundName: string) => {
    if (!isClient) return;
    await soundManager.play(soundName);
  }, [isClient]);

  const toggleSounds = useCallback(() => {
    if (!isClient) return;
    const newEnabled = !isEnabled;
    setIsEnabled(newEnabled);
    soundManager.setEnabled(newEnabled);
    soundManager.saveSettings();
  }, [isEnabled, isClient]);

  const updateVolume = useCallback((newVolume: number) => {
    if (!isClient) return;
    setVolume(newVolume);
    soundManager.setVolume(newVolume);
    soundManager.saveSettings();
  }, [isClient]);

  return {
    isEnabled,
    volume,
    playSound,
    toggleSounds,
    updateVolume,
  };
}

// Helper function that strictly checks whether audio/SFX is enabled across settings and avatar menu
export function isAudioGloballyEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  // 1. Check medieval-sounds-enabled setting (Settings page)
  const medievalSetting = localStorage.getItem('medieval-sounds-enabled');
  if (medievalSetting === 'false') return false;

  // 2. Check audio-settings (Avatar menu & AudioProvider)
  try {
    const audioSettings = localStorage.getItem('audio-settings');
    if (audioSettings) {
      const parsed = JSON.parse(audioSettings);
      if (parsed.sfxEnabled === false && parsed.musicEnabled === false) return false;
      if (parsed.sfxEnabled === false) return false;
    }
  } catch {}

  return true;
}

// Helper function that strictly checks global audio setting before playing
export function playSFX(soundName: string) {
  if (!isAudioGloballyEnabled()) return;
  soundManager.loadSettings();
  soundManager.play(soundName);
}

// Sound effect constants
export const SOUNDS = {
  QUEST_COMPLETE: 'questComplete',
  LEVEL_UP: 'levelUp',
  BUTTON_CLICK: 'buttonClick',
  ACHIEVEMENT: 'achievement',
  ERROR: 'error',
  SUCCESS: 'success',
  HOVER: 'hover',
  STREAK: 'streak',
  MONSTER_SPAWN: 'monsterSpawn',
  BATTLE_WIN: 'battleWin',
  BATTLE_LOSS: 'battleLoss',
  ALLIANCE_OATH: 'allianceOath',
  DUNGEON_CHALLENGE: 'dungeonChallenge',
  DICE_ROLL: 'diceRoll',
  PET_FEED: 'petFeed',
  ETHER_LAUNCH: 'etherLaunch',
  VIRTUE_TOAST: 'virtueToast',
  ZEN_BOWL: 'zenBowl',
  BARD_LUTE: 'bardLute',
  HERALD_FANFARE: 'heraldFanfare',
} as const;
