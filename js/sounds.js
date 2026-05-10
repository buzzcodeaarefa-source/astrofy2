// Astrofy Sound Engine - Web Audio API Implementation
// Generates futuristic space sounds procedurally without external files.

const SoundManager = {
    audioCtx: null,
    ambienceNodes: null,
    enabled: localStorage.getItem('astro_sound') !== 'false',

    init() {
        if (!this.audioCtx) {
            this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.audioCtx.state === 'suspended') {
            this.audioCtx.resume();
        }
    },

    isEnabled() {
        return localStorage.getItem('astro_sound') !== 'false';
    },

    playTick() {
        if (!this.isEnabled()) return;
        this.init();
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, this.audioCtx.currentTime);
        
        gain.gain.setValueAtTime(0.1, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.1);
        
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        
        osc.start();
        osc.stop(this.audioCtx.currentTime + 0.1);
    },

    playCorrect() {
        if (!this.isEnabled()) return;
        this.init();
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, this.audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, this.audioCtx.currentTime + 0.2);
        
        gain.gain.setValueAtTime(0.2, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.3);
        
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        
        osc.start();
        osc.stop(this.audioCtx.currentTime + 0.3);
    },

    playWrong() {
        if (!this.isEnabled()) return;
        this.init();
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, this.audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(50, this.audioCtx.currentTime + 0.3);
        
        gain.gain.setValueAtTime(0.1, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.4);
        
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        
        osc.start();
        osc.stop(this.audioCtx.currentTime + 0.4);
    },

    playClick() {
        if (!this.isEnabled()) return;
        this.init();
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, this.audioCtx.currentTime);
        
        gain.gain.setValueAtTime(0.05, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + 0.05);
        
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        
        osc.start();
        osc.stop(this.audioCtx.currentTime + 0.05);
    },

    startAmbience() {
        if (!this.isEnabled() || this.ambienceNodes) return;
        this.init();
        
        const masterGain = this.audioCtx.createGain();
        masterGain.gain.setValueAtTime(0, this.audioCtx.currentTime);
        masterGain.gain.linearRampToValueAtTime(0.15, this.audioCtx.currentTime + 3); // Slightly louder
        
        // Deep Drone
        const osc1 = this.audioCtx.createOscillator();
        const osc2 = this.audioCtx.createOscillator();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(55, this.audioCtx.currentTime);
        osc2.type = 'sawtooth';
        osc2.frequency.setValueAtTime(55.5, this.audioCtx.currentTime);
        
        const lowPass = this.audioCtx.createBiquadFilter();
        lowPass.type = 'lowpass';
        lowPass.frequency.setValueAtTime(200, this.audioCtx.currentTime);

        // Melodic Arpeggio (Futuristic feel)
        const synth = this.audioCtx.createOscillator();
        const synthGain = this.audioCtx.createGain();
        synth.type = 'sine';
        synthGain.gain.setValueAtTime(0, this.audioCtx.currentTime);
        
        const notes = [220, 261.63, 329.63, 392]; // Am7 chord
        let noteIdx = 0;
        const playNextNote = () => {
            if (!this.ambienceNodes) return;
            const now = this.audioCtx.currentTime;
            synth.frequency.exponentialRampToValueAtTime(notes[noteIdx], now + 0.1);
            synthGain.gain.cancelScheduledValues(now);
            synthGain.gain.setValueAtTime(0.02, now);
            synthGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
            noteIdx = (noteIdx + 1) % notes.length;
            setTimeout(playNextNote, 2000);
        };

        osc1.connect(lowPass);
        osc2.connect(lowPass);
        lowPass.connect(masterGain);
        
        synth.connect(synthGain);
        synthGain.connect(masterGain);
        
        masterGain.connect(this.audioCtx.destination);

        osc1.start();
        osc2.start();
        synth.start();
        
        this.ambienceNodes = { osc1, osc2, synth, masterGain };
        playNextNote();
    },

    stopAmbience() {
        if (this.ambienceNodes) {
            const { osc1, osc2, synth, masterGain } = this.ambienceNodes;
            masterGain.gain.linearRampToValueAtTime(0, this.audioCtx.currentTime + 1);
            setTimeout(() => {
                osc1.stop();
                osc2.stop();
                synth.stop();
                this.ambienceNodes = null;
            }, 1000);
        }
    }
};

// Global click/interaction listener to resume context and start audio
const handleInteraction = () => {
    SoundManager.init();
    SoundManager.startAmbience();
};

document.addEventListener('mousedown', handleInteraction, { once: true });
document.addEventListener('touchstart', handleInteraction, { once: true });
document.addEventListener('keydown', handleInteraction, { once: true });

document.addEventListener('click', (e) => {
    SoundManager.init(); // Always ensure context is active
    if (e.target.tagName === 'BUTTON' || e.target.closest('.btn') || e.target.closest('.menu-item')) {
        SoundManager.playClick();
    }
});
