import { GAME_CONFIG, SWARAS } from './constants.js';

export class Bird {
    constructor(ctx) {
        this.ctx = ctx;
        this.width = 60; // Adjusted for image aspect ratio
        this.height = 60;
        this.x = this.ctx.canvas.width * GAME_CONFIG.BIRD_X; // 35% of screen width
        this.y = this.ctx.canvas.height / 2;
        this.velocity = 0;
        this.gravity = GAME_CONFIG.GRAVITY;
        this.jumpStrength = GAME_CONFIG.FLAP_STRENGTH;
        this.rotation = 0;

        // Voice Mode
        this.targetY = this.y;
        this.smoothing = 0.1;

        // Load Image
        this.image = new Image();
        this.image.src = 'assets/Bingo_Nano_Banana.png';

        // Animation
        this.animationFrame = 0;
    }

    flap() {
        this.velocity = this.jumpStrength;
    }

    update(mode, detectedPitch) {
        if (mode === 'TAP') {
            this.velocity += this.gravity;
            this.y += this.velocity;

            // Floor collision
            if (this.y + this.height >= this.ctx.canvas.height - 20) { // -20 for ground
                this.y = this.ctx.canvas.height - 20 - this.height;
                this.velocity = 0;
            }

            // Ceiling collision
            if (this.y < 0) {
                this.y = 0;
                this.velocity = 0;
            }

            // Rotation based on velocity
            if (this.velocity < 0) {
                this.rotation = -25 * Math.PI / 180;
            } else {
                this.rotation += 2 * Math.PI / 180;
                if (this.rotation > 90 * Math.PI / 180) {
                    this.rotation = 90 * Math.PI / 180;
                }
            }

        } else if (mode === 'VOICE' || mode === 'SA_PA_SA' || mode === 'MAYAMALAVAGOWLA') {
            // detectedPitch is the target Y position mapped from pitch
            // We lerp towards it
            if (detectedPitch) {
                // Map pitch to Y? Or is detectedPitch already Y?
                // Let's assume the game loop calculates the target Y based on pitch
                // Actually, let's pass the target Y directly to update
                this.targetY = detectedPitch;
            } else {
                // If no pitch, maybe slowly fall or stay put?
                // For now, let's just stay put or drift down slightly
                this.targetY = this.ctx.canvas.height - 50; // Ground
            }

            // Lerp
            this.y += (this.targetY - this.y) * this.smoothing;
            this.rotation = 0; // Keep flat for voice mode usually
        }
    }

