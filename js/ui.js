// ============================================
// UI.JS - User Interface Management
// ============================================

class UIManager {
    constructor(game) {
        this.game = game;
        this.isMapOpen = false;
        this.isInventoryOpen = false;
        this.isScoreboardOpen = false;
    }

    updateHUD(round, phase, timeLeft, players, seekerIndex) {
        // Update round display
        document.getElementById('roundDisplay').textContent = `${round}/3`;
        
        // Update phase display
        document.getElementById('phaseDisplay').textContent = phase.charAt(0).toUpperCase() + phase.slice(1);
        
        // Update timer
        const timerDisplay = document.getElementById('timerDisplay');
        const seconds = Math.ceil(timeLeft);
        timerDisplay.textContent = `${seconds}s`;
        
        // Add warning animation if less than 10 seconds
        if (seconds <= 10 && seconds > 0) {
            timerDisplay.classList.add('warning');
        } else {
            timerDisplay.classList.remove('warning');
        }
        
        // Update lives
        const humanPlayer = players.find(p => p.isHuman);
        if (humanPlayer) {
            document.getElementById('livesDisplay').textContent = `❤️ ${humanPlayer.lives}`;
            document.getElementById('roleDisplay').textContent = humanPlayer.role.charAt(0).toUpperCase() + humanPlayer.role.slice(1);
        }
    }

    displayRoundSummary(round, players) {
        const statsContainer = document.getElementById('roundStats');
        statsContainer.innerHTML = '';
        
        for (const player of players) {
            const statItem = document.createElement('div');
            statItem.className = 'stat-item';
            statItem.innerHTML = `
                <div class="stat-label">${player.name}</div>
                <div class="stat-value">Lives: ${player.lives}</div>
                <div class="stat-label">Role: ${player.role}</div>
            `;
            statsContainer.appendChild(statItem);
        }
    }

    displayGameOver(players, winnerIndex) {
        const finalStatsContainer = document.getElementById('finalStats');
        finalStatsContainer.innerHTML = `<h2>Winner: ${players[winnerIndex].name}!</h2>`;
        
        // Sort players by lives remaining
        const sortedPlayers = [...players].sort((a, b) => b.lives - a.lives);
        
        for (const player of sortedPlayers) {
            const statItem = document.createElement('div');
            statItem.className = 'final-stat-item';
            statItem.innerHTML = `
                <span>${player.name}</span>
                <span>❤️ ${player.lives} Lives</span>
            `;
            finalStatsContainer.appendChild(statItem);
        }
    }

    toggleMap() {
        const mapOverlay = document.getElementById('mapOverlay');
        this.isMapOpen ? this.closeMap() : this.openMap();
    }

    openMap() {
        this.isMapOpen = true;
        document.getElementById('mapOverlay').classList.remove('hidden');
        this.renderMap();
    }

    closeMap() {
        this.isMapOpen = false;
        document.getElementById('mapOverlay').classList.add('hidden');
    }

    renderMap() {
        const mapCanvas = document.getElementById('mapCanvas');
        const ctx = mapCanvas.getContext('2d');
        
        ctx.fillStyle = 'rgba(30, 30, 50, 0.8)';
        ctx.fillRect(0, 0, mapCanvas.width, mapCanvas.height);
        
        // Draw mansion layout on mini map
        const mansion = this.game.mansion;
        const scaleX = mapCanvas.width / 1200;
        const scaleY = mapCanvas.height / 600;
        
        for (const room of mansion.rooms) {
            ctx.fillStyle = 'rgba(100, 100, 120, 0.5)';
            ctx.fillRect(
                room.x * scaleX,
                room.y * scaleY,
                room.width * scaleX,
                room.height * scaleY
            );
            ctx.strokeStyle = '#ffd700';
            ctx.lineWidth = 1;
            ctx.strokeRect(
                room.x * scaleX,
                room.y * scaleY,
                room.width * scaleX,
                room.height * scaleY
            );
        }
        
        // Draw players on map
        for (let i = 0; i < this.game.players.length; i++) {
            const player = this.game.players[i];
            ctx.fillStyle = i === this.game.currentSeekerIndex ? '#ff6464' : '#6496ff';
            ctx.beginPath();
            ctx.arc(
                player.x * scaleX,
                player.y * scaleY,
                4,
                0,
                Math.PI * 2
            );
            ctx.fill();
        }
    }

    toggleInventory() {
        const inventoryOverlay = document.getElementById('inventoryOverlay');
        this.isInventoryOpen ? this.closeInventory() : this.openInventory();
    }

    openInventory() {
        this.isInventoryOpen = true;
        document.getElementById('inventoryOverlay').classList.remove('hidden');
        this.renderInventory();
    }

    closeInventory() {
        this.isInventoryOpen = false;
        document.getElementById('inventoryOverlay').classList.add('hidden');
    }

    renderInventory() {
        const inventoryList = document.getElementById('inventoryList');
        inventoryList.innerHTML = '';
        
        const humanPlayer = this.game.players.find(p => p.isHuman);
        if (!humanPlayer || humanPlayer.inventory.length === 0) {
            inventoryList.innerHTML = '<div class="inventory-empty">No items in inventory</div>';
            return;
        }
        
        for (const item of humanPlayer.inventory) {
            const itemElement = document.createElement('div');
            itemElement.className = 'inventory-item';
            
            let icon = '📦';
            let description = '';
            
            if (item.type === 'key') {
                icon = '🔑';
                description = `Opens ${item.color} doors`;
            } else if (item.type === 'puzzle') {
                icon = '🧩';
                description = 'Solve for rewards';
            }
            
            itemElement.innerHTML = `
                <div class="inventory-icon">${icon}</div>
                <div class="inventory-details">
                    <div class="inventory-name">${item.name || 'Unknown Item'}</div>
                    <div class="inventory-description">${description}</div>
                </div>
            `;
            
            inventoryList.appendChild(itemElement);
        }
    }

    toggleScoreboard() {
        this.isScoreboardOpen ? this.closeScoreboard() : this.openScoreboard();
    }

    openScoreboard() {
        this.isScoreboardOpen = true;
        document.getElementById('scoreboardOverlay').classList.remove('hidden');
        this.renderScoreboard();
    }

    closeScoreboard() {
        this.isScoreboardOpen = false;
        document.getElementById('scoreboardOverlay').classList.add('hidden');
    }

    renderScoreboard() {
        const playersList = document.getElementById('playersList');
        playersList.innerHTML = '';
        
        for (let i = 0; i < this.game.players.length; i++) {
            const player = this.game.players[i];
            const playerItem = document.createElement('div');
            playerItem.className = 'player-item';
            playerItem.innerHTML = `
                <div class="player-info">
                    <div class="player-name">${player.name}</div>
                    <div class="player-stats">Role: ${player.role} | Found: ${player.isFound ? 'Yes' : 'No'}</div>
                </div>
                <span class="player-lives">❤️ ${player.lives}</span>
                <span class="player-role">${i === this.game.currentSeekerIndex ? 'SEEKER' : 'HIDER'}</span>
            `;
            playersList.appendChild(playerItem);
        }
    }

    render(ctx) {
        // Additional UI rendering on canvas if needed
    }
}
