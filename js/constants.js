export const GAME_CONFIG = {
    GRAVITY: 0.25,
    FLAP_STRENGTH: -4.5,
    PIPE_SPEED: 2,
    PIPE_SPAWN_RATE: 150, // Frames
    PIPE_GAP: 150,
    BIRD_X: 0.35, // 35% of screen width
    WARMUP_FRAMES: 600 // 10 seconds at 60fps
};

// Mayamalavagowla Scale (Root C4 approx 261.63Hz)
// Ratios relative to Sa. 
// Sa, Ri1, Ga3, Ma1, Pa, Da1, Ni3, Sa'
export const SWARAS = [
    { name: 'Sa', color: '#FF5733', ratio: 1.0, note: 'C4' },
    { name: 'Ri1', color: '#FFBD33', ratio: 1.059, note: 'C#4' }, // Minor 2nd
    { name: 'Ga3', color: '#DBFF33', ratio: 1.259, note: 'E4' },  // Major 3rd
    { name: 'Ma1', color: '#75FF33', ratio: 1.334, note: 'F4' },  // Perfect 4th
    { name: 'Pa', color: '#33FF57', ratio: 1.498, note: 'G4' },  // Perfect 5th
    { name: 'Da1', color: '#33FFBD', ratio: 1.587, note: 'G#4' }, // Minor 6th
    { name: 'Ni3', color: '#33DBFF', ratio: 1.887, note: 'B4' },  // Major 7th
    { name: 'Sa\'', color: '#3357FF', ratio: 2.0, note: 'C5' }
];

export const AUDIO_CONFIG = {
    ROOT_FREQ: 130.81, // C3 (octave 3, better for children)
    TOLERANCE_CENTS: 50, // How forgiving the pitch detection is
    SMOOTHING: 0.8
};

export const NOTE_FREQUENCIES = {
    'A#': 116.54, 'B': 123.47,
    'C': 130.81, 'C#': 138.59, 'D': 146.83, 'D#': 155.56, 'E': 164.81, 'F': 174.61, 'F#': 185.00, 'G': 196.00, 'G#': 207.65, 'A': 220.00
};