    draw() {
        this.ctx.save();
        this.ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        this.ctx.rotate(this.rotation);

        const w = this.width;
        const h = this.height;

        // Colors
        const orange = '#E87E04'; // Main body
        const cream = '#FDEBD0'; // Snout, eyebrows, belly
        const darkBrown = '#6E2C00'; // Ears, spots
        const black = '#000000'; // Nose, eyes
        const jetpackGray = '#4A4A4A'; // Jetpack body
        const jetpackDark = '#2A2A2A'; // Jetpack details

        // Increment animation frame for walking
        this.animationFrame++;

        // Body (Rounded Rectangle)
        this.ctx.fillStyle = orange;
        this.roundRect(-w / 2, -h / 2, w, h, 5);
        this.ctx.fill();

        // Belly/Chest (Cream)
        this.ctx.fillStyle = cream;
        this.ctx.beginPath();
        this.ctx.moveTo(-w / 2 + 5, h / 2);
        this.ctx.lineTo(w / 2 - 5, h / 2);
        this.ctx.quadraticCurveTo(w / 2, h / 2 - 5, 0, h / 2 - 10);
        this.ctx.quadraticCurveTo(-w / 2, h / 2 - 5, -w / 2 + 5, h / 2);
        this.ctx.fill();

        // Professional Jetpack Design
        // Main jetpack body - rounded, metallic look
        const jetpackX = -w / 2 + 5;
        const jetpackY = -h / 4;
        const jetpackWidth = 12;
        const jetpackHeight = h / 2;

        // Jetpack shadow for depth
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.roundRect(jetpackX + 1, jetpackY + 1, jetpackWidth, jetpackHeight, 4);
        this.ctx.fill();

        // Main jetpack body with gradient effect
        const gradient = this.ctx.createLinearGradient(jetpackX, jetpackY, jetpackX + jetpackWidth, jetpackY);
        gradient.addColorStop(0, '#5A5A5A');
        gradient.addColorStop(0.5, '#7A7A7A');
        gradient.addColorStop(1, '#4A4A4A');
        this.ctx.fillStyle = gradient;
        this.roundRect(jetpackX, jetpackY, jetpackWidth, jetpackHeight, 4);
        this.ctx.fill();

        // Metallic highlight
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.roundRect(jetpackX + 2, jetpackY + 2, 3, jetpackHeight - 4, 2);
        this.ctx.fill();

        // Sleek straps
        this.ctx.strokeStyle = '#3A3A3A';
        this.ctx.lineWidth = 3;
        this.ctx.lineCap = 'round';

        // Top strap
        this.ctx.beginPath();
        this.ctx.moveTo(jetpackX + jetpackWidth, jetpackY + 5);
        this.ctx.quadraticCurveTo(jetpackX + jetpackWidth + 8, jetpackY + 5, w / 4, jetpackY + 5);
        this.ctx.stroke();

        // Bottom strap
        this.ctx.beginPath();
        this.ctx.moveTo(jetpackX + jetpackWidth, jetpackY + jetpackHeight - 5);
        this.ctx.quadraticCurveTo(jetpackX + jetpackWidth + 8, jetpackY + jetpackHeight - 5, w / 4, jetpackY + jetpackHeight - 5);
        this.ctx.stroke();

        // Exhaust nozzles - sleek cylindrical design
        const nozzle1Y = jetpackY + jetpackHeight * 0.3;
        const nozzle2Y = jetpackY + jetpackHeight * 0.7;
        const nozzleWidth = 6;
        const nozzleHeight = 10;

        // Nozzle 1
        this.ctx.fillStyle = '#2A2A2A';
        this.roundRect(jetpackX - 3, nozzle1Y - nozzleHeight / 2, nozzleWidth, nozzleHeight, 2);
        this.ctx.fill();
        this.ctx.fillStyle = '#1A1A1A';
        this.ctx.fillRect(jetpackX - 3, nozzle1Y - 2, 3, 4);

        // Nozzle 2
        this.ctx.fillStyle = '#2A2A2A';
        this.roundRect(jetpackX - 3, nozzle2Y - nozzleHeight / 2, nozzleWidth, nozzleHeight, 2);
        this.ctx.fill();
        this.ctx.fillStyle = '#1A1A1A';
        this.ctx.fillRect(jetpackX - 3, nozzle2Y - 2, 3, 4);

        // Professional Animated Flames
        if (Math.abs(this.velocity) > 0.5) {
            const flameFlicker = Math.sin(this.animationFrame * 0.4);
            const flameFlicker2 = Math.cos(this.animationFrame * 0.5);
            const baseFlameLength = 15;
            const flameLength = baseFlameLength + flameFlicker * 5;

            // Draw flames for both nozzles
            [nozzle1Y, nozzle2Y].forEach(nozzleY => {
                const flameX = jetpackX - 6;

                // Outer orange flame (largest)
                this.ctx.fillStyle = 'rgba(255, 100, 0, 0.8)';
                this.ctx.beginPath();
                this.ctx.moveTo(flameX, nozzleY - 4);
                this.ctx.quadraticCurveTo(
                    flameX - flameLength * 0.7, nozzleY + flameFlicker2 * 2,
                    flameX - flameLength, nozzleY
                );
                this.ctx.quadraticCurveTo(
                    flameX - flameLength * 0.7, nozzleY - flameFlicker2 * 2,
                    flameX, nozzleY + 4
                );
                this.ctx.fill();

                // Middle yellow flame
                this.ctx.fillStyle = 'rgba(255, 200, 0, 0.9)';
                this.ctx.beginPath();
                this.ctx.moveTo(flameX, nozzleY - 3);
                this.ctx.quadraticCurveTo(
                    flameX - flameLength * 0.5, nozzleY + flameFlicker * 1.5,
                    flameX - flameLength * 0.7, nozzleY
                );
                this.ctx.quadraticCurveTo(
                    flameX - flameLength * 0.5, nozzleY - flameFlicker * 1.5,
                    flameX, nozzleY + 3
                );
                this.ctx.fill();

                // Inner white-hot core
                this.ctx.fillStyle = 'rgba(255, 255, 200, 1)';
                this.ctx.beginPath();
                this.ctx.moveTo(flameX, nozzleY - 2);
                this.ctx.quadraticCurveTo(
                    flameX - flameLength * 0.3, nozzleY,
                    flameX - flameLength * 0.4, nozzleY
                );
                this.ctx.quadraticCurveTo(
                    flameX - flameLength * 0.3, nozzleY,
                    flameX, nozzleY + 2
                );
                this.ctx.fill();

                // Flame particles/sparks
                for (let i = 0; i < 3; i++) {
                    const sparkX = flameX - flameLength * (0.3 + Math.random() * 0.4);
                    const sparkY = nozzleY + (Math.random() - 0.5) * 6;
                    this.ctx.fillStyle = `rgba(255, ${150 + Math.random() * 100}, 0, ${0.5 + Math.random() * 0.5})`;
                    this.ctx.beginPath();
                    this.ctx.arc(sparkX, sparkY, 1 + Math.random(), 0, Math.PI * 2);
                    this.ctx.fill();
                }
            });
        }

        // Ears (Triangular, Dark Brown)
        this.ctx.fillStyle = darkBrown;
        // Left Ear
        this.ctx.beginPath();
        this.ctx.moveTo(-w / 2 + 2, -h / 2);
        this.ctx.lineTo(-w / 2 - 2, -h / 2 - 8);
        this.ctx.lineTo(-w / 2 + 8, -h / 2);
        this.ctx.fill();
        // Right Ear
        this.ctx.beginPath();
        this.ctx.moveTo(w / 2 - 2, -h / 2);
        this.ctx.lineTo(w / 2 + 2, -h / 2 - 8);
        this.ctx.lineTo(w / 2 - 8, -h / 2);
        this.ctx.fill();

        // Eyes (White circles with black pupils)
        this.ctx.fillStyle = '#FFF';
        this.ctx.beginPath();
        this.ctx.arc(w / 4 - 4, -h / 4, 5, 0, Math.PI * 2); // Left Eye
        this.ctx.arc(w / 4 + 4, -h / 4, 5, 0, Math.PI * 2); // Right Eye
        this.ctx.fill();

        this.ctx.fillStyle = black;
        this.ctx.beginPath();
        this.ctx.arc(w / 4 - 4, -h / 4, 2, 0, Math.PI * 2); // Left Pupil
        this.ctx.arc(w / 4 + 4, -h / 4, 2, 0, Math.PI * 2); // Right Pupil
        this.ctx.fill();

        // Eyebrows (Cream)
        this.ctx.fillStyle = cream;
        this.ctx.beginPath();
        this.ctx.ellipse(w / 4 - 4, -h / 2 + 2, 3, 1.5, 0, 0, Math.PI * 2);
        this.ctx.ellipse(w / 4 + 4, -h / 2 + 2, 3, 1.5, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // Snout (Cream Box)
        this.ctx.fillStyle = cream;
        this.roundRect(w / 4 - 6, 0, 12, 8, 2);
        this.ctx.fill();

        // Nose (Black Triangle/Oval)
        this.ctx.fillStyle = black;
        this.ctx.beginPath();
        this.ctx.ellipse(w / 4, 0, 3, 2, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // Animated Legs (Walking)
        const legCycle = Math.floor(this.animationFrame / 10) % 4; // 4-frame walk cycle
        this.ctx.fillStyle = orange;

        // Front legs
        if (legCycle === 0 || legCycle === 2) {
            // Left leg forward
            this.ctx.fillRect(w / 4 - 3, h / 2 - 2, 4, 8);
            // Right leg back
            this.ctx.fillRect(w / 4 + 3, h / 2, 4, 6);
        } else {
            // Left leg back
            this.ctx.fillRect(w / 4 - 3, h / 2, 4, 6);
            // Right leg forward
            this.ctx.fillRect(w / 4 + 3, h / 2 - 2, 4, 8);
        }

        // Back legs
        if (legCycle === 1 || legCycle === 3) {
            // Left back leg forward
            this.ctx.fillRect(-w / 4 - 3, h / 2 - 2, 4, 8);
            // Right back leg back
            this.ctx.fillRect(-w / 4 + 3, h / 2, 4, 6);
        } else {
            // Left back leg back
            this.ctx.fillRect(-w / 4 - 3, h / 2, 4, 6);
            // Right back leg forward
            this.ctx.fillRect(-w / 4 + 3, h / 2 - 2, 4, 8);
        }

        // Tail (Orange)
        this.ctx.fillStyle = orange;
        this.ctx.beginPath();
        this.ctx.moveTo(-w / 2, 0);
        this.ctx.quadraticCurveTo(-w / 2 - 10, -5, -w / 2 - 8, 5);
        this.ctx.lineTo(-w / 2, 5);
        this.ctx.fill();

        this.ctx.restore();
    }

    // Helper for rounded rectangles
    roundRect(x, y, w, h, r) {
        if (w < 2 * r) r = w / 2;
        if (h < 2 * r) r = h / 2;
        this.ctx.beginPath();
        this.ctx.moveTo(x + r, y);
        this.ctx.arcTo(x + w, y, x + w, y + h, r);
        this.ctx.arcTo(x + w, y + h, x, y + h, r);
        this.ctx.arcTo(x, y + h, x, y, r);
        this.ctx.arcTo(x, y, x + w, y, r);
        this.ctx.closePath();
    }
}

export class Pipe {
    constructor(ctx, x, canvasHeight) {
        this.ctx = ctx;
        this.x = x;
        this.canvasHeight = canvasHeight;
        this.width = 52;
        this.gap = GAME_CONFIG.PIPE_GAP;
        this.passed = false;

        // Randomly position the gap
        // Min pipe height
        // Min pipe height
        const minHeight = 50;
        const maxPos = this.canvasHeight - minHeight - this.gap - 20; // -20 ground
        const minPos = minHeight;

        this.topHeight = Math.floor(Math.random() * (maxPos - minPos + 1)) + minPos;
        this.bottomY = this.topHeight + this.gap;

        // Swara Label (Optional: Assign a Swara to this pipe gap)
        this.swara = SWARAS[Math.floor(Math.random() * SWARAS.length)];
    }

    update() {
        this.x -= GAME_CONFIG.PIPE_SPEED;
    }

    draw() {
        this.ctx.fillStyle = '#73BF2E'; // Green pipe color

        // Top Pipe
        this.ctx.fillRect(this.x, 0, this.width, this.topHeight);

        // Bottom Pipe
        this.ctx.fillRect(this.x, this.bottomY, this.width, this.canvasHeight - this.bottomY);

        // Cap (Darker green outline)
        this.ctx.strokeStyle = '#558C22';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(this.x, 0, this.width, this.topHeight);
        this.ctx.strokeRect(this.x, this.bottomY, this.width, this.canvasHeight - this.bottomY);

        // Draw Swara Label in the gap
        this.ctx.fillStyle = this.swara.color; // Use Swara color
        this.ctx.font = 'bold 24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(this.swara.name, this.x + this.width / 2, this.topHeight + this.gap / 2 + 8);
    }
}
