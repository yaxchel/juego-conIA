const gameSelection = document.querySelector('.game-selection');
const wordSearchOption = document.getElementById('word-search-option');
const snakeOption = document.getElementById('snake-option');
const wordSearchGame = document.getElementById('word-search-game');
const snakeGame = document.getElementById('snake-game');
const backFromWordSearch = document.getElementById('back-from-word-search');
const backFromSnake = document.getElementById('back-from-snake');
const pvpMode = document.getElementById('pvp-mode');
const pvcMode = document.getElementById('pvc-mode');
const wordSearchGrid = document.getElementById('word-search-grid');
const wordsList = document.getElementById('words-list');
const wordSearchTimer = document.getElementById('word-search-timer');
const player1 = document.getElementById('player1');
const player2 = document.getElementById('player2');
const wordSearchResult = document.getElementById('word-search-result');

const snakeGrid = document.getElementById('snake-grid');
const snakeScore = document.getElementById('snake-score');
const startSnake = document.getElementById('start-snake');
const pauseSnake = document.getElementById('pause-snake');
const resetSnake = document.getElementById('reset-snake');

const GRID_SIZE = 20;
const GAME_SPEED = 150;
const GRID_SIZE_WS = 5; // Reducido a 5x5 para 10 cartas (5 pares)

let wordSearchMode = 'pvp';
let currentPlayer = 1;
let player1Score = 0;
let player2Score = 0;
let timerValue = 20;
let timerInterval;

let memoryPairs = ['JS', 'HTML', 'CSS', 'WEB', 'CODE'];
let foundWords = [];
let selectedCells = [];
let isLocked = false;
let grid = [];

let snake = [];
let food = {};
let direction = 'right';
let nextDirection = 'right';
let gameInterval;
let isPaused = true;
let score = 0;

document.addEventListener('DOMContentLoaded', function() {
    showMainMenu();
    
    document.getElementById('play-word-search').addEventListener('click', showWordSearchGame);
    document.getElementById('play-snake').addEventListener('click', showSnakeGame);
    
    backFromWordSearch.addEventListener('click', showMainMenu);
    backFromSnake.addEventListener('click', showMainMenu);
    
    pvpMode.addEventListener('click', () => setWordSearchMode('pvp'));
    pvcMode.addEventListener('click', () => setWordSearchMode('pvc'));
    
    startSnake.addEventListener('click', startSnakeGame);
    pauseSnake.addEventListener('click', pauseSnakeGame);
    resetSnake.addEventListener('click', resetSnakeGame);
    
    initSnakeGame();
});

function showMainMenu() {
    gameSelection.style.display = 'flex';
    wordSearchGame.style.display = 'none';
    snakeGame.style.display = 'none';
    resetWordSearchGame();
    pauseSnakeGame(); 
}

function showWordSearchGame() {
    gameSelection.style.display = 'none';
    wordSearchGame.style.display = 'block';
    snakeGame.style.display = 'none';
    initWordSearchGame();
}

function showSnakeGame() {
    gameSelection.style.display = 'none';
    wordSearchGame.style.display = 'none';
    snakeGame.style.display = 'block';
    setTimeout(() => {
        snakeGame.focus();
    }, 100);
}

function setWordSearchMode(mode) {
    wordSearchMode = mode;
    resetWordSearchGame();
    initWordSearchGame();
}

function initWordSearchGame() {
    foundWords = [];
    selectedCells = [];
    isLocked = false;
    player1Score = 0;
    player2Score = 0;
    currentPlayer = 1;
    wordSearchResult.style.display = 'none';

    createMemoryGrid(); 
    updatePlayerInfo();
    resetTimer();
    startTimer();
}

function createMemoryGrid() {
    wordSearchGrid.innerHTML = '';
    
    // Crear pares de cartas
    const values = [...memoryPairs, ...memoryPairs];
    
    // Mezclar las cartas
    values.sort(() => Math.random() - 0.5); 
    
    grid = [];
    let cardIndex = 0;
    
    for (let i = 0; i < GRID_SIZE_WS; i++) {
        grid[i] = [];
        for (let j = 0; j < GRID_SIZE_WS; j++) {
            if (cardIndex < values.length) {
                const value = values[cardIndex];
                
                const cell = document.createElement('div');
                cell.className = 'word-search-cell memory-card';
                cell.id = `ws-cell-${i}-${j}`;
                cell.dataset.row = i;
                cell.dataset.col = j;
                cell.dataset.value = value;
                
                cell.addEventListener('click', handleMemoryClick);
                
                wordSearchGrid.appendChild(cell);
                grid[i][j] = value;
                cardIndex++;
            }
        }
    }
}

