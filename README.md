# Hide & Seek: Old House

A thrilling multiplayer hide-and-seek game set in a mysterious old mansion filled with secret passages, hidden rooms, and puzzles to solve.

## Game Overview

**Hide & Seek: Old House** is an immersive adventure game where players take turns being the seeker while others hide throughout a sprawling mansion. Players must navigate through multiple floors, discover hidden locations, and solve puzzles to find the best hiding spots.

## Features

### Game Modes
- **Single-Player Mode**: Play against AI-controlled hiders with adjustable difficulty
- **Multiplayer Mode**: Up to 10 players (1 seeker + up to 9 hiders)

### Game Mechanics
- **Lives System**: Each player starts with 3 lives per game
- **Round Structure**: 3 rounds total
  - Hiders get 60 seconds to hide
  - Seeker gets 2 minutes (120 seconds) to find hiders
  - When seeker fails to find anyone, seeker loses 1 life
  - Each hider found loses 1 life
- **Life Carryover**: Lives persist across all rounds
- **Role Assignment**: After Round 3, the player with the most lives lost becomes the new seeker

### Mansion Features
- **Multiple Floors**: Ground floor, second floor, attic
- **Locations**:
  - Bedrooms (4)
  - Library with bookshelves
  - Dining room with cabinets
  - Basement with storage
  - Secret tunnels connecting various rooms
  - Hidden rooms locked with keys
  - Kitchen pantry
  - Study/Office
  - Parlor
  - Master bedroom with hidden closet

### Interactive Elements
- **Furniture & Hiding Spots**:
  - Beds (under and behind)
  - Closets (locked and unlocked)
  - Bookshelves (removable sections)
  - Sofas (behind and under)
  - Cabinets (drawers and shelves)
  - Wardrobes
  - Storage boxes
  - Behind curtains
  - Under desks
  - In chimneys

### Puzzle & Mystery System
- **Collectible Keys**: Find keys to unlock hidden areas
- **Puzzles**: Solve riddles and challenges to unlock:
  - Secret passages
  - Hidden rooms
  - Special hiding spots
  - Bonus areas
- **Mysteries**: Uncover the history of the mansion
- **Unlockable Content**: As players progress, new areas and hiding spots become available

### UI & Tracking
- **Timer Display**: Shows remaining hide time and search time
- **Lives Counter**: Tracks lives for all players
- **Score Board**: Displays rankings and statistics
- **Map/Minimap**: Shows discovered areas and current location
- **Inventory System**: Collect and manage keys
- **Atmosphere Indicators**: Environmental cues for tension and mystery

## Installation

```bash
git clone https://github.com/satakshilohra1506-glitch/hide-and-seek-old-house.git
cd hide-and-seek-old-house
npm install
npm start
```

## How to Play

### Pre-Game Setup
1. Choose game mode (Single-Player or Multiplayer)
2. Set player count (2-10 players for multiplayer)
3. Assign roles or let the game assign them randomly

### Hiding Phase
1. Hiders have 60 seconds to find a hiding spot
2. Use WASD or arrow keys to move through the mansion
3. Interact with furniture and objects to hide
4. Solve puzzles to unlock hidden areas
5. Collect keys to access locked rooms

### Seeking Phase
1. Seeker has 120 seconds to find all hiders
2. Use WASD or arrow keys to move and search
3. Look for players in hiding spots
4. Click/interact to "find" a hiding player
5. Keep track of lives and score

### Winning
- Hiders win if they survive the 2-minute search
- Seeker wins if all hiders are found before time expires
- After 3 rounds, the player with the most lives lost becomes the new seeker
- Overall winner is determined by final life count

## Game Architecture

- `index.html` - Main game interface
- `css/` - Styling and animations
- `js/` - Game logic and mechanics
  - `game.js` - Core game engine
  - `player.js` - Player class and management
  - `mansion.js` - Mansion layout and rooms
  - `puzzle.js` - Puzzle system
  - `ui.js` - User interface management
- `assets/` - Images, sounds, and effects

## Controls

- **WASD** or **Arrow Keys** - Move player
- **E** - Interact with objects/hide
- **M** - Show map
- **I** - Open inventory
- **ESC** - Open menu
- **SPACE** - Jump (where applicable)

## Atmosphere

The game features:
- Mysterious ambient background music
- Environmental sound effects (creaking floors, wind, etc.)
- Dynamic lighting that changes based on time of day
- Detailed mansion textures and decorations
- Suspenseful timer and alert sounds
- Hidden room discovery sound effects

## Technologies Used

- **JavaScript** - Core game logic
- **HTML5 Canvas / WebGL** - Graphics rendering
- **Web Audio API** - Sound management
- **Node.js** - Backend (for multiplayer)
- **WebSocket** - Real-time multiplayer communication

## Future Updates

- [ ] Custom mansion builder
- [ ] Seasonal themes and decorations
- [ ] Leaderboard system
- [ ] Achievements and badges
- [ ] Cosmetic customization for players
- [ ] Mobile app version
- [ ] VR support
- [ ] Additional mansion locations
- [ ] Story-driven campaign mode

## License

MIT License - See LICENSE file for details

## Contributing

Contributions are welcome! Please fork the repository and submit a pull request.

---

**Enjoy the thrill of the hunt in Hide & Seek: Old House!** 🏚️👻
