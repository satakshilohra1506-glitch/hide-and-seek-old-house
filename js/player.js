// ============================================
// PLAYER.JS - Player Class and Management
// ============================================

class Player {
    constructor(id, name, isHuman = false) {
        this.id = id;
        this.name = name;
        this.isHuman = isHuman;
        this.role = 'hider'; // hider or seeker
        this.lives = 3;
        this.isEliminated = false;
        this.isHiding = false;
        this.isFound = false;
        
        // Position
        this.x = 100 + id * 50;
        this.y = 100 + id * 50;
        this.width = 30;
        this.height = 40;
        this.speed = 150; // pixels per second
        
        // Movement
        this.moveUp = false;
        this.moveDown = false;
        this.moveLeft = false;
        this.moveRight = false;
        this.velocityX = 0;
        this.velocityY = 0;
        
        // Inventory
        this.inventory = [];
        this.maxInventorySize = 10;
        
        // Hiding spot
        this.currentHidingSpot = null;
        this.hidingProgress = 0;
        this.interactionRadius = 50;
        
        // Color mapping
        this.colors = ['#6496ff', '#ff6464', '#64ff64', '#ffc832', '#ff64c8', '#64ffff', '#ffc864', '#64c8ff', '#c864ff', '#ffff64'];
        this.color = this.colors[id % this.colors.length];
        
        // AI
        this.aiTarget = null;
        this.aiDecisionTimer = 0;
    }

    update(deltaTime) {
        if (this.isEliminated) return;
        
        // Handle movement input
        this.velocityX = 0;
        this.velocityY = 0;
        
        if (this.moveUp) this.velocityY -= this.speed;
        if (this.moveDown) this.velocityY += this.speed;
        if (this.moveLeft) this.velocityX -= this.speed;
        if (this.moveRight) this.velocityX += this.speed;
        
        // Update position
        this.x += this.velocityX * deltaTime;
        this.y += this.velocityY * deltaTime;
        
        // Clamp position to canvas
        const canvas = document.getElementById('gameCanvas');
        if (canvas) {
            this.x = Math.max(0, Math.min(this.x, canvas.width - this.width));
            this.y = Math.max(0, Math.min(this.y, canvas.height - this.height));
        }
    }

    updateAI(deltaTime, mansion, players) {
        // AI hider logic
        this.aiDecisionTimer -= deltaTime;
        
        if (this.aiDecisionTimer <= 0) {
            // Find a good hiding spot
            const hidingSpots = mansion.getRandomHidingSpot();
            if (hidingSpots) {
                this.aiTarget = hidingSpots;
                this.aiDecisionTimer = Math.random() * 5 + 2;
            }
        }
        
        // Move towards target
        if (this.aiTarget) {
            const dx = this.aiTarget.x - this.x;
            const dy = this.aiTarget.y - this.y;
            const distance = Math.hypot(dx, dy);
            
            if (distance > 5) {
                this.velocityX = (dx / distance) * this.speed;
                this.velocityY = (dy / distance) * this.speed;
            } else {
                this.velocityX = 0;
                this.velocityY = 0;
            }
        }
        
        this.update(deltaTime);
    }

    updateAISeeker(deltaTime, mansion, players) {
        // AI seeker logic - search for hiders
        this.aiDecisionTimer -= deltaTime;
        
        if (this.aiDecisionTimer <= 0) {
            // Find a room to search
            const rooms = mansion.getRooms();
            if (rooms.length > 0) {
                this.aiTarget = rooms[Math.floor(Math.random() * rooms.length)];
                this.aiDecisionTimer = Math.random() * 10 + 5;
            }
        }
        
        // Move towards target
        if (this.aiTarget) {
            const dx = this.aiTarget.x - this.x;
            const dy = this.aiTarget.y - this.y;
            const distance = Math.hypot(dx, dy);
            
            if (distance > 5) {
                this.velocityX = (dx / distance) * this.speed;
                this.velocityY = (dy / distance) * this.speed;
            } else {
                this.velocityX = 0;
                this.velocityY = 0;
            }
        }
        
        this.update(deltaTime);
    }

    render(ctx) {
        if (this.isEliminated) return;
        
        // Draw player circle
        ctx.fillStyle = this.color;
        ctx.globalAlpha = this.isHiding ? 0.3 : 1;
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw border
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.globalAlpha = 1;
        
        // Draw player emoji
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#fff';
        const emoji = this.role === 'seeker' ? '🔍' : '😊';
        ctx.fillText(emoji, this.x + this.width / 2, this.y + this.height / 2);
        
        // Draw name label
        ctx.font = 'bold 12px Arial';
        ctx.fillStyle = '#ffd700';
        ctx.textAlign = 'center';
        ctx.fillText(this.name, this.x + this.width / 2, this.y - 15);
        
        // Draw lives indicator
        ctx.font = 'bold 10px Arial';
        ctx.fillStyle = '#ff6b6b';
        ctx.fillText(`❤️ ${this.lives}`, this.x + this.width / 2, this.y + this.height + 15);
    }

    canInteract(item) {
        const distance = Math.hypot(this.x - item.x, this.y - item.y);
        return distance < this.interactionRadius;
    }

    hideInFurniture(furniture) {
        this.currentHidingSpot = furniture;
        this.isHiding = true;
        this.hidingProgress = 1;
    }

    interact() {
        // Interaction logic
        if (this.role === 'hider' && !this.isHiding) {
            this.isHiding = true;
        }
    }

    addToInventory(item) {
        if (this.inventory.length < this.maxInventorySize) {
            this.inventory.push(item);
            return true;
        }
        return false;
    }

    removeFromInventory(item) {
        const index = this.inventory.indexOf(item);
        if (index > -1) {
            this.inventory.splice(index, 1);
            return true;
        }
        return false;
    }
}

class PlayerManager {
    constructor() {
        this.players = [];
    }

    addPlayer(player) {
        this.players.push(player);
    }

    removePlayer(playerId) {
        this.players = this.players.filter(p => p.id !== playerId);
    }

    getPlayer(playerId) {
        return this.players.find(p => p.id === playerId);
    }

    getAllPlayers() {
        return this.players;
    }

    updateAllPlayers(deltaTime) {
        for (const player of this.players) {
            player.update(deltaTime);
        }
    }
}
