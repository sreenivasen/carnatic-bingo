import { GAME_CONFIG, SWARAS, NOTE_FREQUENCIES } from './constants.js';
import { Bird, Pipe } from './entities.js';
import { AudioController } from './audio.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Set canvas size
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Game State
// Game State
let frames = 0;
let score = 0;
let mistakes = 0;
let gameState = 'IDLE'; // IDLE, CALIBRATION, PLAYING, GAMEOVER
let calibrationStep = 0; // 0: Sa, 1: Pa, 2: Sa'
let calibrationTimer = 0;

// Entities
const bird = new Bird(ctx);
const pipes = [];

// UI Elements
const scoreElement = document.getElementById('score');
const mistakesElement = document.getElementById('mistakes');
const startScreen = document.getElementById('start-screen');
const calibrationScreen = document.getElementById('calibration-screen');
const calibrationInstruction = document.getElementById('calibration-instruction');
const calibrationFill = document.getElementById('calibration-fill');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreElement = document.getElementById('final-score');
const btnStart = document.getElementById('btn-start');
const pitchSelect = document.getElementById('pitch-select');
const gameModeSelect = document.getElementById('game-mode-select');
const btnRestart = document.getElementById('btn-restart');
const debugInfo = document.getElementById('debug-info');

// Settings Modal Elements
const settingsIcon = document.getElementById('settings-icon');
const settingsModal = document.getElementById('settings-modal');
const closeSettings = document.getElementById('close-settings');
const modeButtons = document.querySelectorAll('.mode-btn');
const pitchButtons = document.querySelectorAll('.pitch-btn');

// Current settings (defaults)
let currentPitch = 'G#';
let currentMode = 'SA_PA_SA';
let gameMode = currentMode; // Use currentMode for gameMode

// Audio Controller
const audioController = new AudioController();

// Settings Modal Handlers
settingsIcon.addEventListener('click', () => {
    settingsModal.classList.remove('hidden');
});

closeSettings.addEventListener('click', () => {
    settingsModal.classList.add('hidden');
});

// Close modal when clicking outside
settingsModal.addEventListener('click', (e) => {
    if (e.target === settingsModal) {
        settingsModal.classList.add('hidden');
    }
});

// Mode button handlers
modeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        modeButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentMode = btn.dataset.mode;
        gameMode = currentMode;
        console.log('Mode changed to:', currentMode);
    });
});

// Pitch button handlers
pitchButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        pitchButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentPitch = btn.dataset.pitch;

        // Update audio controller with new pitch
        const rootFreq = NOTE_FREQUENCIES[currentPitch];
        console.log(`Pitch changed to: ${currentPitch} (${rootFreq}Hz)`);

        if (audioController.isListening) {
            audioController.rootFreq = rootFreq;
        }
    });
});

// Input Handling
window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        if (gameState === 'GAMEOVER') {
            resetGame();
        }
    }
});



// btnStart.addEventListener('click', () => startGame()); // Removed
btnRestart.addEventListener('click', resetGame);

// Auto-start
window.addEventListener('load', () => {
    startGame();
});

// Resume Audio Context on interaction
window.addEventListener('click', () => {
    if (audioController.audioContext) {
        if (audioController.audioContext.state === 'suspended') {
            audioController.audioContext.resume().then(() => {
                console.log("AudioContext resumed");
            });
        }
    } else if (gameState === 'PLAYING') {
        // If audio never started, try to start it now
        const rootFreq = NOTE_FREQUENCIES[currentPitch];
        console.log('Attempting to start audio on click...');
        audioController.start(rootFreq).then(() => {
            console.log('Audio started on click');
        }).catch(err => {
            console.error('Failed to start audio on click:', err);
        });
    }
});

function startGame() {
    // Use currentMode instead of reading from select
    gameState = 'PLAYING';
    startScreen.classList.add('hidden');
    // calibrationScreen.classList.remove('hidden'); // Removed
    gameOverScreen.classList.add('hidden');

    // calibrationStep = 0;
    // calibrationTimer = 0;
    // updateCalibrationUI();
    score = 0;
    frames = 0;
    pipes.length = 0;

    // Set initial position to "Sa" (bottom)
    // Set initial position to "Sa" (bottom)
    const margin = 50;
    bird.y = (canvas.height - margin);

    bird.velocity = 0;
    mistakes = 0;
    scoreElement.innerText = score;
    mistakesElement.innerText = mistakes;

    const rootFreq = NOTE_FREQUENCIES[currentPitch];
    console.log(`Starting with Root: ${currentPitch} (${rootFreq}Hz)`);

    // Start audio controller
    audioController.start(rootFreq).then(() => {
        console.log('Audio controller started successfully');
    }).catch(err => {
        console.error('Failed to start audio controller:', err);
        alert('Could not access microphone. Please allow microphone access and click anywhere on the screen to try again.');
    });

    loop();
}

function updateCalibrationUI() {
    const steps = ['Sing "Sa"', 'Sing "Pa"', 'Sing High "Sa"'];
    calibrationInstruction.innerText = steps[calibrationStep];
    calibrationFill.style.width = '0%';
}

