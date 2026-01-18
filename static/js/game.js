// Game configuration
const LETTER_POINTS = {
    A: 1, E: 1, I: 1, O: 1, U: 1,
    L: 2, N: 2, S: 2, T: 2, R: 2,
    D: 3, G: 3, B: 3, C: 3, M: 3,
    P: 5, F: 5, H: 5, V: 5, W: 5,
    K: 7, J: 8, X: 8, Y: 5,
    Q: 10, Z: 10
};

const SPECIAL_TILES = {
    '0,0': 'TW', '0,7': 'TW', '0,14': 'TW',
    '7,0': 'TW', '7,14': 'TW',
    '14,0': 'TW', '14,7': 'TW', '14,14': 'TW',
    '1,1': 'DW', '2,2': 'DW', '3,3': 'DW', '4,4': 'DW',
    '10,10': 'DW', '11,11': 'DW', '12,12': 'DW', '13,13': 'DW',
    '1,13': 'DW', '2,12': 'DW', '3,11': 'DW', '4,10': 'DW',
    '10,4': 'DW', '11,3': 'DW', '12,2': 'DW', '13,1': 'DW',
    '1,5': 'TL', '1,9': 'TL', '5,1': 'TL', '5,5': 'TL', '5,9': 'TL', '5,13': 'TL',
    '9,1': 'TL', '9,5': 'TL', '9,9': 'TL', '9,13': 'TL', '13,5': 'TL', '13,9': 'TL',
    '0,3': 'DL', '0,11': 'DL', '2,6': 'DL', '2,8': 'DL', '3,0': 'DL', '3,7': 'DL', '3,14': 'DL',
    '6,2': 'DL', '6,6': 'DL', '6,8': 'DL', '6,12': 'DL',
    '7,3': 'DL', '7,11': 'DL',
    '8,2': 'DL', '8,6': 'DL', '8,8': 'DL', '8,12': 'DL',
    '11,0': 'DL', '11,7': 'DL', '11,14': 'DL', '12,6': 'DL', '12,8': 'DL',
    '14,3': 'DL', '14,11': 'DL'
};

const PLAYER_COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6'];

// Sound system using Web Audio API
const AudioContext = window.AudioContext || window.webkitAudioContext;
const audioContext = new AudioContext();

// Background music system
let backgroundMusicOscillators = [];
let musicGainNode = null;
let isMusicPlaying = false;

function startBackgroundMusic() {
    if (isMusicPlaying) return;
    isMusicPlaying = true;
    
    musicGainNode = audioContext.createGain();
    musicGainNode.gain.value = 0.1; // Quiet background music
    musicGainNode.connect(audioContext.destination);
    
    // Create a calm, ambient chord progression
    const chordProgression = [
        [261.63, 329.63, 392.00], // C major
        [293.66, 369.99, 440.00], // D minor
        [246.94, 311.13, 369.99], // G major
        [220.00, 277.18, 329.63]  // A minor
    ];
    
    let chordIndex = 0;
    
    function playChord() {
        // Stop previous oscillators
        backgroundMusicOscillators.forEach(osc => {
            try { osc.stop(); } catch(e) {}
        });
        backgroundMusicOscillators = [];
        
        const chord = chordProgression[chordIndex];
        
        chord.forEach(freq => {
            const osc = audioContext.createOscillator();
            osc.type = 'sine';
            osc.frequency.value = freq;
            
            const gain = audioContext.createGain();
            gain.gain.value = 0;
            
            osc.connect(gain);
            gain.connect(musicGainNode);
            
            // Fade in
            gain.gain.linearRampToValueAtTime(0.03, audioContext.currentTime + 0.5);
            // Fade out
            gain.gain.linearRampToValueAtTime(0, audioContext.currentTime + 3.5);
            
            osc.start();
            osc.stop(audioContext.currentTime + 4);
            
            backgroundMusicOscillators.push(osc);
        });
        
        chordIndex = (chordIndex + 1) % chordProgression.length;
        
        if (isMusicPlaying) {
            setTimeout(playChord, 4000);
        }
    }
    
    playChord();
}

function stopBackgroundMusic() {
    isMusicPlaying = false;
    backgroundMusicOscillators.forEach(osc => {
        try { osc.stop(); } catch(e) {}
    });
    backgroundMusicOscillators = [];
}

const sounds = {
    click: () => playTone(400, 0.1, 'sine'),
    select: () => playTone(600, 0.1, 'sine'),
    place: () => playTone(300, 0.15, 'triangle'),
    success: () => playSuccessSound(),
    error: () => playErrorSound(),
    score: () => playScoreSound()
};

