import { AUDIO_CONFIG, SWARAS, GAME_CONFIG } from './constants.js';

export class AudioController {
    constructor() {
        this.audioContext = null;
        this.analyser = null;
        this.microphone = null;
        this.bufferLength = 0;
        this.dataArray = null;
        this.isListening = false;
        this.currentPitch = 0;
        this.currentNote = null;
        this.rootFreq = AUDIO_CONFIG.ROOT_FREQ;
    }

    async start(rootFreq) {
        if (rootFreq) {
            this.rootFreq = rootFreq;
        }
        if (this.isListening) return;

        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

            this.microphone = this.audioContext.createMediaStreamSource(stream);
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 2048;

            this.microphone.connect(this.analyser);

            this.bufferLength = this.analyser.fftSize;
            this.dataArray = new Float32Array(this.bufferLength);

            this.isListening = true;
            this.updatePitch();
        } catch (err) {
            console.error("Error accessing microphone:", err);
            alert("Microphone access is required for Voice Mode.");
        }
    }

    stop() {
        if (this.audioContext) {
            this.audioContext.close();
            this.isListening = false;
        }
    }

    updatePitch() {
        if (!this.isListening) return;

        this.analyser.getFloatTimeDomainData(this.dataArray);
        const pitch = this.autoCorrelate(this.dataArray, this.audioContext.sampleRate);

        if (pitch !== -1) {
            // Smooth the pitch?
            this.currentPitch = pitch;
            this.currentNote = this.getNoteFromPitch(pitch);

            // Debug
            const debugEl = document.getElementById('debug-info');
            if (debugEl) {
                debugEl.innerText = `Pitch: ${Math.round(pitch)} Hz`;
            }
        }

        requestAnimationFrame(() => this.updatePitch());
    }

    // Basic Autocorrelation Algorithm
    autoCorrelate(buffer, sampleRate) {
        let SIZE = buffer.length;
        let rms = 0;

        for (let i = 0; i < SIZE; i++) {
            const val = buffer[i];
            rms += val * val;
        }
        rms = Math.sqrt(rms / SIZE);

        if (rms < 0.01) // Not enough signal
            return -1;

        let r1 = 0, r2 = SIZE - 1, thres = 0.2;
        for (let i = 0; i < SIZE / 2; i++)
            if (Math.abs(buffer[i]) < thres) { r1 = i; break; }
        for (let i = 1; i < SIZE / 2; i++)
            if (Math.abs(buffer[SIZE - i]) < thres) { r2 = SIZE - i; break; }

        buffer = buffer.slice(r1, r2);
        SIZE = buffer.length;

        let c = new Array(SIZE).fill(0);
        for (let i = 0; i < SIZE; i++)
            for (let j = 0; j < SIZE - i; j++)
                c[i] = c[i] + buffer[j] * buffer[j + i];

        let d = 0; while (c[d] > c[d + 1]) d++;
        let maxval = -1, maxpos = -1;
        for (let i = d; i < SIZE; i++) {
            if (c[i] > maxval) {
                maxval = c[i];
                maxpos = i;
            }
        }
        let T0 = maxpos;

        let x1 = c[T0 - 1], x2 = c[T0], x3 = c[T0 + 1];
        let a = (x1 + x3 - 2 * x2) / 2;
        let b = (x3 - x1) / 2;
        if (a) T0 = T0 - b / (2 * a);

        return sampleRate / T0;
    }

    getNoteFromPitch(pitch) {
        let minDiff = Infinity;
        let closestSwara = null;

        // Check against defined Swaras
        // Calculate absolute frequencies based on current root
        for (const swara of SWARAS) {
            const targetFreq = this.rootFreq * swara.ratio;
            const diff = Math.abs(pitch - targetFreq);

            if (diff < minDiff) {
                minDiff = diff;
                closestSwara = swara;
            }
        }

        // Tolerance: Only return if within reasonable range (50 Hz)
        if (minDiff < 50) {
            console.log(`Detected: ${closestSwara.name} (target: ${Math.round(this.rootFreq * closestSwara.ratio)}Hz, actual: ${Math.round(pitch)}Hz, diff: ${Math.round(minDiff)}Hz)`);
            return closestSwara;
        }

        return null; // No close match
    }

    getTargetY() {
        // Map pitch to Y position
        // Sa (Low) -> Bottom of screen? Or Middle?
        // Let's map the Swara index to a height slot.

        if (!this.currentNote) return null;

        const index = SWARAS.indexOf(this.currentNote);
        if (index === -1) return null;

        // Map index 0 (Sa) to 7 (Sa') to Y positions
        // 0 -> Low Y (High visual height) ?? No, usually Low Pitch = Low Height visually?
        // User said "Pitch = Height". 
        // Usually High Pitch = High Altitude (Low Y value in Canvas).

        // Let's map:
        // Sa (Index 0) -> Bottom (Height 0)
        // Sa' (Index 7) -> Top (Height Max)

        // Canvas Y: 0 is Top, Height is Bottom.
        // So High Pitch (Index 7) -> Y = Margin
        // Low Pitch (Index 0) -> Y = CanvasHeight - Margin

        const canvas = document.getElementById('gameCanvas');
        const canvasHeight = canvas ? canvas.height : 640;

        const totalNotes = SWARAS.length;
        const margin = 50;
        const availableHeight = canvasHeight - 2 * margin;
        const step = availableHeight / (totalNotes - 1);

        // Target Y
        const targetY = (canvasHeight - margin) - (index * step);
        return targetY;
    }
}
