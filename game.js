class EpicPlatformerGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('score');
        this.livesElement = document.getElementById('lives');
        this.levelElement = document.getElementById('level');
        this.powerupsElement = document.getElementById('powerups');
        this.restartBtn = document.getElementById('restartBtn');
        this.soundToggle = document.getElementById('soundToggle');
        this.cheatBtn = document.getElementById('cheatBtn');
        this.cheatModal = document.getElementById('cheatModal');
        this.passwordInput = document.getElementById('passwordInput');
        this.submitPassword = document.getElementById('submitPassword');
        this.cheatOptions = document.getElementById('cheatOptions');
        this.activeCheatSpan = document.getElementById('activeCheat');
        this.disableCheatBtn = document.getElementById('disableCheat');
        this.closeCheatModal = document.getElementById('closeCheatModal');
        this.powerUpStatus = document.getElementById('powerUpStatus');
        
        // Ad system elements
        this.interstitialModal = document.getElementById('interstitialModal');
        this.rewardedModal = document.getElementById('rewardedModal');
        this.watchAdBtn = document.getElementById('watchAdBtn');
        this.skipAdBtn = document.getElementById('skipAdBtn');
        this.watchRewardedBtn = document.getElementById('watchRewardedBtn');
        this.closeRewardedBtn = document.getElementById('closeRewardedBtn');
        this.rewardedAdBtn = document.getElementById('rewardedAdBtn');
        
        // Game state
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.gameRunning = true;
        this.soundEnabled = true;
        this.powerups = 0;
        
        // Cheat code system
        this.activeCheat = null;
        this.password = 'ThisIsMyGame';
        this.cheatCodes = {
            'NODEATH': 'Infinite Lives',
            'POWERFUL': '3 Power-ups per level',
            'MULTIPLY': '100x Score Multiplier',
            'FLOOD': '10x More Coins',
            'FRIENDLY': 'Only 2 Enemies'
        };
        
        // Ad system
        this.adFree = false;
        this.adCooldown = 0;
        this.lastAdTime = 0;
        
        // Power-up system
        this.activePowerUps = {
            doubleJump: false,
            speedBoost: false,
            invincibility: false,
            magnet: false,
            timeSlow: false
        };
        this.powerUpTimers = {
            doubleJump: 0,
            speedBoost: 0,
            invincibility: 0,
            magnet: 0,
            timeSlow: 0
        };
        this.powerUpDuration = 600; // 10 seconds at 60fps
        this.canDoubleJump = false;
        this.hasDoubleJumped = false;
        
        // Audio elements
        this.sounds = {
            jump: document.getElementById('jumpSound'),
            coin: document.getElementById('coinSound'),
            powerup: document.getElementById('powerupSound'),
            hurt: document.getElementById('hurtSound'),
            levelComplete: document.getElementById('levelCompleteSound')
        };
        
        // Player properties
        this.player = {
            x: 50,
            y: 300,
            width: 35,
            height: 45,
            velocityX: 0,
            velocityY: 0,
            speed: 6,
            jumpPower: 18,
            onGround: false,
            color: '#FF6B6B',
            invincible: false,
            invincibleTime: 0,
            animationFrame: 0,
            direction: 1, // 1 for right, -1 for left
            particles: []
        };
        
        // Game objects
        this.platforms = [];
        this.collectibles = [];
        this.enemies = [];
        this.powerUps = [];
        this.particles = [];
        this.keys = {};
        
        // Background elements
        this.clouds = [];
        this.stars = [];
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.generateBackground();
        this.generateLevel();
        this.gameLoop();
    }
    
    setupEventListeners() {
        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
        
        // Restart button
        this.restartBtn.addEventListener('click', () => {
            this.restartGame();
        });
        
        // Sound toggle
        this.soundToggle.addEventListener('click', () => {
            this.toggleSound();
        });
        
        // Cheat code system
        this.cheatBtn.addEventListener('click', () => {
            this.showCheatModal();
        });
        
        this.submitPassword.addEventListener('click', () => {
            this.checkPassword();
        });
        
        this.passwordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.checkPassword();
            }
        });
        
        this.closeCheatModal.addEventListener('click', () => {
            this.hideCheatModal();
        });
        
        this.disableCheatBtn.addEventListener('click', () => {
            this.disableCheat();
        });
        
        // Add event listeners for cheat code buttons
        document.querySelectorAll('.cheat-code').forEach(button => {
            button.addEventListener('click', () => {
                const cheatCode = button.getAttribute('data-code');
                this.activateCheat(cheatCode);
            });
        });
        
        // Ad system event listeners
        this.watchAdBtn.addEventListener('click', () => {
            this.showInterstitialAd();
        });
        
        this.skipAdBtn.addEventListener('click', () => {
            this.hideInterstitialModal();
        });
        
        this.watchRewardedBtn.addEventListener('click', () => {
            this.showRewardedAd();
        });
        
        this.closeRewardedBtn.addEventListener('click', () => {
            this.hideRewardedModal();
        });
        
        this.rewardedAdBtn.addEventListener('click', () => {
            this.showRewardedModal();
        });
    }
    
    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        this.soundToggle.textContent = this.soundEnabled ? '🔊 Sound: ON' : '🔇 Sound: OFF';
        this.soundToggle.classList.toggle('muted', !this.soundEnabled);
    }
    
    playSound(soundName) {
        if (this.soundEnabled && this.sounds[soundName]) {
            this.sounds[soundName].currentTime = 0;
            this.sounds[soundName].play().catch(() => {});
        }
    }
    
    showCheatModal() {
        this.cheatModal.style.display = 'block';
        this.passwordInput.focus();
    }
    
    hideCheatModal() {
        this.cheatModal.style.display = 'none';
        this.passwordInput.value = '';
        this.cheatOptions.style.display = 'none';
    }
    
    checkPassword() {
        const enteredPassword = this.passwordInput.value;
        if (enteredPassword === this.password) {
            this.cheatOptions.style.display = 'block';
            this.updateActiveCheatDisplay();
        } else {
            alert('Incorrect password!');
            this.passwordInput.value = '';
        }
    }
    
    activateCheat(cheatCode) {
        // Deactivate previous cheat if any
        if (this.activeCheat) {
            this.disableCheat();
        }
        
        this.activeCheat = cheatCode;
        this.updateActiveCheatDisplay();
        this.updateCheatCodeButtons();
        
        // Apply cheat effects
        this.applyCheatEffects();
        
        alert(`Cheat activated: ${this.cheatCodes[cheatCode]}`);
    }
    
    disableCheat() {
        this.activeCheat = null;
        this.updateActiveCheatDisplay();
        this.updateCheatCodeButtons();
        alert('Cheat disabled!');
    }
    
    updateActiveCheatDisplay() {
        this.activeCheatSpan.textContent = this.activeCheat ? this.cheatCodes[this.activeCheat] : 'None';
    }
    
    updateCheatCodeButtons() {
        document.querySelectorAll('.cheat-code').forEach(button => {
            const cheatCode = button.getAttribute('data-code');
            if (cheatCode === this.activeCheat) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }
        });
    }
    
    applyCheatEffects() {
        // Effects are applied in the respective game methods
        // This method is called when a cheat is activated
    }
    
    // Ad System Methods
    showInterstitialModal() {
        if (this.adFree) return;
        
        const currentTime = Date.now();
        if (currentTime - this.lastAdTime < 30000) { // 30 second cooldown
            return;
        }
        
        this.interstitialModal.style.display = 'block';
        this.gameRunning = false; // Pause game
    }
    
    hideInterstitialModal() {
        this.interstitialModal.style.display = 'none';
        this.gameRunning = true; // Resume game
    }
    
    showInterstitialAd() {
        // Simulate ad display (replace with actual ad SDK)
        this.hideInterstitialModal();
        this.lastAdTime = Date.now();
        
        // Give bonus power-ups
        this.giveBonusPowerUps(2);
        
        // Show success message
        this.showAdRewardMessage('You got 2 bonus power-ups!');
    }
    
    showRewardedModal() {
        if (this.adFree) return;
        this.rewardedModal.style.display = 'block';
        this.gameRunning = false; // Pause game
    }
    
    hideRewardedModal() {
        this.rewardedModal.style.display = 'none';
        this.gameRunning = true; // Resume game
    }
    
    showRewardedAd() {
        // Simulate rewarded ad (replace with actual ad SDK)
        this.hideRewardedModal();
        
        // Give 3 random power-ups
        this.giveRandomPowerUps(3);
        
        // Show success message
        this.showAdRewardMessage('You got 3 random power-ups!');
    }
    
    giveBonusPowerUps(count) {
        this.powerups += count;
        this.powerupsElement.textContent = this.powerups;
        
        // Activate random power-ups
        const powerUpTypes = ['doubleJump', 'speedBoost', 'invincibility', 'magnet', 'timeSlow'];
        for (let i = 0; i < count; i++) {
            const randomType = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
            this.activatePowerUp(randomType);
        }
    }
    
    giveRandomPowerUps(count) {
        const powerUpTypes = ['doubleJump', 'speedBoost', 'invincibility', 'magnet', 'timeSlow'];
        for (let i = 0; i < count; i++) {
            const randomType = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
            this.activatePowerUp(randomType);
        }
    }
    
    showAdRewardMessage(message) {
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(135deg, #48bb78, #38a169);
            color: white;
            padding: 20px 30px;
            border-radius: 25px;
            font-weight: bold;
            font-size: 1.3em;
            z-index: 3000;
            animation: adRewardMessage 3s ease-out forwards;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 3000);
    }
    
    toggleAdFree() {
        this.adFree = !this.adFree;
        
        if (this.adFree) {
            // Hide ad containers
            document.querySelector('.ad-container').style.display = 'none';
            
            // Show ad-free badge
            const badge = document.createElement('div');
            badge.className = 'ad-free-badge';
            badge.textContent = '🌟 Ad-Free';
            document.body.appendChild(badge);
        } else {
            // Show ad containers
            document.querySelector('.ad-container').style.display = 'block';
            
            // Remove ad-free badge
            const badge = document.querySelector('.ad-free-badge');
            if (badge) {
                document.body.removeChild(badge);
            }
        }
    }
    
    activatePowerUp(type) {
        this.activePowerUps[type] = true;
        this.powerUpTimers[type] = this.powerUpDuration;
        
        // Special effects for different power-ups
        switch(type) {
            case 'doubleJump':
                this.canDoubleJump = true;
                this.hasDoubleJumped = false;
                this.createParticles(this.player.x + this.player.width/2, this.player.y + this.player.height/2, '#00FFFF', 15);
                break;
            case 'speedBoost':
                this.player.speed = 10; // Double speed
                this.createParticles(this.player.x + this.player.width/2, this.player.y + this.player.height/2, '#FFD700', 15);
                break;
            case 'invincibility':
                this.player.invincible = true;
                this.player.invincibleTime = this.powerUpDuration;
                this.createParticles(this.player.x + this.player.width/2, this.player.y + this.player.height/2, '#FF69B4', 20);
                break;
            case 'magnet':
                this.createParticles(this.player.x + this.player.width/2, this.player.y + this.player.height/2, '#FF4500', 15);
                break;
            case 'timeSlow':
                this.createParticles(this.player.x + this.player.width/2, this.player.y + this.player.height/2, '#9370DB', 15);
                break;
        }
        
        // Show power-up notification
        this.showPowerUpNotification(type);
    }
    
    updatePowerUps() {
        for (let powerUp in this.powerUpTimers) {
            if (this.powerUpTimers[powerUp] > 0) {
                this.powerUpTimers[powerUp]--;
                
                if (this.powerUpTimers[powerUp] <= 0) {
                    this.deactivatePowerUp(powerUp);
                }
            }
        }
        
        // Update the UI
        this.updatePowerUpUI();
    }
    
    deactivatePowerUp(type) {
        this.activePowerUps[type] = false;
        this.powerUpTimers[type] = 0;
        
        switch(type) {
            case 'doubleJump':
                this.canDoubleJump = false;
                this.hasDoubleJumped = false;
                break;
            case 'speedBoost':
                this.player.speed = 6; // Reset to normal speed
                break;
            case 'invincibility':
                this.player.invincible = false;
                this.player.invincibleTime = 0;
                break;
        }
    }
    
    showPowerUpNotification(type) {
        const powerUpNames = {
            'doubleJump': 'Double Jump!',
            'speedBoost': 'Speed Boost!',
            'invincibility': 'Invincibility!',
            'magnet': 'Coin Magnet!',
            'timeSlow': 'Time Slow!'
        };
        
        // Create temporary notification
        const notification = document.createElement('div');
        notification.textContent = powerUpNames[type];
        notification.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(135deg, #FF69B4, #FF1493);
            color: white;
            padding: 15px 30px;
            border-radius: 25px;
            font-weight: bold;
            font-size: 1.5em;
            z-index: 1000;
            animation: powerUpNotification 2s ease-out forwards;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 2000);
    }
    
    updatePowerUpUI() {
        this.powerUpStatus.innerHTML = '';
        
        for (let powerUp in this.powerUpTimers) {
            if (this.powerUpTimers[powerUp] > 0) {
                const secondsLeft = Math.ceil(this.powerUpTimers[powerUp] / 60);
                const progress = (this.powerUpTimers[powerUp] / this.powerUpDuration) * 360; // Convert to degrees
                
                const powerUpIcons = {
                    'doubleJump': '🦘',
                    'speedBoost': '⚡',
                    'invincibility': '🛡️',
                    'magnet': '🧲',
                    'timeSlow': '⏰'
                };
                
                const powerUpNames = {
                    'doubleJump': 'Double Jump',
                    'speedBoost': 'Speed Boost',
                    'invincibility': 'Invincibility',
                    'magnet': 'Coin Magnet',
                    'timeSlow': 'Time Slow'
                };
                
                const powerUpItem = document.createElement('div');
                powerUpItem.className = `power-up-item power-up-${powerUp}`;
                powerUpItem.innerHTML = `
                    <div class="power-up-progress" style="background: conic-gradient(from 0deg, transparent 0deg, rgba(255, 255, 255, 0.3) ${progress}deg, transparent ${progress}deg);"></div>
                    ${powerUpIcons[powerUp]}
                    <div class="power-up-timer ${secondsLeft <= 3 ? 'critical' : ''}">${secondsLeft}</div>
                    <div class="power-up-name">${powerUpNames[powerUp]}</div>
                `;
                
                this.powerUpStatus.appendChild(powerUpItem);
            }
        }
    }
    
    generateBackground() {
        // Generate clouds
        for (let i = 0; i < 5; i++) {
            this.clouds.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * 150,
                width: 60 + Math.random() * 40,
                height: 30 + Math.random() * 20,
                speed: 0.5 + Math.random() * 0.5
            });
        }
        
        // Generate stars
        for (let i = 0; i < 20; i++) {
            this.stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * 200,
                size: 1 + Math.random() * 2,
                twinkle: Math.random() * Math.PI * 2
            });
        }
    }
    
    generateLevel() {
        // Clear existing objects
        this.platforms = [];
        this.collectibles = [];
        this.enemies = [];
        this.powerUps = [];
        
        // Ground platform
        this.platforms.push({
            x: 0,
            y: 350,
            width: 800,
            height: 50,
            color: '#8B4513',
            type: 'ground'
        });
        
        // Generate random platforms without overlap
        const platformCount = 8 + this.level * 2;
        let attempts = 0;
        const maxAttempts = 1000;
        
        // Create vertical zones for better distribution
        const zones = [
            { minY: 100, maxY: 180, minWidth: 80, maxWidth: 120 },  // Lower zone
            { minY: 200, maxY: 280, minWidth: 70, maxWidth: 110 },  // Middle zone
            { minY: 300, maxY: 320, minWidth: 60, maxWidth: 100 }   // Upper zone
        ];
        
        for (let i = 0; i < platformCount && attempts < maxAttempts; i++) {
            attempts++;
            
            // Select a random zone for better vertical distribution
            const zone = zones[Math.floor(Math.random() * zones.length)];
            
            const newPlatform = {
                x: Math.random() * 700,
                y: zone.minY + Math.random() * (zone.maxY - zone.minY),
                width: zone.minWidth + Math.random() * (zone.maxWidth - zone.minWidth),
                height: 20,
                color: '#228B22',
                type: 'normal',
                animationOffset: Math.random() * Math.PI * 2
            };
            
            // Check if this platform overlaps with any existing platform
            let overlaps = false;
            for (let existingPlatform of this.platforms) {
                if (this.checkPlatformOverlap(newPlatform, existingPlatform)) {
                    overlaps = true;
                    break;
                }
            }
            
            // If no overlap, add the platform
            if (!overlaps) {
                this.platforms.push(newPlatform);
                attempts = 0; // Reset attempts for next platform
            } else {
                i--; // Try again for this platform
            }
        }
        
        // Generate collectibles
        let collectibleCount = 5 + this.level;
        
        // FLOOD cheat: 10x more coins
        if (this.activeCheat === 'FLOOD') {
            collectibleCount *= 10;
        }
        
        for (let i = 0; i < collectibleCount; i++) {
            this.collectibles.push({
                x: Math.random() * 750,
                y: Math.random() * 300,
                width: 25,
                height: 25,
                color: '#FFD700',
                collected: false,
                animationFrame: Math.random() * Math.PI * 2,
                value: 10
            });
        }
        
        // Generate power-ups
        let powerUpCount = Math.random() < 0.7 ? 1 : 0;
        
        // POWERFUL cheat: 3 power-ups per level
        if (this.activeCheat === 'POWERFUL') {
            powerUpCount = 3;
        }
        
        const powerUpTypes = ['doubleJump', 'speedBoost', 'invincibility', 'magnet', 'timeSlow'];
        
        for (let i = 0; i < powerUpCount; i++) {
            const powerUpType = powerUpTypes[Math.floor(Math.random() * powerUpTypes.length)];
            const powerUpColors = {
                'doubleJump': '#00FFFF',
                'speedBoost': '#FFD700',
                'invincibility': '#FF69B4',
                'magnet': '#FF4500',
                'timeSlow': '#9370DB'
            };
            
            this.powerUps.push({
                x: Math.random() * 750,
                y: Math.random() * 300,
                width: 30,
                height: 30,
                color: powerUpColors[powerUpType],
                type: powerUpType,
                collected: false,
                animationFrame: 0
            });
        }
        
        // Generate enemies
        let enemyCount = 2 + this.level;
        
        // FRIENDLY cheat: Only 2 enemies
        if (this.activeCheat === 'FRIENDLY') {
            enemyCount = 2;
        }
        
        for (let i = 0; i < enemyCount; i++) {
            this.enemies.push({
                x: 100 + Math.random() * 600,
                y: 310,
                width: 30,
                height: 30,
                velocityX: (Math.random() - 0.5) * 3,
                color: '#FF0000',
                direction: 1,
                animationFrame: 0,
                health: 1
            });
        }
    }
    
    handleInput() {
        // Horizontal movement
        if (this.keys['ArrowLeft'] || this.keys['KeyA']) {
            this.player.velocityX = -this.player.speed;
            this.player.direction = -1;
        } else if (this.keys['ArrowRight'] || this.keys['KeyD']) {
            this.player.velocityX = this.player.speed;
            this.player.direction = 1;
        } else {
            this.player.velocityX *= 0.8; // Friction
        }
        
        // Jumping
        if (this.keys['Space'] || this.keys['ArrowUp'] || this.keys['KeyW']) {
            if (this.player.onGround) {
                // Normal jump
                this.player.velocityY = -this.player.jumpPower;
                this.player.onGround = false;
                this.hasDoubleJumped = false;
                this.playSound('jump');
                this.createParticles(this.player.x + this.player.width/2, this.player.y + this.player.height, '#FFD700', 5);
            } else if (this.canDoubleJump && !this.hasDoubleJumped) {
                // Double jump
                this.player.velocityY = -this.player.jumpPower * 0.8;
                this.hasDoubleJumped = true;
                this.playSound('jump');
                this.createParticles(this.player.x + this.player.width/2, this.player.y + this.player.height, '#00FFFF', 8);
            }
        }
    }
    
    createParticles(x, y, color, count) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: x,
                y: y,
                velocityX: (Math.random() - 0.5) * 4,
                velocityY: (Math.random() - 0.5) * 4,
                color: color,
                size: 2 + Math.random() * 3,
                life: 30 + Math.random() * 30
            });
        }
    }
    
    update() {
        if (!this.gameRunning) return;
        
        this.handleInput();
        
        // Apply gravity
        this.player.velocityY += 0.8;
        
        // Update player position
        this.player.x += this.player.velocityX;
        this.player.y += this.player.velocityY;
        
        // Update player animation
        this.player.animationFrame += 0.2;
        
        // Keep player in bounds
        if (this.player.x < 0) this.player.x = 0;
        if (this.player.x + this.player.width > this.canvas.width) {
            this.player.x = this.canvas.width - this.player.width;
        }
        
        // Update invincibility
        if (this.player.invincible) {
            this.player.invincibleTime--;
            if (this.player.invincibleTime <= 0) {
                this.player.invincible = false;
            }
        }
        
        // Platform collision detection
        this.player.onGround = false;
        for (let platform of this.platforms) {
            if (this.checkCollision(this.player, platform)) {
                if (this.player.velocityY > 0) {
                    this.player.y = platform.y - this.player.height;
                    this.player.velocityY = 0;
                    this.player.onGround = true;
                } else if (this.player.velocityY < 0) {
                    this.player.y = platform.y + platform.height;
                    this.player.velocityY = 0;
                }
            }
        }
        
        // Collectible collision detection
        for (let collectible of this.collectibles) {
            if (!collectible.collected && this.checkCollision(this.player, collectible)) {
                collectible.collected = true;
                
                // MULTIPLY cheat: 100x score multiplier
                let scoreIncrease = collectible.value;
                if (this.activeCheat === 'MULTIPLY') {
                    scoreIncrease *= 100;
                }
                
                this.score += scoreIncrease;
                this.scoreElement.textContent = this.score;
                this.playSound('coin');
                this.createParticles(collectible.x + collectible.width/2, collectible.y + collectible.height/2, '#FFD700', 8);
            }
        }
        
        // Power-up collision detection
        for (let powerUp of this.powerUps) {
            if (!powerUp.collected && this.checkCollision(this.player, powerUp)) {
                powerUp.collected = true;
                this.powerups++;
                this.powerupsElement.textContent = this.powerups;
                this.playSound('powerup');
                this.createParticles(powerUp.x + powerUp.width/2, powerUp.y + powerUp.height/2, '#FF69B4', 12);
                
                // Activate power-up effect
                this.activatePowerUp(powerUp.type);
            }
        }
        
        // Enemy collision detection
        for (let enemy of this.enemies) {
            if (this.checkCollision(this.player, enemy) && !this.player.invincible) {
                // NODEATH cheat: Don't lose lives
                if (this.activeCheat !== 'NODEATH') {
                    this.lives--;
                    this.livesElement.textContent = this.lives;
                }
                
                this.player.x = 50;
                this.player.y = 300;
                this.player.invincible = true;
                this.player.invincibleTime = 120; // 2 seconds at 60fps
                this.playSound('hurt');
                this.createParticles(this.player.x + this.player.width/2, this.player.y + this.player.height/2, '#FF0000', 10);
                
                if (this.lives <= 0) {
                    this.gameOver();
                }
            }
        }
        
        // Update enemies
        for (let enemy of this.enemies) {
            enemy.x += enemy.velocityX;
            enemy.animationFrame += 0.1;
            
            // Bounce off walls
            if (enemy.x <= 0 || enemy.x + enemy.width >= this.canvas.width) {
                enemy.velocityX *= -1;
            }
        }
        
        // Update particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            particle.x += particle.velocityX;
            particle.y += particle.velocityY;
            particle.life--;
            
            if (particle.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
        
        // Magnet effect for coins
        if (this.activePowerUps.magnet) {
            for (let collectible of this.collectibles) {
                if (!collectible.collected) {
                    const dx = this.player.x + this.player.width/2 - collectible.x - collectible.width/2;
                    const dy = this.player.y + this.player.height/2 - collectible.y - collectible.height/2;
                    const distance = Math.sqrt(dx*dx + dy*dy);
                    
                    if (distance < 100) {
                        const speed = 3;
                        collectible.x += (dx / distance) * speed;
                        collectible.y += (dy / distance) * speed;
                    }
                }
            }
        }
        
        // Update power-ups
        this.updatePowerUps();
        
        // Update background elements
        for (let cloud of this.clouds) {
            cloud.x += cloud.speed;
            if (cloud.x > this.canvas.width + 100) {
                cloud.x = -100;
            }
        }
        
        // Check if level is complete
        if (this.collectibles.every(c => c.collected)) {
            this.nextLevel();
        }
    }
    
    checkCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    checkPlatformOverlap(platform1, platform2) {
        // Add generous padding to ensure platforms are well-separated
        const horizontalPadding = 40; // More horizontal space
        const verticalPadding = 60;   // More vertical space for jumping
        
        return platform1.x < platform2.x + platform2.width + horizontalPadding &&
               platform1.x + platform1.width + horizontalPadding > platform2.x &&
               platform1.y < platform2.y + platform2.height + verticalPadding &&
               platform1.y + platform1.height + verticalPadding > platform2.y;
    }
    
    nextLevel() {
        this.level++;
        this.levelElement.textContent = this.level;
        this.playSound('levelComplete');
        this.createParticles(this.canvas.width/2, this.canvas.height/2, '#00FF00', 20);
        
        // Show interstitial ad modal
        this.showInterstitialModal();
        
        this.generateLevel();
        this.player.x = 50;
        this.player.y = 300;
    }
    
    gameOver() {
        this.gameRunning = false;
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = 'white';
        this.ctx.font = 'bold 48px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 50);
        
        this.ctx.font = 'bold 24px Arial';
        this.ctx.fillText(`Final Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2);
        this.ctx.fillText('Click Restart to play again', this.canvas.width / 2, this.canvas.height / 2 + 50);
    }
    
    restartGame() {
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.powerups = 0;
        this.gameRunning = true;
        
        this.player.x = 50;
        this.player.y = 300;
        this.player.velocityX = 0;
        this.player.velocityY = 0;
        this.player.invincible = false;
        this.player.invincibleTime = 0;
        
        this.scoreElement.textContent = this.score;
        this.livesElement.textContent = this.lives;
        this.levelElement.textContent = this.level;
        this.powerupsElement.textContent = this.powerups;
        
        this.particles = [];
        this.generateLevel();
    }
    
    draw() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw background gradient
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(0.5, '#98FB98');
        gradient.addColorStop(1, '#FFB6C1');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw stars
        for (let star of this.stars) {
            this.ctx.fillStyle = `rgba(255, 255, 255, ${0.5 + 0.5 * Math.sin(star.twinkle)})`;
            this.ctx.fillRect(star.x, star.y, star.size, star.size);
            star.twinkle += 0.02;
        }
        
        // Draw clouds
        for (let cloud of this.clouds) {
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            this.ctx.beginPath();
            this.ctx.arc(cloud.x, cloud.y, cloud.width/2, 0, Math.PI * 2);
            this.ctx.arc(cloud.x + cloud.width/3, cloud.y, cloud.height/2, 0, Math.PI * 2);
            this.ctx.arc(cloud.x + cloud.width*2/3, cloud.y, cloud.width/3, 0, Math.PI * 2);
            this.ctx.fill();
        }
        
        // Draw platforms
        for (let platform of this.platforms) {
            if (platform.type === 'ground') {
                // Draw ground with texture
                this.ctx.fillStyle = platform.color;
                this.ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
                
                // Add grass texture
                this.ctx.fillStyle = '#228B22';
                for (let i = 0; i < platform.width; i += 10) {
                    this.ctx.fillRect(platform.x + i, platform.y, 2, 5);
                }
            } else {
                // Animated floating platforms
                const bounce = Math.sin(this.player.animationFrame + platform.animationOffset) * 2;
                this.ctx.fillStyle = platform.color;
                this.ctx.fillRect(platform.x, platform.y + bounce, platform.width, platform.height);
                
                // Add platform glow
                this.ctx.shadowColor = platform.color;
                this.ctx.shadowBlur = 10;
                this.ctx.fillRect(platform.x, platform.y + bounce, platform.width, platform.height);
                this.ctx.shadowBlur = 0;
            }
        }
        
        // Draw collectibles with animation
        for (let collectible of this.collectibles) {
            if (!collectible.collected) {
                const bounce = Math.sin(collectible.animationFrame) * 3;
                const scale = 1 + Math.sin(collectible.animationFrame * 2) * 0.1;
                
                this.ctx.save();
                this.ctx.translate(collectible.x + collectible.width/2, collectible.y + collectible.height/2 + bounce);
                this.ctx.scale(scale, scale);
                
                // Draw coin
                this.ctx.fillStyle = collectible.color;
                this.ctx.beginPath();
                this.ctx.arc(0, 0, collectible.width/2, 0, Math.PI * 2);
                this.ctx.fill();
                
                // Add shine
                this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
                this.ctx.beginPath();
                this.ctx.arc(-2, -2, collectible.width/4, 0, Math.PI * 2);
                this.ctx.fill();
                
                this.ctx.restore();
                collectible.animationFrame += 0.1;
            }
        }
        
        // Draw power-ups
        for (let powerUp of this.powerUps) {
            if (!powerUp.collected) {
                const bounce = Math.sin(powerUp.animationFrame) * 4;
                const rotation = powerUp.animationFrame * 0.1;
                
                this.ctx.save();
                this.ctx.translate(powerUp.x + powerUp.width/2, powerUp.y + powerUp.height/2 + bounce);
                this.ctx.rotate(rotation);
                
                // Draw power-up
                this.ctx.fillStyle = powerUp.color;
                this.ctx.fillRect(-powerUp.width/2, -powerUp.height/2, powerUp.width, powerUp.height);
                
                // Add sparkle effect
                this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                this.ctx.fillRect(-2, -powerUp.height/2, 4, 4);
                this.ctx.fillRect(powerUp.width/2 - 2, -2, 4, 4);
                
                this.ctx.restore();
                powerUp.animationFrame += 0.15;
            }
        }
        
        // Draw enemies with animation
        for (let enemy of this.enemies) {
            const bounce = Math.sin(enemy.animationFrame) * 2;
            
            this.ctx.fillStyle = enemy.color;
            this.ctx.fillRect(enemy.x, enemy.y + bounce, enemy.width, enemy.height);
            
            // Add eyes
            this.ctx.fillStyle = 'white';
            this.ctx.fillRect(enemy.x + 5, enemy.y + 5 + bounce, 6, 6);
            this.ctx.fillRect(enemy.x + 19, enemy.y + 5 + bounce, 6, 6);
            
            this.ctx.fillStyle = 'black';
            this.ctx.fillRect(enemy.x + 7, enemy.y + 7 + bounce, 2, 2);
            this.ctx.fillRect(enemy.x + 21, enemy.y + 7 + bounce, 2, 2);
        }
        
        // Draw particles
        for (let particle of this.particles) {
            this.ctx.fillStyle = particle.color;
            this.ctx.globalAlpha = particle.life / 60;
            this.ctx.fillRect(particle.x, particle.y, particle.size, particle.size);
        }
        this.ctx.globalAlpha = 1;
        
        // Draw player with invincibility effect
        if (!this.player.invincible || Math.floor(this.player.invincibleTime / 5) % 2) {
            const bounce = Math.sin(this.player.animationFrame) * 2;
            
            this.ctx.save();
            this.ctx.translate(this.player.x + this.player.width/2, this.player.y + this.player.height/2 + bounce);
            this.ctx.scale(this.player.direction, 1);
            
            // Draw player body
            this.ctx.fillStyle = this.player.color;
            this.ctx.fillRect(-this.player.width/2, -this.player.height/2, this.player.width, this.player.height);
            
            // Draw eyes
            this.ctx.fillStyle = 'white';
            this.ctx.fillRect(-this.player.width/2 + 5, -this.player.height/2 + 5, 8, 8);
            this.ctx.fillRect(-this.player.width/2 + 22, -this.player.height/2 + 5, 8, 8);
            
            this.ctx.fillStyle = 'black';
            this.ctx.fillRect(-this.player.width/2 + 7, -this.player.height/2 + 7, 4, 4);
            this.ctx.fillRect(-this.player.width/2 + 24, -this.player.height/2 + 7, 4, 4);
            
            // Draw mouth
            this.ctx.fillStyle = '#FF1493';
            this.ctx.fillRect(-this.player.width/2 + 12, -this.player.height/2 + 25, 11, 3);
            
            this.ctx.restore();
        }
    }
    
    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// Start the game when the page loads
window.addEventListener('load', () => {
    new EpicPlatformerGame();
});