function playTone(frequency, duration, type = 'sine') {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + duration);
}

function playSuccessSound() {
    const notes = [523.25, 659.25, 783.99]; // C, E, G chord
    notes.forEach((freq, i) => {
        setTimeout(() => playTone(freq, 0.2, 'sine'), i * 100);
    });
}

function playErrorSound() {
    playTone(200, 0.1, 'sawtooth');
    setTimeout(() => playTone(150, 0.2, 'sawtooth'), 100);
}

function playScoreSound() {
    const notes = [523.25, 587.33, 659.25, 783.99]; // C, D, E, G
    notes.forEach((freq, i) => {
        setTimeout(() => playTone(freq, 0.15, 'triangle'), i * 80);
    });
}

function playVictorySound() {
    const melody = [
        {freq: 523.25, duration: 0.2}, // C
        {freq: 659.25, duration: 0.2}, // E
        {freq: 783.99, duration: 0.2}, // G
        {freq: 1046.50, duration: 0.4}, // C high
        {freq: 783.99, duration: 0.2}, // G
        {freq: 1046.50, duration: 0.6}  // C high long
    ];
    
    let time = 0;
    melody.forEach(note => {
        setTimeout(() => playTone(note.freq, note.duration, 'sine'), time * 1000);
        time += note.duration;
    });
}

// Game state
let players = [];
let currentPlayerIndex = 0;
let board = Array(15).fill(null).map(() => Array(15).fill(null));
let playerHands = [];
let selectedLetter = null;
let completedWordCells = new Set();
let scoredWords = new Set(); // Track words that have already been scored

// Initialize game
function initGame() {
    // Create players
    for (let i = 0; i < NUM_PLAYERS; i++) {
        players.push({
            name: `Player ${i + 1}`,
            score: 0,
            color: PLAYER_COLORS[i]
        });
    }
    
    // Initialize hands
    playerHands = players.map(() => drawTiles(7));
    
    // Start background music
    startBackgroundMusic();
    
    // Render everything
    renderScoreboard();
    renderBoard();
    renderPlayerHand();
    updateMessage(`${players[currentPlayerIndex].name}, select a letter and place it on the board!`);
    
    // Add theme toggle button
    addThemeToggle();
}

// Add theme toggle
function addThemeToggle() {
    const controls = document.querySelector('.controls');
    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'btn-secondary theme-toggle';
    toggleBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="sun-icon">
            <circle cx="12" cy="12" r="5"></circle>
            <line x1="12" y1="1" x2="12" y2="3"></line>
            <line x1="12" y1="21" x2="12" y2="23"></line>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
            <line x1="1" y1="12" x2="3" y2="12"></line>
            <line x1="21" y1="12" x2="23" y2="12"></line>
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
        </svg>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="moon-icon" style="display:none;">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
        </svg>
        <span class="theme-text">Dark Mode</span>
    `;
    
    toggleBtn.onclick = toggleTheme;
    controls.insertBefore(toggleBtn, controls.firstChild);
}

// Toggle theme
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    
    const sunIcon = document.querySelector('.sun-icon');
    const moonIcon = document.querySelector('.moon-icon');
    const themeText = document.querySelector('.theme-text');
    
    if (isDark) {
        sunIcon.style.display = 'none';
        moonIcon.style.display = 'block';
        themeText.textContent = 'Light Mode';
    } else {
        sunIcon.style.display = 'block';
        moonIcon.style.display = 'none';
        themeText.textContent = 'Dark Mode';
    }
    
    sounds.click();
}

// Draw random tiles
function drawTiles(count) {
    const letters = Object.keys(LETTER_POINTS);
    const tiles = [];
    for (let i = 0; i < count; i++) {
        const letter = letters[Math.floor(Math.random() * letters.length)];
        tiles.push({ letter, id: Math.random() });
    }
    return tiles;
}

// Render scoreboard
function renderScoreboard() {
    const scoreboard = document.getElementById('scoreboard');
    scoreboard.innerHTML = players.map((player, idx) => `
        <div class="player-score ${idx === currentPlayerIndex ? 'active' : ''}" style="border-top: 5px solid ${player.color}">
            <div class="player-name">${player.name}</div>
            <div class="player-points" style="color: ${player.color}">${player.score}</div>
        </div>
    `).join('');
}

// Render board
function renderBoard() {
    const boardEl = document.getElementById('board');
    boardEl.innerHTML = '';
    
    for (let row = 0; row < 15; row++) {
        for (let col = 0; col < 15; col++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            const key = `${row},${col}`;
            
            if (board[row][col]) {
                cell.textContent = board[row][col].letter;
                cell.classList.add('occupied');
                if (completedWordCells.has(key)) {
                    cell.classList.add('completed-word');
                }
            } else {
                const special = SPECIAL_TILES[key];
                if (special) {
                    cell.classList.add(special.toLowerCase());
                    cell.innerHTML = `<small>${special}</small>`;
                }
                cell.onclick = () => handleCellClick(row, col);
            }
            
            boardEl.appendChild(cell);
        }
    }
}

// Render player hand
function renderPlayerHand() {
    const handEl = document.getElementById('playerHand');
    const titleEl = document.getElementById('handTitle');
    titleEl.textContent = `${players[currentPlayerIndex].name}'s Letters`;
    
    handEl.innerHTML = playerHands[currentPlayerIndex].map(tile => `
        <div class="letter-tile ${selectedLetter?.id === tile.id ? 'selected' : ''}" onclick="selectLetter(${tile.id})">
            <div class="letter-value">${tile.letter}</div>
            <div class="letter-points">${LETTER_POINTS[tile.letter]}</div>
        </div>
    `).join('');
}

