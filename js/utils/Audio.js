export class AudioManager {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.enabled = true;
        this.volume = 0.3;
        this._lastShoot = 0;
        this.SHOOT_NOTES = [261, 293, 329, 349, 392];
    }

    init() {
        if (this.ctx) return;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = this.volume;
            this.masterGain.connect(this.ctx.destination);
        } catch (e) {
            this.enabled = false;
        }
    }

    resume() {
        if (!this.ctx) this.init();
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    }

    _tone(freq, type, duration, vol, freqEnd, filterFreq) {
        if (!this.enabled || !this.ctx) return;
        if (this.ctx.state === 'suspended') return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now);
        if (freqEnd !== undefined) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(freqEnd, 20), now + duration * 0.9);
        }
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(vol, now + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        let last = gain;
        if (filterFreq) {
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = filterFreq;
            filter.Q.value = 1;
            osc.connect(filter);
            filter.connect(gain);
        } else {
            osc.connect(gain);
        }
        last.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + duration);
    }

    _noise(duration, vol, filterFreq = 1200) {
        if (!this.enabled || !this.ctx) return;
        if (this.ctx.state === 'suspended') return;
        const now = this.ctx.currentTime;
        const bufferSize = Math.floor(this.ctx.sampleRate * duration);
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize * 0.5);
        const src = this.ctx.createBufferSource();
        src.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = filterFreq;
        filter.Q.value = 0.7;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        src.start(now);
    }

    playShoot() {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        if (now - this._lastShoot < 0.09) return;
        this._lastShoot = now;
        const base = this.SHOOT_NOTES[Math.floor(Math.random() * this.SHOOT_NOTES.length)] * (0.98 + Math.random() * 0.04);
        const volJitter = 0.9 + Math.random() * 0.2;
        // click transient
        this._tone(1800 + Math.random() * 400, 'sine', 0.018, 0.035 * volJitter, 900);
        // body
        this._tone(base, 'triangle', 0.055, 0.038 * volJitter, base * 0.5, 1400);
        // air tail
        this._noise(0.06, 0.012, 900 + Math.random() * 300);
    }

    playHit(isCrit = false) {
        if (isCrit) {
            this._tone(480, 'sine', 0.1, 0.14, 110, 1800);
            this._tone(920, 'triangle', 0.07, 0.09, 380, 2200);
            this._tone(1400, 'sine', 0.04, 0.05, 700);
            this._noise(0.05, 0.04, 2800);
        } else {
            const f = 260 + Math.random() * 40;
            this._tone(f, 'sine', 0.07, 0.11, 70, 1200);
            this._tone(f * 2.02, 'triangle', 0.03, 0.04, f, 2000);
            this._noise(0.025, 0.018, 2200);
        }
    }

    playKill() {
        const base = 200 + Math.random() * 20;
        this._tone(base, 'sine', 0.16, 0.16, 70, 800);
        setTimeout(() => this._tone(440 + Math.random() * 20, 'triangle', 0.11, 0.11, 520, 1800), 55);
        setTimeout(() => this._tone(660 + Math.random() * 20, 'sine', 0.13, 0.08, 880, 2200), 115);
        this._noise(0.08, 0.05, 1800);
        setTimeout(() => this._noise(0.04, 0.025, 3200), 30);
    }

    playPickup() {
        const f = 580 + Math.random() * 40;
        this._tone(f, 'sine', 0.1, 0.1, 920, 2000);
        setTimeout(() => this._tone(920 + Math.random() * 30, 'sine', 0.08, 0.06, 1200), 45);
    }

    playXpPick() {
        const f = 780 + Math.random() * 60;
        this._tone(f, 'sine', 0.07, 0.07, 1120, 2200);
        this._tone(f * 1.5, 'triangle', 0.04, 0.025, f * 1.8);
    }

    playCoin() {
        const f = 1180 + Math.random() * 80;
        this._tone(f, 'sine', 0.09, 0.09, 1580, 2400);
        setTimeout(() => this._tone(1580 + Math.random() * 40, 'sine', 0.07, 0.055, 1860, 2600), 65);
        this._tone(f * 2, 'triangle', 0.03, 0.02, f * 2.2);
    }

    playExpand() {
        this._tone(88, 'sine', 0.48, 0.22, 42, 600);
        setTimeout(() => this._tone(175 + Math.random() * 10, 'triangle', 0.36, 0.15, 235, 1200), 110);
        setTimeout(() => this._tone(350 + Math.random() * 20, 'sine', 0.28, 0.1, 470, 1800), 240);
        this._noise(0.28, 0.035, 380);
    }

    playLevelUp() {
        const notes = [523, 659, 784, 1046];
        notes.forEach((f, i) => {
            const jitter = 0.98 + Math.random() * 0.04;
            setTimeout(() => {
                this._tone(f * jitter, 'sine', 0.24, 0.13, f * jitter * 1.015, 2400);
                this._tone(f * jitter * 2, 'triangle', 0.08, 0.03, f * jitter * 2.02);
            }, i * 85);
        });
        setTimeout(() => this._noise(0.12, 0.035, 4000), 300);
    }

    playFragmentDeliver() {
        const f = 380 + Math.random() * 30;
        this._tone(f, 'triangle', 0.14, 0.11, 680, 1600);
        setTimeout(() => this._tone(680 + Math.random() * 30, 'sine', 0.11, 0.085, 980, 2200), 75);
        this._tone(1500 + Math.random() * 200, 'sine', 0.04, 0.03, 900);
    }

    playLowHp() {
        this._tone(58, 'sine', 0.38, 0.07, 53, 400);
    }

    toggleMute() {
        this.enabled = !this.enabled;
        if (this.masterGain) this.masterGain.gain.value = this.enabled ? this.volume : 0;
        return this.enabled;
    }
}
