// Elementos del DOM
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

// Constantes para el juego de la Serpiente
const GRID_SIZE = 20; // Tamaño de la cuadrícula (20x20 para mejor visualización)
const GAME_SPEED = 150; // Velocidad del juego en milisegundos

// Variables del juego de Sopa de Letras
let wordSearchMode = 'pvp'; // 'pvp' o 'pvc'
let currentPlayer = 1;
let player1Score = 0;
let player2Score = 0;
let timerValue = 15;
let timerInterval;
let words = ['JAVASCRIPT', 'HTML', 'CSS', 'WEB', 'JUEGO', 'SERPIENTE', 'SOPA', 'LETRAS'];
let foundWords = [];
let selectedCells = [];
let grid = [];

// Variables del juego de la Serpiente
let snake = [];
let food = {};
let direction = 'right'; // Dirección actual
let nextDirection = 'right'; // Dirección a la que se moverá en el próximo tick
let gameInterval;
let isPaused = true;
let score = 0;

// --- Inicialización y Manejo de Vistas ---

document.addEventListener('DOMContentLoaded', function() {
    // Event listeners para selección de juegos
    document.getElementById('play-word-search').addEventListener('click', showWordSearchGame);
    document.getElementById('play-snake').addEventListener('click', showSnakeGame);
    
    // Event listeners para botones de regreso
    backFromWordSearch.addEventListener('click', showMainMenu);
    backFromSnake.addEventListener('click', showMainMenu);
    
    // Event listeners para modos de juego de Sopa de Letras
    pvpMode.addEventListener('click', () => setWordSearchMode('pvp'));
    pvcMode.addEventListener('click', () => setWordSearchMode('pvc'));
    
    // Event listeners para controles de la Serpiente
    startSnake.addEventListener('click', startSnakeGame);
    pauseSnake.addEventListener('click', pauseSnakeGame);
    resetSnake.addEventListener('click', resetSnakeGame);
    
    // Inicializar el juego de la Serpiente
    initSnakeGame();
});

function showMainMenu() {
    wordSearchGame.style.display = 'none';
    snakeGame.style.display = 'none';
    resetWordSearchGame();
    pauseSnakeGame(); // Asegurarse de pausar el juego de la serpiente
}

function showWordSearchGame() {
    wordSearchGame.style.display = 'block';
    snakeGame.style.display = 'none';
    initWordSearchGame();
}

function showSnakeGame() {
    wordSearchGame.style.display = 'none';
    snakeGame.style.display = 'block';
    // No es necesario enfocar el juego, el keydown se agregará con startSnakeGame
    // y se hará en el document
}

// --- Lógica del juego de Sopa de Letras (Sin Modificaciones) ---

function setWordSearchMode(mode) {
    wordSearchMode = mode;
    resetWordSearchGame();
    initWordSearchGame();
}

function initWordSearchGame() {
    // ... (rest of word search functions)
    // Se mantiene la lógica de Sopa de Letras original, ya que el enfoque es la Serpiente
}

function createWordSearchGrid() {
    // ... (rest of word search functions)
}

function handleCellMouseDown(e) {
    // ... (rest of word search functions)
}

function handleCellMouseOver(e) {
    // ... (rest of word search functions)
}

function handleCellMouseUp() {
    // ... (rest of word search functions)
}

function clearSelection() {
    // ... (rest of word search functions)
}

function checkWordSelection() {
    // ... (rest of word search functions)
}

function computerPlay() {
    // ... (rest of word search functions)
}

function updatePlayerInfo() {
    // ... (rest of word search functions)
}

function displayWordsList() {
    // ... (rest of word search functions)
}

function updateWordsList() {
    // ... (rest of word search functions)
}

function startTimer() {
    // ... (rest of word search functions)
}

function resetTimer() {
    // ... (rest of word search functions)
}

function timeUp() {
    // ... (rest of word search functions)
}

function endWordSearchGame() {
    // ... (rest of word search functions)
}

function resetWordSearchGame() {
    // ... (rest of word search functions)
}


// --- Lógica del juego de la Serpiente - CORREGIDA ---