// Select letter
function selectLetter(tileId) {
    const tile = playerHands[currentPlayerIndex].find(t => t.id === tileId);
    selectedLetter = tile;
    sounds.select();
    renderPlayerHand();
}

// Handle cell click
async function handleCellClick(row, col) {
    if (!selectedLetter) {
        sounds.error();
        updateMessage('Select a letter from your hand first!');
        return;
    }
    
    // Play place sound
    sounds.place();
    
    // Place letter
    board[row][col] = {
        letter: selectedLetter.letter,
        player: currentPlayerIndex
    };
    
    renderBoard();
    updateMessage('Checking for words...');
    
    // Check for words
    const result = await checkBoardForWords(row, col);
    
    if (result.totalScore > 0) {
        players[currentPlayerIndex].score += result.totalScore;
        sounds.score();
        updateMessage(`🎉 ${players[currentPlayerIndex].name} formed ${result.wordInfo}!`, result.definition);
    } else {
        sounds.click();
        updateMessage(`${players[currentPlayerIndex].name} placed "${selectedLetter.letter}"`);
    }
    
    // Update hand
    playerHands[currentPlayerIndex] = playerHands[currentPlayerIndex].filter(t => t.id !== selectedLetter.id);
    playerHands[currentPlayerIndex].push(...drawTiles(1));
    
    selectedLetter = null;
    
    // Check if board is full
    if (isBoardFull()) {
        setTimeout(() => announceWinner(), 1000);
        return;
    }
    
    // Next player
    currentPlayerIndex = (currentPlayerIndex + 1) % NUM_PLAYERS;
    
    // Re-render
    renderScoreboard();
    renderBoard();
    renderPlayerHand();
}

// Find all words on board
function findAllWords() {
    const foundWords = [];
    
    // Horizontal
    for (let row = 0; row < 15; row++) {
        let word = '';
        let positions = [];
        
        for (let col = 0; col < 15; col++) {
            if (board[row][col]) {
                word += board[row][col].letter;
                positions.push({ row, col });
            } else {
                if (word.length >= 3) {
                    foundWords.push({ word: word.toUpperCase(), positions: [...positions] });
                }
                word = '';
                positions = [];
            }
        }
        
        if (word.length >= 3) {
            foundWords.push({ word: word.toUpperCase(), positions: [...positions] });
        }
    }
    
    // Vertical
    for (let col = 0; col < 15; col++) {
        let word = '';
        let positions = [];
        
        for (let row = 0; row < 15; row++) {
            if (board[row][col]) {
                word += board[row][col].letter;
                positions.push({ row, col });
            } else {
                if (word.length >= 3) {
                    foundWords.push({ word: word.toUpperCase(), positions: [...positions] });
                }
                word = '';
                positions = [];
            }
        }
        
        if (word.length >= 3) {
            foundWords.push({ word: word.toUpperCase(), positions: [...positions] });
        }
    }
    
    return foundWords;
}

// Validate word via Django backend
async function validateWord(word) {
    try {
        const response = await fetch('/validate-word/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': CSRF_TOKEN
            },
            body: JSON.stringify({ word })
        });
        
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Validation error:', error);
        return { valid: false, meaning: '' };
    }
}

