// ============================================
// PUZZLE.JS - Puzzle System
// ============================================

class Puzzle {
    constructor(id, title, description, type = 'riddle') {
        this.id = id;
        this.title = title;
        this.description = description;
        this.type = type; // riddle, number, pattern
        this.answer = '';
        this.attempts = 0;
        this.maxAttempts = 3;
        this.isSolved = false;
        this.reward = null; // key, item, unlocked area
    }

    checkAnswer(input) {
        this.attempts++;
        if (input.toLowerCase() === this.answer.toLowerCase()) {
            this.isSolved = true;
            return true;
        }
        return false;
    }

    canAttempt() {
        return this.attempts < this.maxAttempts && !this.isSolved;
    }
}

class PuzzleManager {
    constructor() {
        this.puzzles = [];
        this.activePuzzle = null;
        this.generatePuzzles();
    }

    generatePuzzles() {
        const puzzles = [
            {
                id: 'puzzle_1',
                title: 'The Riddler\'s Riddle',
                description: 'I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?',
                type: 'riddle',
                answer: 'echo',
                reward: { type: 'key', name: 'Gold Key' }
            },
            {
                id: 'puzzle_2',
                title: 'Number Sequence',
                description: 'Complete the sequence: 2, 4, 6, ?, 10. What is the missing number?',
                type: 'number',
                answer: '8',
                reward: { type: 'item', name: 'Ancient Coin' }
            },
            {
                id: 'puzzle_3',
                title: 'Pattern Recognition',
                description: 'What comes next in this pattern: Red, Orange, Yellow, Green, ?',
                type: 'pattern',
                answer: 'blue',
                reward: { type: 'key', name: 'Silver Key' }
            },
            {
                id: 'puzzle_4',
                title: 'The Mansion Secret',
                description: 'How many rooms are in the main floor of the mansion?',
                type: 'number',
                answer: '6',
                reward: { type: 'item', name: 'Secret Map' }
            },
            {
                id: 'puzzle_5',
                title: 'Time Riddle',
                description: 'I have a face and two hands but no arms or legs. What am I?',
                type: 'riddle',
                answer: 'clock',
                reward: { type: 'key', name: 'Brass Key' }
            }
        ];
        
        for (const puzzleData of puzzles) {
            const puzzle = new Puzzle(puzzleData.id, puzzleData.title, puzzleData.description, puzzleData.type);
            puzzle.answer = puzzleData.answer;
            puzzle.reward = puzzleData.reward;
            this.puzzles.push(puzzle);
        }
    }

    getPuzzle(puzzleId) {
        return this.puzzles.find(p => p.id === puzzleId);
    }

    startPuzzle(puzzleId) {
        const puzzle = this.getPuzzle(puzzleId);
        if (puzzle && !puzzle.isSolved) {
            this.activePuzzle = puzzle;
            return true;
        }
        return false;
    }

    submitAnswer(answer) {
        if (!this.activePuzzle) return false;
        
        const isCorrect = this.activePuzzle.checkAnswer(answer);
        if (isCorrect) {
            this.activePuzzle = null;
            return { success: true, reward: this.activePuzzle?.reward };
        }
        
        return {
            success: false,
            attemptsLeft: this.activePuzzle.maxAttempts - this.activePuzzle.attempts
        };
    }

    getSolvedPuzzles() {
        return this.puzzles.filter(p => p.isSolved);
    }

    getActivePuzzle() {
        return this.activePuzzle;
    }
}