function handleMemoryClick(e) {
    if (isLocked || foundWords.length === memoryPairs.length) return; 
    
    const cell = e.currentTarget;
    if (cell.classList.contains('found') || cell.classList.contains('selected')) return;

    cell.classList.add('selected');
    selectedCells.push(cell);

    if (selectedCells.length === 2) {
        isLocked = true;
        setTimeout(checkMemoryMatch, 500);
    }
}

function checkMemoryMatch() {
    const [cell1, cell2] = selectedCells;
    
    if (cell1.dataset.value === cell2.dataset.value) {
        // Encontró un par
        cell1.classList.remove('selected');
        cell2.classList.remove('selected');
        cell1.classList.add('found');
        cell2.classList.add('found');
        
        const matchedPair = cell1.dataset.value;
        foundWords.push(matchedPair);
        
        // Actualizar puntuación
        if (currentPlayer === 1) {
            player1Score++;
        } else {
            player2Score++;
        }
        
        updatePlayerInfo();
        
        if (foundWords.length === memoryPairs.length) {
            endWordSearchGame();
        } else {
            isLocked = false;
        }
        
    } else {
        // No coinciden
        cell1.classList.remove('selected');
        cell2.classList.remove('selected');
        
        // Cambiar turno
        currentPlayer = currentPlayer === 1 ? 2 : 1;
        updatePlayerInfo();
        
        // En modo vs máquina, la máquina juega automáticamente
        if (wordSearchMode === 'pvc' && currentPlayer === 2) {
            setTimeout(computerPlay, 1000);
        } else {
            isLocked = false;
        }
    }
    
    selectedCells = [];
}

function computerPlay() {
    // Encontrar cartas no encontradas
    const availableCards = Array.from(document.querySelectorAll('.word-search-cell.memory-card:not(.found):not(.selected)'));
    
    if (availableCards.length >= 2) {
        // Seleccionar dos cartas al azar
        const card1 = availableCards[Math.floor(Math.random() * availableCards.length)];
        const remainingCards = availableCards.filter(card => card !== card1);
        const card2 = remainingCards[Math.floor(Math.random() * remainingCards.length)];
        
        card1.classList.add('selected');
        card2.classList.add('selected');
        selectedCells = [card1, card2];
        
        setTimeout(() => {
            if (card1.dataset.value === card2.dataset.value) {
                // La máquina encontró un par
                card1.classList.remove('selected');
                card2.classList.remove('selected');
                card1.classList.add('found');
                card2.classList.add('found');
                
                foundWords.push(card1.dataset.value);
                player2Score++;
                
                if (foundWords.length === memoryPairs.length) {
                    endWordSearchGame();
                } else {
                    setTimeout(computerPlay, 1000);
                }
            } else {
                // No coinciden
                card1.classList.remove('selected');
                card2.classList.remove('selected');
                currentPlayer = 1;
                updatePlayerInfo();
                isLocked = false;
            }
            selectedCells = [];
        }, 1000);
    }
}

function updatePlayerInfo() {
    player1.textContent = `Jugador 1: ${player1Score} puntos`;
    player2.textContent = wordSearchMode === 'pvp' ? `Jugador 2: ${player2Score} puntos` : `Máquina: ${player2Score} puntos`;

    player1.classList.remove('active');
    player2.classList.remove('active');

    if (currentPlayer === 1) {
        player1.classList.add('active');
    } else {
        player2.classList.add('active');
    }
}

function startTimer() {
    if (timerInterval) clearInterval(timerInterval); 
    
    wordSearchTimer.textContent = timerValue;
    
    timerInterval = setInterval(() => {
        timerValue--;
        wordSearchTimer.textContent = timerValue;
        
        if (timerValue <= 0) {
            clearInterval(timerInterval);
            timeUp();
        }
    }, 1000);
}

function resetTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    timerValue = 20;
    wordSearchTimer.textContent = timerValue;
}

function timeUp() {
    if (foundWords.length === memoryPairs.length) {
        endWordSearchGame();
        return;
    }
    
    currentPlayer = currentPlayer === 1 ? 2 : 1;
    updatePlayerInfo();
    
    if (wordSearchMode === 'pvc' && currentPlayer === 2) {
        setTimeout(computerPlay, 500);
    } else {
        timerValue = 20;
        startTimer(); 
    }
}

