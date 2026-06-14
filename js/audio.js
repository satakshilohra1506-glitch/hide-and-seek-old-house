// ============================================
// AUDIO.JS - Audio Management
// ============================================

class AudioManager {
    constructor() {
        this.backgroundMusic = null;
        this.soundEffects = {};
        this.masterVolume = 0.7;
        this.musicEnabled = true;
        this.sfxEnabled = true;
        this.initAudio();
    }

    initAudio() {
        // Initialize audio context
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        // Setup volume control
        const volumeControl = document.getElementById('volumeControl');
        if (volumeControl) {
            volumeControl.addEventListener('change', (e) => {
                this.masterVolume = e.target.value / 100;
            });
        }
        
        // Setup music toggle
        const musicToggle = document.getElementById('musicToggle');
        if (musicToggle) {
            musicToggle.addEventListener('change', (e) => {
                this.musicEnabled = e.target.checked;
                if (this.musicEnabled && this.backgroundMusic) {
                    this.backgroundMusic.play();
                } else if (this.backgroundMusic) {
                    this.backgroundMusic.pause();
                }
            });
        }
        
        // Setup SFX toggle
        const sfxToggle = document.getElementById('sfxToggle');
        if (sfxToggle) {
            sfxToggle.addEventListener('change', (e) => {
                this.sfxEnabled = e.target.checked;
            });
        }
    }

    playBackgroundMusic() {
        if (!this.musicEnabled) return;
        
        // Create atmospheric background music using Web Audio API
        this.createAtmosphericMusic();
    }

    createAtmosphericMusic() {
        // Generate atmospheric tones
        const osc1 = this.audioContext.createOscillator();
        const osc2 = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        const lfo = this.audioContext.createOscillator();
        const lfoGain = this.audioContext.createGain();
        
        osc1.type = 'sine';
        osc2.type = 'sine';
        lfo.type = 'sine';
        
        osc1.frequency.value = 110; // A2
        osc2.frequency.value = 165; // E3
        lfo.frequency.value = 0.5; // Slow modulation
        
        lfoGain.gain.value = 50;
        gain.gain.value = this.masterVolume * 0.1;
        
        osc1.connect(gain);
        osc2.connect(gain);
        lfo.connect(lfoGain);
        lfoGain.connect(osc1.frequency);
        gain.connect(this.audioContext.destination);
        
        osc1.start();
        osc2.start();
        lfo.start();
        
        // Store for later stop
        this.musicOscillators = [osc1, osc2, lfo];
    }

    playSoundEffect(effectName) {
        if (!this.sfxEnabled) return;
        
        switch(effectName) {
            case 'playerFound':
                this.playTone(440, 0.1);
                break;
            case 'seekerStarted':
                this.playTone(880, 0.3);
                break;
            case 'puzzleSolved':
                this.playTone(523, 0.2);
                this.playTone(659, 0.2, 0.2);
                this.playTone(784, 0.2, 0.4);
                break;
            case 'keyCrafted':
                this.playTone(800, 0.15);
                this.playTone(900, 0.15, 0.15);
                break;
            case 'error':
                this.playTone(200, 0.2);
                break;
        }
    }

    playTone(frequency, duration, delay = 0) {
        const osc = this.audioContext.createOscillator();
        const gain = this.audioContext.createGain();
        
        osc.frequency.value = frequency;
        osc.type = 'sine';
        
        gain.gain.setValueAtTime(this.masterVolume * 0.2, this.audioContext.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
        
        osc.connect(gain);
        gain.connect(this.audioContext.destination);
        
        const startTime = this.audioContext.currentTime + delay;
        osc.start(startTime);
        osc.stop(startTime + duration);
    }

    stopBackgroundMusic() {
        if (this.musicOscillators) {
            for (const osc of this.musicOscillators) {
                osc.stop();
            }
            this.musicOscillators = null;
        }
    }
}
