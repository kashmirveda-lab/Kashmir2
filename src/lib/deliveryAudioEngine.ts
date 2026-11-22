export type DeliveryFilmSceneType = 'snow' | 'rain' | 'sun' | 'home';

const NARRATION_HI =
  'कश्मीर से लेकर कन्याकुमारी तक — चाहे बर्फ़बारी हो, तेज़ बारिश हो, या चिलचिलाती धूप, कश्मीर आयुर्वेदा अपना हर शुद्ध उत्पाद भारत के हर राज्य में प्रत्येक ग्राहक तक पूरी सुरक्षा और विश्वास के साथ पहुँचाता है।';

const NARRATION_EN =
  'From Kashmir to Kanyakumari — through heavy snowfall, pouring monsoon rain, or bright summer sun, Kashmir Ayurveda safely delivers every pure formulation across every state of India.';

class DeliveryAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseSource: AudioBufferSourceNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private isEnabled = false;
  private hasSpokenThisSession = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private startAmbientNodes() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    if (!this.noiseSource) {
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.06;
      }

      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 420;
      filter.Q.value = 0.7;

      const noiseGain = ctx.createGain();
      noiseGain.gain.value = 0.4;

      source.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.masterGain);
      source.start();

      this.noiseSource = source;
      this.filterNode = filter;
    }

    if (!this.engineOsc) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = 64;

      const engFilter = ctx.createBiquadFilter();
      engFilter.type = 'lowpass';
      engFilter.frequency.value = 140;

      const engGain = ctx.createGain();
      engGain.gain.value = 0.038;

      osc.connect(engFilter);
      engFilter.connect(engGain);
      engGain.connect(this.masterGain);
      osc.start();

      this.engineOsc = osc;
      this.engineGain = engGain;
    }
  }

  public playWarmChime() {
    if (!this.isEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.11);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.055, now + idx * 0.11 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.11 + 1.05);

      osc.connect(gain);
      gain.connect(this.masterGain!);
      osc.start(now + idx * 0.11);
      osc.stop(now + idx * 0.11 + 1.1);
    });
  }

  public setSceneMood(sceneType: DeliveryFilmSceneType) {
    if (!this.isEnabled || !this.ctx || !this.filterNode || !this.engineGain) return;
    const now = this.ctx.currentTime;

    if (sceneType === 'snow') {
      this.filterNode.type = 'bandpass';
      this.filterNode.frequency.setTargetAtTime(360, now, 0.4);
      this.filterNode.Q.setTargetAtTime(1.1, now, 0.4);
      this.engineGain.gain.setTargetAtTime(0.042, now, 0.3);
    } else if (sceneType === 'rain') {
      this.filterNode.type = 'bandpass';
      this.filterNode.frequency.setTargetAtTime(1450, now, 0.4);
      this.filterNode.Q.setTargetAtTime(0.45, now, 0.4);
      this.engineGain.gain.setTargetAtTime(0.032, now, 0.3);
    } else if (sceneType === 'sun') {
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.setTargetAtTime(520, now, 0.4);
      this.engineGain.gain.setTargetAtTime(0.018, now, 0.3);
    } else {
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.setTargetAtTime(260, now, 0.4);
      this.engineGain.gain.setTargetAtTime(0.006, now, 0.3);
      this.playWarmChime();
    }
  }

  public speakPromise(lang: 'en' | 'hi', force = false) {
    if (!this.isEnabled) return;
    if (this.hasSpokenThisSession && !force) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    try {
      window.speechSynthesis.cancel();
      const text = lang === 'hi' ? NARRATION_HI : NARRATION_EN;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
      utterance.rate = lang === 'hi' ? 0.94 : 0.96;
      utterance.pitch = 1.0;
      utterance.volume = 0.92;

      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => v.lang.toLowerCase().startsWith(lang === 'hi' ? 'hi' : 'en-in')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(lang === 'hi' ? 'hi' : 'en'));
      if (preferred) {
        utterance.voice = preferred;
      }

      this.hasSpokenThisSession = true;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Optional browser speech support
    }
  }

  public enable(sceneType: DeliveryFilmSceneType, lang: 'en' | 'hi', speakNow = true) {
    this.isEnabled = true;
    this.startAmbientNodes();
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.28, this.ctx.currentTime, 0.25);
    }
    this.setSceneMood(sceneType);
    if (speakNow) {
      this.speakPromise(lang, true);
    }
  }

  public disable() {
    this.isEnabled = false;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.15);
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  public dispose() {
    this.disable();
    if (this.noiseSource) {
      try {
        this.noiseSource.stop();
      } catch {
        // Ignore
      }
      this.noiseSource = null;
    }
    if (this.engineOsc) {
      try {
        this.engineOsc.stop();
      } catch {
        // Ignore
      }
      this.engineOsc = null;
    }
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
  }
}

export const deliveryAudioEngine = new DeliveryAudioEngine();
export { NARRATION_EN, NARRATION_HI };