function endWordSearchGame() {
    clearInterval(timerInterval);
    wordSearchResult.style.display = 'block';
    
    let message = '';
    
    if (player1Score > player2Score) {
        message = `¡Fin del juego! Ganador: Jugador 1 con ${player1Score} pares.`;
        wordSearchResult.className = 'result-message win';
    } else if (player2Score > player1Score) {
        message = `¡Fin del juego! Ganador: ${wordSearchMode === 'pvp' ? 'Jugador 2' : 'Máquina'} con ${player2Score} pares.`;
        wordSearchResult.className = 'result-message win';
    } else {
        message = `¡Empate! Ambos encontraron ${player1Score} pares.`;
        wordSearchResult.className = 'result-message tie';
    }
    
    wordSearchResult.textContent = message;
}

function resetWordSearchGame() {
    clearInterval(timerInterval);
    wordSearchGrid.innerHTML = '';
    wordSearchResult.style.display = 'none';
}

// --- JUEGO DE LA SERPIENTE ---

function initSnakeGame() {
    snakeGrid.innerHTML = '';
    
    for (let i = 0; i < GRID_SIZE; i++) {
        for (let j = 0; j < GRID_SIZE; j++) {
            const cell = document.createElement('div');
            cell.className = 'snake-cell';
            cell.id = `cell-${i}-${j}`;
            snakeGrid.appendChild(cell);
        }
    }
    
    snake = [{row: Math.floor(GRID_SIZE / 2), col: Math.floor(GRID_SIZE / 2)}];
    direction = 'right';
    nextDirection = 'right';
    score = 0;
    isPaused = true;
    snakeScore.textContent = score;

    drawSnake();
    generateFood();
}

function drawSnake() {
    document.querySelectorAll('.snake-cell.snake').forEach(cell => {
        cell.classList.remove('snake');
    });
    
    snake.forEach(segment => {
        const cell = document.getElementById(`cell-${segment.row}-${segment.col}`);
        if (cell) {
            cell.classList.add('snake');
        }
    });
}

function generateFood() {
    document.querySelectorAll('.snake-cell.food').forEach(cell => {
        cell.classList.remove('food');
    });

    let newFood;
    do {
        newFood = {
            row: Math.floor(Math.random() * GRID_SIZE),
            col: Math.floor(Math.random() * GRID_SIZE)
        };
    } while (snake.some(segment => segment.row === newFood.row && segment.col === newFood.col));
    
    food = newFood;
    
    const foodCell = document.getElementById(`cell-${food.row}-${food.col}`);
    if (foodCell) {
        foodCell.classList.add('food');
    }
}

function moveSnake() {
    if (isPaused) return;
    
    direction = nextDirection;
    
    const head = {...snake[0]};
    switch(direction) {
        case 'up': head.row--; break;
        case 'down': head.row++; break;
        case 'left': head.col--; break;
        case 'right': head.col++; break;
    }
    
    if (head.row < 0 || head.row >= GRID_SIZE || head.col < 0 || head.col >= GRID_SIZE) {
        gameOver();
        return;
    }
    
    if (snake.some((segment, index) => index > 0 && segment.row === head.row && segment.col === head.col)) {
        gameOver();
        return;
    }
    
    snake.unshift(head);
    
    if (head.row === food.row && head.col === food.col) {
        score++;
        snakeScore.textContent = score;
        generateFood();
    } else {
        snake.pop();
    }
    
    drawSnake();
}

function handleKeyPress(e) {
    if (isPaused) return;
    
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
    }
    
    switch(e.key) {
        case 'ArrowUp':
            if (direction !== 'down') nextDirection = 'up';
            break;
        case 'ArrowDown':
            if (direction !== 'up') nextDirection = 'down';
            break;
        case 'ArrowLeft':
            if (direction !== 'right') nextDirection = 'left';
            break;
        case 'ArrowRight':
            if (direction !== 'left') nextDirection = 'right';
            break;
    }
}

function startSnakeGame() {
    if (!isPaused) return; 
    
    isPaused = false;
    
    document.addEventListener('keydown', handleKeyPress);
    
    if (!gameInterval) {
        gameInterval = setInterval(moveSnake, GAME_SPEED);
    }
}

function pauseSnakeGame() {
    if (isPaused) return;
    
    isPaused = true;
    
    document.removeEventListener('keydown', handleKeyPress);
}

function resetSnakeGame() {
    clearInterval(gameInterval);
    gameInterval = null;
    
    document.removeEventListener('keydown', handleKeyPress);
    
    initSnakeGame(); 
}

function gameOver() {
    clearInterval(gameInterval);
    gameInterval = null;
    isPaused = true;
    
    document.removeEventListener('keydown', handleKeyPress);
    
    alert(`¡Game Over! Puntuación: ${score}`);
    resetSnakeGame(); 
}