function checkCalibration() {
    if (!audioController.currentNote) {
        calibrationTimer = Math.max(0, calibrationTimer - 1);
        calibrationFill.style.width = `${(calibrationTimer / 60) * 100}%`;
        return;
    }

    const targetNotes = ['Sa', 'Pa', 'Sa\''];
    const targetNote = targetNotes[calibrationStep];

    if (audioController.currentNote.name === targetNote) {
        calibrationTimer++;
        calibrationFill.style.width = `${(calibrationTimer / 60) * 100}%`;

        if (calibrationTimer >= 60) { // Hold for 1 second
            calibrationStep++;
            calibrationTimer = 0;
            if (calibrationStep >= 3) {
                // Calibration Complete
                gameState = 'PLAYING';
                calibrationScreen.classList.add('hidden');
                frames = 0; // Reset frames for warmup
            } else {
                updateCalibrationUI();
            }
        }
    } else {
        calibrationTimer = Math.max(0, calibrationTimer - 1);
        calibrationFill.style.width = `${(calibrationTimer / 60) * 100}%`;
    }
}

function resetGame() {
    gameState = 'IDLE';
    startScreen.classList.remove('hidden');
    calibrationScreen.classList.add('hidden');
    gameOverScreen.classList.add('hidden');
    pipes.length = 0;
    bird.y = canvas.height - 50; // On floor for Idle
    bird.velocity = 0;
    bird.rotation = 0;
    score = 0;
    mistakes = 0;
    scoreElement.innerText = score;
    mistakesElement.innerText = mistakes;

    audioController.stop();
}

function loop() {
    // Background
    ctx.fillStyle = '#70c5ce';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Scrolling clouds for movement effect
    const cloudSpeed = 1;
    const cloudY1 = 50;
    const cloudY2 = 120;
    const cloudY3 = 180;

    // Draw multiple clouds that scroll
    drawCloud((frames * cloudSpeed * 0.5) % (canvas.width + 100) - 100, cloudY1);
    drawCloud((frames * cloudSpeed * 0.7) % (canvas.width + 100) - 100, cloudY2);
    drawCloud((frames * cloudSpeed * 0.3) % (canvas.width + 100) - 100, cloudY3);
    drawCloud((frames * cloudSpeed * 0.5 + canvas.width / 2) % (canvas.width + 100) - 100, cloudY1 + 30);
    drawCloud((frames * cloudSpeed * 0.7 + canvas.width / 3) % (canvas.width + 100) - 100, cloudY2 + 40);

    // Ground
    ctx.fillStyle = '#ded895';
    ctx.fillRect(0, canvas.height - 20, canvas.width, 20);

    if (gameState === 'IDLE') {
        // Idle Animation
        bird.y = canvas.height - 50;
        bird.x = canvas.width * GAME_CONFIG.BIRD_X - bird.width / 2; // Center at 35%
        // Simple bobbing
        bird.y += Math.sin(frames * 0.1) * 2;
        bird.draw();

        frames++;
        requestAnimationFrame(loop);
        return;
    }

    // Calibration removed
    // if (gameState === 'CALIBRATION') { ... }

    if (gameState !== 'PLAYING') return;

    // Update Entities
    let pitchY = null;

    if (gameMode === 'SA_PA_SA') {
        // Snap to wires logic for 3 notes
        const note = audioController.currentNote;
        const margin = 120; // Increased margin to bring wires away from edges
        const availableHeight = canvas.height - 2 * margin;
        const step = availableHeight / 7; // Based on 7 swaras range

        // Default to Ground (Bingo standing on ground)
        pitchY = canvas.height - 50 - bird.height;

        if (note) {
            if (note.name === 'Sa') {
                // Bingo stands ON the bottom wire (feet on wire)
                pitchY = (canvas.height - margin) - bird.height;
            } else if (note.name === 'Pa') {
                // Bingo stands ON the middle wire (feet on wire)
                pitchY = ((canvas.height - margin) - (4 * step)) - bird.height;
            } else if (note.name === 'Sa\'') {
                // Bingo stands ON the top wire (feet on wire)
                pitchY = margin - bird.height;
            }
        }
    } else if (gameMode === 'MAYAMALAVAGOWLA') {
        // Snap to wires logic for all 8 notes
        const note = audioController.currentNote;
        const margin = 120;
        const availableHeight = canvas.height - 2 * margin;
        const step = availableHeight / 7; // 7 steps for 8 notes

        // Default to Ground
        pitchY = canvas.height - 50 - bird.height;

        if (note) {
            // Find the index of the current note in SWARAS
            const swaraIndex = SWARAS.findIndex(s => s.name === note.name);
            if (swaraIndex !== -1) {
                // Position Bingo on the corresponding wire
                pitchY = ((canvas.height - margin) - (swaraIndex * step)) - bird.height;
            }
        }
    } else {
        pitchY = audioController.getTargetY();
    }

    // Draw Wires based on mode
    if (gameMode === 'SA_PA_SA') {
        drawWiresSaPaSa();
    } else if (gameMode === 'MAYAMALAVAGOWLA') {
        drawWiresMayamalavagowla();
    }

    bird.update(gameMode, pitchY);
    bird.draw();

    // Ground (Already drawn at top of loop)
    // ctx.fillStyle = '#ded895';
    // ctx.fillRect(0, canvas.height - 20, canvas.width, 20);

    frames++;
    requestAnimationFrame(loop);
}

