// ============================================
// MANSION.JS - Mansion Layout and Rooms
// ============================================

class Room {
    constructor(x, y, width, height, name, type = 'normal') {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.name = name;
        this.type = type; // normal, locked, secret, dark
        this.furniture = [];
        this.items = [];
        this.exits = [];
        this.isUnlocked = type !== 'locked';
        this.lighting = 1; // 0-1
    }

    addFurniture(furniture) {
        this.furniture.push(furniture);
    }

    addItem(item) {
        this.items.push(item);
    }

    addExit(direction, targetRoom) {
        this.exits.push({ direction, targetRoom });
    }

    render(ctx) {
        // Draw room background
        ctx.fillStyle = `rgba(50, 40, 60, ${this.lighting})`;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Draw room border
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
        
        // Draw room name
        ctx.font = 'bold 14px Arial';
        ctx.fillStyle = '#ffd700';
        ctx.textAlign = 'left';
        ctx.fillText(this.name, this.x + 10, this.y + 20);
    }
}

class Furniture {
    constructor(x, y, width, height, type, canHide = true) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.type = type; // bed, closet, bookshelf, sofa, cabinet, etc.
        this.canHide = canHide;
        this.isLocked = false;
        this.requiredKey = null;
        this.hiddenPlayers = [];
    }

    render(ctx) {
        const colors = {
            bed: 'rgba(150, 100, 80, 0.8)',
            closet: 'rgba(100, 80, 60, 0.8)',
            bookshelf: 'rgba(90, 60, 30, 0.8)',
            sofa: 'rgba(120, 80, 60, 0.8)',
            cabinet: 'rgba(100, 60, 40, 0.8)',
            wardrobe: 'rgba(80, 50, 30, 0.8)',
            table: 'rgba(120, 90, 60, 0.7)',
            chair: 'rgba(100, 70, 50, 0.8)',
            curtains: 'rgba(80, 40, 20, 0.9)',
            storage: 'rgba(100, 80, 60, 0.7)'
        };
        
        ctx.fillStyle = colors[this.type] || 'rgba(100, 100, 100, 0.7)';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Draw border
        ctx.strokeStyle = this.isLocked ? '#ff6b6b' : '#ffd700';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
        
        // Draw lock indicator
        if (this.isLocked) {
            ctx.font = '20px Arial';
            ctx.fillStyle = '#ff6b6b';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('🔒', this.x + this.width / 2, this.y + this.height / 2);
        }
    }
}

class Mansion {
    constructor() {
        this.rooms = [];
        this.floor = 0; // 0: Ground, 1: First, 2: Second, 3: Attic
        this.items = [];
        this.keys = [];
        this.puzzles = [];
        this.secretAreas = [];
        this.generateMansion();
    }

    generateMansion() {
        // Ground Floor
        const hallway = new Room(50, 50, 300, 200, 'Main Hallway', 'normal');
        const library = new Room(400, 50, 300, 200, 'Library', 'normal');
        const diningRoom = new Room(750, 50, 300, 200, 'Dining Room', 'normal');
        const kitchen = new Room(50, 300, 300, 200, 'Kitchen', 'normal');
        const basement = new Room(400, 300, 300, 200, 'Basement', 'normal');
        const study = new Room(750, 300, 300, 200, 'Study', 'normal');
        
        // Add rooms to mansion
        this.rooms.push(hallway, library, diningRoom, kitchen, basement, study);
        
        // Add furniture
        hallway.addFurniture(new Furniture(70, 80, 120, 80, 'sofa', true));
        hallway.addFurniture(new Furniture(250, 100, 80, 120, 'closet', true));
        
        library.addFurniture(new Furniture(420, 80, 100, 150, 'bookshelf', true));
        library.addFurniture(new Furniture(580, 100, 80, 120, 'bookshelf', true));
        
        diningRoom.addFurniture(new Furniture(770, 80, 140, 80, 'table', false));
        diningRoom.addFurniture(new Furniture(920, 100, 70, 110, 'cabinet', true));
        
        kitchen.addFurniture(new Furniture(70, 320, 100, 120, 'cabinet', true));
        kitchen.addFurniture(new Furniture(220, 340, 80, 100, 'table', false));
        
        basement.addFurniture(new Furniture(420, 320, 80, 120, 'storage', true));
        basement.addFurniture(new Furniture(550, 350, 120, 90, 'storage', true));
        
        study.addFurniture(new Furniture(770, 330, 100, 110, 'wardrobe', true));
        study.addFurniture(new Furniture(920, 350, 90, 100, 'desk', false));
        
        // Add keys
        this.keys.push({ id: 'key_red', color: 'red', location: library, unlocksRoom: basement });
        this.keys.push({ id: 'key_blue', color: 'blue', location: study, unlocksRoom: 'secret_passage' });
        
        // Add items
        this.items.push({ id: 'item_1', x: 300, y: 150, type: 'puzzle' });
        this.items.push({ id: 'item_2', x: 500, y: 250, type: 'key' });
    }

    getRooms() {
        return this.rooms;
    }

    getCurrentRoom(x, y) {
        for (const room of this.rooms) {
            if (x >= room.x && x <= room.x + room.width &&
                y >= room.y && y <= room.y + room.height) {
                return room;
            }
        }
        return null;
    }

    getCurrentRoomFurniture(x, y) {
        const room = this.getCurrentRoom(x, y);
        return room ? room.furniture : [];
    }

    getRandomHidingSpot() {
        const allFurniture = [];
        for (const room of this.rooms) {
            for (const furniture of room.furniture) {
                if (furniture.canHide && !furniture.isLocked) {
                    allFurniture.push(furniture);
                }
            }
        }
        return allFurniture[Math.floor(Math.random() * allFurniture.length)] || null;
    }

    resetRooms() {
        // Reset all rooms for new round
        for (const room of this.rooms) {
            room.lighting = 1;
            for (const furniture of room.furniture) {
                furniture.hiddenPlayers = [];
            }
        }
    }

    update(deltaTime) {
        // Update mansion state
    }

    render(ctx, players) {
        // Draw background
        ctx.fillStyle = '#1a1f3a';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        
        // Draw all rooms
        for (const room of this.rooms) {
            room.render(ctx);
            
            // Draw furniture
            for (const furniture of room.furniture) {
                furniture.render(ctx);
            }
        }
        
        // Draw items
        for (const item of this.items) {
            ctx.font = '20px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            if (item.type === 'key') {
                ctx.fillText('🔑', item.x, item.y);
            } else if (item.type === 'puzzle') {
                ctx.fillText('🧩', item.x, item.y);
            }
        }
    }
}
