// ============================================
// GAME.JS - Core Game Engine
// ============================================

class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameState = 'menu'; // menu, setup, playing, paused, roundSummary, gameOver
        this.currentRound = 1;
        this.totalRounds = 3;
        this.gamePhase = 'hiding'; // hiding, seeking, summary
        this.hideTime = 60; // seconds
        this.seekTime = 120; // seconds
        this.currentTime = this.hideTime;
        this.players = [];
        this.currentSeekerIndex = -1;
        this.mansion = null;
        this.playerManager = null;
        this.ui = null;
        this.audioManager = null;
        this.puzzleManager = null;
        this.gameRunning = false;
        this.lastFrameTime = 0;
        this.deltaTime = 0;
        
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        this.setupEventListeners();
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight - 120; // Account for HUD
    }

    setupEventListeners() {
        // Main Menu
        document.getElementById('singlePlayerBtn')?.addEventListener('click', () => this.startSinglePlayer());
        document.getElementById('multiplayerBtn')?.addEventListener('click', () => this.startMultiplayer());
        document.getElementById('settingsBtn')?.addEventListener('click', () => this.openSettings());
        
        // Player Setup
        document.getElementById('startGameBtn')?.addEventListener('click', () => this.initializeGame());
        document.getElementById('backToMenuBtn')?.addEventListener('click', () => this.backToMenu());
        
        // Game Controls
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));
        document.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        document.addEventListener('click', (e) => this.handleClick(e));
        
        // Pause Menu
        document.getElementById('resumeBtn')?.addEventListener('click', () => this.resumeGame());
        document.getElementById('restartBtn')?.addEventListener('click', () => this.restartRound());
        document.getElementById('quitBtn')?.addEventListener('click', () => this.quitToMenu());
        
        // Round Summary
        document.getElementById('nextRoundBtn')?.addEventListener('click', () => this.nextRound());
        
        // Game Over
        document.getElementById('playAgainBtn')?.addEventListener('click', () => this.backToMenu());
        document.getElementById('exitToMenuBtn')?.addEventListener('click', () => this.backToMenu());
        
        // Overlays
        document.getElementById('closeScoreboardBtn')?.addEventListener('click', () => this.ui.closeScoreboard());
        document.getElementById('closeMapBtn')?.addEventListener('click', () => this.ui.closeMap());
        document.getElementById('closeInventoryBtn')?.addEventListener('click', () => this.ui.closeInventory());
    }

    startSinglePlayer() {
        this.gameMode = 'singleplayer';
        this.showScreen('playerSetup');
    }

    startMultiplayer() {
        this.gameMode = 'multiplayer';
        this.showScreen('playerSetup');
    }

    initializeGame() {
        const playerCount = parseInt(document.getElementById('playerCount')?.value || 2);
        const playerName = document.getElementById('playerName')?.value || 'Player';
        const difficulty = document.getElementById('difficulty')?.value || 'medium';
        
        // Initialize managers
        this.playerManager = new PlayerManager();
        this.mansion = new Mansion();
        this.ui = new UIManager(this);
        this.audioManager = new AudioManager();
        this.puzzleManager = new PuzzleManager();
        
        // Create players
        for (let i = 0; i < playerCount; i++) {
            const isPlayer = i === 0;
            const player = new Player(i, isPlayer ? playerName : `AI-${i}`, isPlayer);
            this.players.push(player);
        }
        
        // Set first seeker
        this.currentSeekerIndex = 0;
        this.players[this.currentSeekerIndex].role = 'seeker';
        
        this.currentRound = 1;
        this.gameRunning = true;
        this.gameState = 'playing';
        this.gamePhase = 'hiding';
        this.currentTime = this.hideTime;
        
        this.showScreen('gameArea');
        this.audioManager.playBackgroundMusic();
        this.gameLoop();
    }

    gameLoop() {
        const currentTime = Date.now();
        this.deltaTime = (currentTime - this.lastFrameTime) / 1000;
        this.lastFrameTime = currentTime;
        
        if (this.gameRunning && this.gameState === 'playing') {
            this.update();
            this.render();
        }
        
        requestAnimationFrame(() => this.gameLoop());
    }

    update() {
        // Update timer
        this.currentTime -= this.deltaTime;
        
        if (this.currentTime <= 0) {
            this.phaseTimeout();
        }
        
        // Update players
        for (const player of this.players) {
            if (player.isHuman) {
                player.update(this.deltaTime);
            } else if (this.gameMode === 'singleplayer' && player.role === 'hider') {
                player.updateAI(this.deltaTime, this.mansion, this.players);
            } else if (this.gameMode === 'singleplayer' && player.role === 'seeker') {
                player.updateAISeeker(this.deltaTime, this.mansion, this.players);
            }
            
            // Check collisions/interactions
            this.checkPlayerInteractions(player);
        }
        
        // Update mansion
        this.mansion.update(this.deltaTime);
        
        // Update UI
        this.ui.updateHUD(this.currentRound, this.gamePhase, this.currentTime, this.players, this.currentSeekerIndex);
    }

    render() {
        // Clear canvas
        this.ctx.fillStyle = '#0a0e27';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw mansion
        this.mansion.render(this.ctx, this.players);
        
        // Draw players
        for (const player of this.players) {
            player.render(this.ctx);
        }
        
        // Draw UI overlays
        this.ui.render(this.ctx);
    }

    phaseTimeout() {
        if (this.gamePhase === 'hiding') {
            this.startSeeking();
        } else if (this.gamePhase === 'seeking') {
            this.endRound();
        }
    }

    startSeeking() {
        this.gamePhase = 'seeking';
        this.currentTime = this.seekTime;
        this.audioManager.playSoundEffect('seekerStarted');
        
        // Make hiders visible to seeker only
        for (let i = 0; i < this.players.length; i++) {
            if (i !== this.currentSeekerIndex) {
                this.players[i].isHiding = true;
            }
        }
    }

    checkPlayerInteractions(player) {
        // Check if seeker found hiders
        if (player.role === 'seeker') {
            for (let i = 0; i < this.players.length; i++) {
                if (i !== this.currentSeekerIndex) {
                    const hider = this.players[i];
                    const distance = Math.hypot(player.x - hider.x, player.y - hider.y);
                    if (distance < 40) {
                        this.foundHider(hider);
                    }
                }
            }
        }
        
        // Check furniture interactions
        const furniture = this.mansion.getCurrentRoomFurniture(player.x, player.y);
        for (const item of furniture) {
            if (player.canInteract(item)) {
                if (player.isHiding && this.gamePhase === 'hiding') {
                    player.hideInFurniture(item);
                }
            }
        }
    }

    foundHider(hider) {
        hider.lives--;
        hider.isHiding = false;
        this.audioManager.playSoundEffect('playerFound');
        
        if (hider.lives <= 0) {
            hider.isEliminated = true;
        }
    }

    endRound() {
        this.gamePhase = 'summary';
        this.gameRunning = false;
        
        // Calculate seeker loss
        let hidersFound = 0;
        for (let i = 0; i < this.players.length; i++) {
            if (i !== this.currentSeekerIndex && this.players[i].isHiding) {
                hidersFound++;
            }
        }
        
        // Seeker loses 1 life if no hiders found
        if (hidersFound === 0) {
            this.players[this.currentSeekerIndex].lives--;
        }
        
        this.showRoundSummary();
    }

    nextRound() {
        if (this.currentRound < this.totalRounds) {
            this.currentRound++;
            
            // Find new seeker (player with most lives lost)
            let maxLivesLost = -1;
            let newSeekerIndex = 0;
            
            for (let i = 0; i < this.players.length; i++) {
                const livesLost = 3 - this.players[i].lives;
                if (livesLost > maxLivesLost) {
                    maxLivesLost = livesLost;
                    newSeekerIndex = i;
                }
            }
            
            // Update roles
            for (let i = 0; i < this.players.length; i++) {
                this.players[i].role = i === newSeekerIndex ? 'seeker' : 'hider';
                this.players[i].isHiding = false;
                this.players[i].isEliminated = false;
            }
            
            this.currentSeekerIndex = newSeekerIndex;
            this.gamePhase = 'hiding';
            this.currentTime = this.hideTime;
            this.gameRunning = true;
            
            // Reset positions
            this.mansion.resetRooms();
            this.showScreen('gameArea');
        } else {
            this.endGame();
        }
    }

    endGame() {
        this.gameRunning = false;
        
        // Calculate final winner
        let winnerIndex = 0;
        let minLivesLost = 3;
        
        for (let i = 0; i < this.players.length; i++) {
            const livesLost = 3 - this.players[i].lives;
            if (livesLost < minLivesLost) {
                minLivesLost = livesLost;
                winnerIndex = i;
            }
        }
        
        this.showGameOver(winnerIndex);
    }

    showScreen(screenName) {
        document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
        document.getElementById(screenName)?.classList.add('active');
    }

    showRoundSummary() {
        this.showScreen('roundSummary');
        this.ui.displayRoundSummary(this.currentRound, this.players);
    }

    showGameOver(winnerIndex) {
        this.showScreen('gameOver');
        this.ui.displayGameOver(this.players, winnerIndex);
    }

    resumeGame() {
        this.gameRunning = true;
        this.gameState = 'playing';
        this.showScreen('gameArea');
    }

    restartRound() {
        this.initializeGame();
    }

    quitToMenu() {
        this.backToMenu();
    }

    backToMenu() {
        this.gameRunning = false;
        this.players = [];
        this.showScreen('mainMenu');
    }

    handleKeyDown(e) {
        if (this.gameState !== 'playing' || !this.gameRunning) return;
        
        const humanPlayer = this.players.find(p => p.isHuman);
        if (!humanPlayer) return;
        
        switch(e.key.toLowerCase()) {
            case 'w':
            case 'arrowup':
                humanPlayer.moveUp = true;
                break;
            case 's':
            case 'arrowdown':
                humanPlayer.moveDown = true;
                break;
            case 'a':
            case 'arrowleft':
                humanPlayer.moveLeft = true;
                break;
            case 'd':
            case 'arrowright':
                humanPlayer.moveRight = true;
                break;
            case 'e':
                humanPlayer.interact();
                break;
            case 'm':
                this.ui.toggleMap();
                break;
            case 'i':
                this.ui.toggleInventory();
                break;
            case 'escape':
                this.gameRunning = false;
                this.showScreen('pauseMenu');
                break;
        }
    }

    handleKeyUp(e) {
        const humanPlayer = this.players.find(p => p.isHuman);
        if (!humanPlayer) return;
        
        switch(e.key.toLowerCase()) {
            case 'w':
            case 'arrowup':
                humanPlayer.moveUp = false;
                break;
            case 's':
            case 'arrowdown':
                humanPlayer.moveDown = false;
                break;
            case 'a':
            case 'arrowleft':
                humanPlayer.moveLeft = false;
                break;
            case 'd':
            case 'arrowright':
                humanPlayer.moveRight = false;
                break;
        }
    }

    handleMouseMove(e) {
        // Handle mouse-based interactions if needed
    }

    handleClick(e) {
        if (this.gameState !== 'playing') return;
        const humanPlayer = this.players.find(p => p.isHuman);
        if (!humanPlayer) return;
        // Can implement click-based interactions here
    }

    openSettings() {
        this.showScreen('settingsScreen');
    }
}

// Initialize game when page loads
window.addEventListener('load', () => {
    // Hide loading screen
    setTimeout(() => {
        document.getElementById('loadingScreen')?.classList.remove('active');
        document.getElementById('mainMenu')?.classList.add('active');
    }, 1500);
    
    // Initialize game
    window.game = new Game();
});