function initSnakeGame() {
    // Crear la cuadrícula de GRID_SIZE x GRID_SIZE
    snakeGrid.innerHTML = '';
    // Ajustar el estilo del grid para que coincida con la constante
    snakeGrid.style.gridTemplateColumns = `repeat(${GRID_SIZE}, 1fr)`;
    snakeGrid.style.gridTemplateRows = `repeat(${GRID_SIZE}, 1fr)`;

    for (let i = 0; i < GRID_SIZE; i++) {
        for (let j = 0; j < GRID_SIZE; j++) {
            const cell = document.createElement('div');
            cell.className = 'snake-cell';
            cell.id = `cell-${i}-${j}`;
            snakeGrid.appendChild(cell);
        }
    }
    
    // Inicializar serpiente en el centro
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
    // Limpiar celdas de serpiente anteriores
    document.querySelectorAll('.snake-cell.snake').forEach(cell => {
        cell.classList.remove('snake');
    });
    
    // Dibujar nueva serpiente
    snake.forEach(segment => {
        const cell = document.getElementById(`cell-${segment.row}-${segment.col}`);
        if (cell) {
            cell.classList.add('snake');
        }
    });
}

function generateFood() {
    // Limpiar comida anterior
    document.querySelectorAll('.snake-cell.food').forEach(cell => {
        cell.classList.remove('food');
    });

    // Encontrar posición aleatoria que no esté ocupada por la serpiente
    let newFood;
    do {
        newFood = {
            row: Math.floor(Math.random() * GRID_SIZE),
            col: Math.floor(Math.random() * GRID_SIZE)
        };
    } while (snake.some(segment => segment.row === newFood.row && segment.col === newFood.col));
    
    food = newFood;
    
    // Dibujar comida
    const foodCell = document.getElementById(`cell-${food.row}-${food.col}`);
    if (foodCell) {
        foodCell.classList.add('food');
    }
}

function moveSnake() {
    if (isPaused) return;
    
    // La dirección actual toma el valor de la dirección pendiente (nextDirection)
    direction = nextDirection;
    
    // Calcular nueva cabeza
    const head = {...snake[0]};
    switch(direction) {
        case 'up': head.row--; break;
        case 'down': head.row++; break;
        case 'left': head.col--; break;
        case 'right': head.col++; break;
    }
    
    // Verificar colisiones con bordes
    if (head.row < 0 || head.row >= GRID_SIZE || head.col < 0 || head.col >= GRID_SIZE) {
        gameOver();
        return;
    }
    
    // Verificar colisiones consigo misma (la cabeza actual no choca con su propia cola)
    if (snake.some((segment, index) => index > 0 && segment.row === head.row && segment.col === head.col)) {
        gameOver();
        return;
    }
    
    // Agregar nueva cabeza
    snake.unshift(head);
    
    // Verificar si comió comida
    if (head.row === food.row && head.col === food.col) {
        // Incrementar puntuación y generar nueva comida. NO se quita la cola.
        score++;
        snakeScore.textContent = score;
        generateFood();
    } else {
        // Quitar cola si no comió
        snake.pop();
    }
    
    // Dibujar serpiente en la nueva posición
    drawSnake();
}

// Función para manejar teclas - CORREGIDA
function handleKeyPress(e) {
    if (isPaused) return; // Solo permitir movimiento si no está pausado
    
    // Prevenir el comportamiento por defecto de las flechas (scroll)
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
    }
    
    // Actualizar la siguiente dirección (nextDirection)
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
    if (!isPaused) return; // Ya está en movimiento
    
    isPaused = false;
    
    // Agregar event listener para teclas SÓLO cuando se inicia el juego
    document.addEventListener('keydown', handleKeyPress);
    
    if (!gameInterval) {
        gameInterval = setInterval(moveSnake, GAME_SPEED);
    }
}

function pauseSnakeGame() {
    if (isPaused) return;
    
    isPaused = true;
    
    // Remover event listener para evitar movimientos mientras está pausado
    document.removeEventListener('keydown', handleKeyPress);
}

function resetSnakeGame() {
    // Detener juego
    clearInterval(gameInterval);
    gameInterval = null;
    
    // Remover event listener de teclas
    document.removeEventListener('keydown', handleKeyPress);
    
    // Reiniciar variables y redibujar
    initSnakeGame(); // Llama a initSnakeGame para reestablecer todo
}

function gameOver() {
    clearInterval(gameInterval);
    gameInterval = null;
    isPaused = true;
    
    // Remover event listener
    document.removeEventListener('keydown', handleKeyPress);
    
    alert(`¡Game Over! Puntuación: ${score}`);
    resetSnakeGame(); // Reinicia el juego automáticamente
}