// Calculate word score
function calculateWordScore(positions, newRow, newCol) {
    let wordScore = 0;
    let wordMultiplier = 1;
    
    positions.forEach(pos => {
        const key = `${pos.row},${pos.col}`;
        const special = SPECIAL_TILES[key];
        const cell = board[pos.row][pos.col];
        let letterScore = LETTER_POINTS[cell.letter];
        
        if (pos.row === newRow && pos.col === newCol) {
            if (special === 'DL') letterScore *= 2;
            if (special === 'TL') letterScore *= 3;
            if (special === 'DW') wordMultiplier *= 2;
            if (special === 'TW') wordMultiplier *= 3;
        }
        
        wordScore += letterScore;
    });
    
    return wordScore * wordMultiplier;
}

// Check board for words
async function checkBoardForWords(newRow, newCol) {
    const allWords = findAllWords();
    
    let totalScore = 0;
    let validWordsFound = [];
    
    for (const wordObj of allWords) {
        // Create a unique key for this word based on its positions
        const wordKey = wordObj.positions.map(p => `${p.row},${p.col}`).sort().join('|');
        
        // Skip if this exact word (same positions) has already been scored
        if (scoredWords.has(wordKey)) {
            continue;
        }
        
        // Check if the newly placed tile is part of this word
        const isNewTileInWord = wordObj.positions.some(pos => pos.row === newRow && pos.col === newCol);
        
        // Only score words that include the newly placed tile
        if (!isNewTileInWord) {
            continue;
        }
        
        const result = await validateWord(wordObj.word);
        
        if (result.valid) {
            const score = calculateWordScore(wordObj.positions, newRow, newCol);
            totalScore += score;
            validWordsFound.push({ word: wordObj.word, meaning: result.meaning, score });
            
            // Mark this word as scored
            scoredWords.add(wordKey);
            
            wordObj.positions.forEach(pos => {
                completedWordCells.add(`${pos.row},${pos.col}`);
            });
        }
    }
    
    if (validWordsFound.length > 0) {
        const wordInfo = validWordsFound.map(w => `"${w.word}" (${w.score} pts)`).join(', ');
        const definition = validWordsFound.map(w => `"${w.word}" - ${w.meaning}`).join(' | ');
        return { totalScore, wordInfo, definition };
    }
    
    return { totalScore: 0, wordInfo: '', definition: '' };
}

// Update message
function updateMessage(msg, def = '') {
    document.getElementById('message').textContent = msg;
    document.getElementById('definition').textContent = def;
}

// Check if board is full
function isBoardFull() {
    for (let row = 0; row < 15; row++) {
        for (let col = 0; col < 15; col++) {
            if (!board[row][col]) {
                return false;
            }
        }
    }
    return true;
}

// Announce winner with animation
function announceWinner() {
    playVictorySound();
    
    // Find winner
    let maxScore = -1;
    let winner = null;
    
    players.forEach(player => {
        if (player.score > maxScore) {
            maxScore = player.score;
            winner = player;
        }
    });
    
    // Sort players by score
    const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
    
    // Create winner modal
    const overlay = document.createElement('div');
    overlay.className = 'winner-overlay';
    overlay.innerHTML = `
        <div class="winner-modal">
            <div class="confetti"></div>
            <div class="confetti"></div>
            <div class="confetti"></div>
            <div class="confetti"></div>
            <div class="confetti"></div>
            <div class="confetti"></div>
            <div class="confetti"></div>
            <div class="confetti"></div>
            <div class="confetti"></div>
            <div class="confetti"></div>
            
            <div class="winner-crown">👑</div>
            <h1 class="winner-title">GAME OVER!</h1>
            <div class="winner-name">${winner.name} WINS!</div>
            <div class="winner-score">Score: ${winner.score} points</div>
            
            <div class="final-scores">
                <h3>Final Scores</h3>
                ${sortedPlayers.map((player, index) => `
                    <div class="final-score-item ${player === winner ? 'winner-item' : ''}">
                        <span>${index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : '👤'} ${player.name}</span>
                        <span>${player.score} pts</span>
                    </div>
                `).join('')}
            </div>
            
            <div class="winner-buttons">
                <button class="winner-btn primary" onclick="window.location.reload()">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.2"></path>
                    </svg>
                    Play Again
                </button>
                <button class="winner-btn secondary" onclick="window.location.href='/'">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                        <polyline points="9 22 9 12 15 12 15 22"></polyline>
                    </svg>
                    Home
                </button>
            </div>
        </div>
    `;
    
    document.body.appendChild(overlay);
}

// Start game
initGame();