function gameOver() {
    gameState = 'GAMEOVER';
    gameOverScreen.classList.remove('hidden');
    finalScoreElement.innerText = `${score} (Mistakes: ${mistakes})`;
    audioController.stop();
}

function drawWiresSaPaSa() {
    const margin = 120; // Increased margin to match game logic
    const availableHeight = canvas.height - 2 * margin;

    // Sa (Bottom)
    const ySa = canvas.height - margin;
    // Pa (Middle - approx)
    // Sa' (Top)
    const ySaHigh = margin;

    // Calculate Pa position (Perfect 5th is ~1.5x freq, but visually we can place it in middle for simplicity or use exact ratio)
    // Using the AudioController logic:
    // Index 0 = Sa, Index 4 = Pa, Index 7 = Sa'
    // Total steps = 7
    // Pa is at index 4.
    const step = availableHeight / 7;
    const yPa = (canvas.height - margin) - (4 * step);

    // Get current note to highlight active wire
    const currentNote = audioController.currentNote;

    // Draw lines with highlighting for active wire
    const wires = [
        { y: ySa, name: 'Sa' },
        { y: yPa, name: 'Pa' },
        { y: ySaHigh, name: 'Sa\'' }
    ];

    wires.forEach(wire => {
        const isActive = currentNote && currentNote.name === wire.name;

        if (isActive) {
            // Draw highlighted active wire
            ctx.strokeStyle = 'rgba(255, 140, 0, 0.8)'; // Orange glow
            ctx.lineWidth = 4;
        } else {
            // Draw normal wire
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
            ctx.lineWidth = 2;
        }

        ctx.beginPath();
        ctx.moveTo(0, wire.y);
        ctx.lineTo(canvas.width, wire.y);
        ctx.stroke();
    });

    // Get current root frequency
    const rootFreq = NOTE_FREQUENCIES[currentPitch];

    // Calculate expected frequencies
    const saFreq = Math.round(rootFreq * 1.0); // Sa ratio = 1.0
    const paFreq = Math.round(rootFreq * 1.498); // Pa ratio = 1.498
    const saHighFreq = Math.round(rootFreq * 2.0); // Sa' ratio = 2.0

    // Labels - note names above wire, frequencies below in smaller gray font
    const baseFontSize = Math.max(14, Math.min(16, canvas.width / 35));

    // Note names (above wire)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.font = `bold ${baseFontSize}px Arial`;
    ctx.fillText('Sa', 10, ySa - 5);
    ctx.fillText('Pa', 10, yPa - 5);
    ctx.fillText('Sa\'', 10, ySaHigh - 5);

    // Frequencies (below wire, smaller and gray)
    ctx.fillStyle = 'rgba(100, 100, 100, 0.6)';
    const smallFontSize = Math.max(10, Math.min(12, canvas.width / 50));
    ctx.font = `${smallFontSize}px Arial`;
    ctx.fillText(`${saFreq}Hz`, 10, ySa + 12);
    ctx.fillText(`${paFreq}Hz`, 10, yPa + 12);
    ctx.fillText(`${saHighFreq}Hz`, 10, ySaHigh + 12);
}

function drawWiresMayamalavagowla() {
    const margin = 120;
    const availableHeight = canvas.height - 2 * margin;
    const step = availableHeight / 7; // 7 steps for 8 notes (0-7)

    // Get current root frequency
    const rootFreq = NOTE_FREQUENCIES[currentPitch];

    // Get current note for highlighting
    const currentNote = audioController.currentNote;

    // Responsive font size based on screen width
    const baseFontSize = Math.max(12, Math.min(14, canvas.width / 40));
    ctx.font = `bold ${baseFontSize}px Arial`;

    // Draw all 8 wires for the 8 swaras
    SWARAS.forEach((swara, index) => {
        const y = (canvas.height - margin) - (index * step);
        const freq = Math.round(rootFreq * swara.ratio);

        // Check if this wire is active
        const isActive = currentNote && currentNote.name === swara.name;

        if (isActive) {
            // Draw highlighted active wire
            ctx.strokeStyle = 'rgba(255, 140, 0, 0.8)'; // Orange glow
            ctx.lineWidth = 4;
        } else {
            // Draw normal wire
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
            ctx.lineWidth = 2;
        }

        // Draw wire
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();

        // Draw label with frequency
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillText(`${swara.name} (${freq}Hz)`, 10, y - 5);
    });
}

function drawCloud(x, y) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.arc(x + 25, y, 25, 0, Math.PI * 2);
    ctx.arc(x + 50, y, 20, 0, Math.PI * 2);
    ctx.arc(x + 25, y - 15, 18, 0, Math.PI * 2);
    ctx.fill();
}
