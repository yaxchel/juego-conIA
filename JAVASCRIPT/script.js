// --- Constantes del DOM ---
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

// --- Constantes para el juego de la Serpiente ---
const GRID_SIZE = 20; // Tamaño de la cuadrícula (20x20)
const GAME_SPEED = 150; // Velocidad del juego en milisegundos

// --- Constantes para el juego de Sopa de Letras ---
const GRID_SIZE_WS = 10; // Tamaño de la cuadrícula de Sopa de Letras (10x10)

// --- Variables del juego de Sopa de Letras ---
let wordSearchMode = 'pvp'; // 'pvp' o 'pvc'
let currentPlayer = 1;
let player1Score = 0;
let player2Score = 0;
let timerValue = 20; // 60 segundos por ronda (se reinicia en cada turno)
let timerInterval;
// Lista de palabras a buscar
let words = ['JAVASCRIPT', 'HTML', 'CSS', 'WEB', 'JUEGO', 'SOPA', 'LETRAS', 'PYTHON', 'CODIGO', 'GRID'];
let foundWords = [];
let selectedCells = []; // Celdas actualmente seleccionadas
let isMouseDown = false; // Bandera para rastrear el arrastre del ratón
let grid = []; // Matriz lógica del tablero

// --- Variables del juego de la Serpiente ---
let snake = [];
let food = {};
let direction = 'right'; // Dirección actual
let nextDirection = 'right'; // Dirección a la que se moverá en el próximo tick
let gameInterval;
let isPaused = true;
let score = 0;

// ==========================================================
// --- Inicialización y Manejo de Vistas ---
// ==========================================================

document.addEventListener('DOMContentLoaded', function() {
    // Esconder los juegos al inicio y mostrar solo la selección
    showMainMenu(); 
    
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
    gameSelection.style.display = 'flex'; // Muestra el menú de selección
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
    // Se inicializa en initSnakeGame(), solo falta iniciarlo con el botón
}

// ==========================================================
// --- Lógica del juego de Sopa de Letras ---
// ==========================================================

function setWordSearchMode(mode) {
    wordSearchMode = mode;
    resetWordSearchGame();
    initWordSearchGame();
}

function initWordSearchGame() {
    // 1. Reiniciar variables
    foundWords = [];
    player1Score = 0;
    player2Score = 0;
    currentPlayer = 1;
    wordSearchResult.style.display = 'none';

    // 2. Generar y dibujar la cuadrícula
    createWordSearchGrid(); 
    
    // 3. Mostrar la lista de palabras
    displayWordsList();
    
    // 4. Actualizar la información del jugador y el temporizador
    updatePlayerInfo();
    resetTimer(); // Asegura el valor inicial de 60
    startTimer();
}

function createWordSearchGrid() {
    wordSearchGrid.innerHTML = '';
    // Configurar el grid CSS para el tamaño 10x10
    wordSearchGrid.style.gridTemplateColumns = `repeat(${GRID_SIZE_WS}, 1fr)`;
    
    // Inicializar la matriz lógica (10x10) con puntos temporales
    grid = [];
    for (let i = 0; i < GRID_SIZE_WS; i++) {
        grid[i] = new Array(GRID_SIZE_WS).fill('.');
    }
    
    // Insertar palabras en la cuadrícula (Lógica simplificada de inserción)
    insertWords(); 

    // Llenar con letras aleatorias y crear elementos DOM
    for (let i = 0; i < GRID_SIZE_WS; i++) {
        for (let j = 0; j < GRID_SIZE_WS; j++) {
            if (grid[i][j] === '.') {
                // Llenar con una letra mayúscula aleatoria si no hay palabra
                grid[i][j] = String.fromCharCode(65 + Math.floor(Math.random() * 26)); 
            }

            const cell = document.createElement('div');
            cell.className = 'word-search-cell';
            cell.id = `ws-cell-${i}-${j}`;
            cell.dataset.row = i;
            cell.dataset.col = j;
            cell.textContent = grid[i][j];

            // Añadir event listeners para la interacción
            cell.addEventListener('mousedown', handleCellMouseDown);
            cell.addEventListener('mouseover', handleCellMouseOver);
            cell.addEventListener('mouseup', handleCellMouseUp);

            wordSearchGrid.appendChild(cell);
        }
    }
}

// Función auxiliar para generar posiciones y direcciones
function insertWords() {
    const directions = [
        { dr: 0, dc: 1 }, // horizontal derecha
        { dr: 1, dc: 0 }, // vertical abajo
        { dr: 1, dc: 1 }, // diagonal abajo-derecha
        { dr: 1, dc: -1 } // diagonal abajo-izquierda
    ];

    words.forEach(word => {
        let placed = false;
        let attempts = 0;
        
        while (!placed && attempts < 50) {
            attempts++;
            const dir = directions[Math.floor(Math.random() * directions.length)];
            const startRow = Math.floor(Math.random() * GRID_SIZE_WS);
            const startCol = Math.floor(Math.random() * GRID_SIZE_WS);
            
            const len = word.length;
            const endRow = startRow + (len - 1) * dir.dr;
            const endCol = startCol + (len - 1) * dir.dc;

            // Verificar si cabe en el tablero
            if (endRow >= 0 && endRow < GRID_SIZE_WS && endCol >= 0 && endCol < GRID_SIZE_WS) {
                let canPlace = true;
                // Verificar colisiones
                for (let k = 0; k < len; k++) {
                    const r = startRow + k * dir.dr;
                    const c = startCol + k * dir.dc;
                    // Solo si la celda no está vacía y no coincide con la letra de la palabra
                    if (grid[r][c] !== '.' && grid[r][c] !== word[k]) {
                        canPlace = false;
                        break;
                    }
                }

                // Si se puede colocar, se coloca
                if (canPlace) {
                    for (let k = 0; k < len; k++) {
                        const r = startRow + k * dir.dr;
                        const c = startCol + k * dir.dc;
                        grid[r][c] = word[k];
                    }
                    placed = true;
                }
            }
        }
    });
}

function handleCellMouseDown(e) {
    if (foundWords.length === words.length) return; // Juego terminado
    isMouseDown = true;
    clearSelection();
    
    const cell = e.target;
    selectedCells.push(cell);
    cell.classList.add('selected');
}

function handleCellMouseOver(e) {
    if (!isMouseDown || foundWords.length === words.length) return;
    
    const cell = e.target;
    // Permite seleccionar celdas ya encontradas (sin la clase 'found')
    if (cell.classList.contains('word-search-cell')) { 
        // Evitar agregar la misma celda dos veces
        if (selectedCells.length > 0 && selectedCells[selectedCells.length - 1] === cell) return;
        
        // La nueva celda debe ser adyacente (recta o diagonal) a la última celda seleccionada.
        if (selectedCells.length > 0) {
            const lastCell = selectedCells[selectedCells.length - 1];
            const lastRow = parseInt(lastCell.dataset.row);
            const lastCol = parseInt(lastCell.dataset.col);
            const newRow = parseInt(cell.dataset.row);
            const newCol = parseInt(cell.dataset.col);

            const rowDiff = Math.abs(newRow - lastRow);
            const colDiff = Math.abs(newCol - lastCol);
            
            // Solo permitir movimiento en línea recta o diagonal
            if ((rowDiff === 1 && colDiff === 0) || (rowDiff === 0 && colDiff === 1) || (rowDiff === 1 && colDiff === 1)) {
                 selectedCells.push(cell);
                 cell.classList.add('selected');
            }
        }
    }
}

function handleCellMouseUp() {
    if (!isMouseDown || foundWords.length === words.length) return;
    isMouseDown = false;
    checkWordSelection();
}

function clearSelection() {
    selectedCells.forEach(cell => cell.classList.remove('selected'));
    selectedCells = [];
}

function checkWordSelection() {
    if (selectedCells.length < 2) {
        clearSelection();
        return;
    }

    const selectedWord = selectedCells.map(cell => cell.textContent).join('');
    const reversedWord = selectedWord.split('').reverse().join('');
    
    let wordIndex = -1;
    let found = false;

    // Verificar palabra normal o invertida
    if (words.includes(selectedWord) && !foundWords.includes(selectedWord)) {
        wordIndex = words.indexOf(selectedWord);
        found = true;
    } else if (words.includes(reversedWord) && !foundWords.includes(reversedWord)) {
        wordIndex = words.indexOf(reversedWord);
        found = true;
    }

    if (found) {
        const foundStr = words[wordIndex];
        foundWords.push(foundStr);
        
        // Marcar celdas como encontradas y darlas al jugador actual
        selectedCells.forEach(cell => {
            cell.classList.remove('selected');
            cell.classList.add('found');
        });
        
        // Actualizar puntuación
        if (currentPlayer === 1) {
            player1Score++;
        } else if (wordSearchMode === 'pvp') {
            player2Score++;
        }

        updateWordsList();
        
        if (foundWords.length === words.length) {
            endWordSearchGame();
        } else {
            // *** Lógica unificada de cambio de turno (PALABRA ENCONTRADA) ***
            currentPlayer = currentPlayer === 1 ? 2 : 1; // Cambiar turno en ambos modos
            updatePlayerInfo();

            // Si es PvC y le toca a la máquina (Player 2)
            if (wordSearchMode === 'pvc' && currentPlayer === 2) {
                clearInterval(timerInterval); // PAUSAR TEMPORIZADOR
                wordSearchTimer.textContent = '...'; 
                setTimeout(computerPlay, 1000); 
            }
        }
        
    } else {
        // Palabra no encontrada o ya encontrada, limpiar selección
        clearSelection();
        
        // *** Lógica unificada de cambio de turno (PALABRA NO ENCONTRADA) ***
        currentPlayer = currentPlayer === 1 ? 2 : 1; // Cambiar turno en ambos modos
        updatePlayerInfo();

        // Si es PvC y le toca a la máquina (Player 2)
        if (wordSearchMode === 'pvc' && currentPlayer === 2) {
            clearInterval(timerInterval); // PAUSAR TEMPORIZADOR
            wordSearchTimer.textContent = '...'; 
            setTimeout(computerPlay, 500); 
        }
    }
}

function computerPlay() {
    // La IA es muy básica: pasa el turno y reanuda el juego
    
    // Simular que la máquina toma una decisión y pasa el turno.
    currentPlayer = 1;
    updatePlayerInfo();
    
    // REANUDAR el temporizador para el turno del Jugador 1
    timerValue = 20; // Reinicia el valor del tiempo para el nuevo turno del jugador
    startTimer(); 
}

function updatePlayerInfo() {
    player1.textContent = `Jugador 1: ${player1Score} puntos`;
    player2.textContent = wordSearchMode === 'pvp' ? `Jugador 2: ${player2Score} puntos` : `Máquina: --`;

    player1.classList.remove('active');
    player2.classList.remove('active');

    if (wordSearchMode === 'pvp') {
        if (currentPlayer === 1) player1.classList.add('active');
        if (currentPlayer === 2) player2.classList.add('active');
    } else { // Modo PvC
        if (currentPlayer === 1) player1.classList.add('active'); 
    }
}

function displayWordsList() {
    wordsList.innerHTML = words.map(word => 
        `<div class="word-item" data-word="${word}">${word}</div>`
    ).join('');
}

function updateWordsList() {
    // Marcar las palabras encontradas en la lista
    document.querySelectorAll('.word-item').forEach(item => {
        if (foundWords.includes(item.dataset.word)) {
            item.classList.add('found');
        }
    });
}

function startTimer() {
    // Si ya hay un intervalo, lo limpiamos para evitar duplicados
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
    timerInterval = null; // Limpiar la variable del intervalo
    timerValue = 20; // El valor de tiempo para el juego
    wordSearchTimer.textContent = timerValue;
}

function timeUp() {
    // 1. CONDICIÓN DE FIN DE JUEGO: SÓLO si se encuentran todas las palabras
    if (foundWords.length === words.length) {
        endWordSearchGame();
        return;
    }
    
    // 2. CAMBIO DE TURNO (PARA AMBOS MODOS)
    // El tiempo se acabó, cambia el turno
    currentPlayer = currentPlayer === 1 ? 2 : 1;
    updatePlayerInfo();
    
    alert(`¡Tiempo agotado! Turno del Jugador ${currentPlayer}`);
    
    // 3. LÓGICA PVC VS PVP
    if (wordSearchMode === 'pvc' && currentPlayer === 2) {
        // Pausar y llamar a la IA (que devolverá el turno a P1)
        clearInterval(timerInterval);
        wordSearchTimer.textContent = '...'; // Indicador visual
        
        // Reiniciamos el valor del temporizador para el siguiente turno
        // Esto se maneja en computerPlay(), pero lo ponemos aquí también por seguridad.
        timerValue = 20; 
        
        setTimeout(computerPlay, 500); // Llama a la máquina
    } else {
        // Reiniciamos el valor del temporizador y lo iniciamos para el turno humano (o PvP)
        timerValue = 20; 
        startTimer(); 
    }
}

function endWordSearchGame() {
    clearInterval(timerInterval);
    wordSearchResult.style.display = 'block';
    
    let message = '';
    // Determinar ganador por puntuación
    if (player1Score > player2Score) {
        message = `¡Fin del juego! Ganador: Jugador 1 con ${player1Score} palabras.`;
        wordSearchResult.className = 'result-message win';
    } else if (player2Score > player1Score) {
        message = `¡Fin del juego! Ganador: ${wordSearchMode === 'pvp' ? 'Jugador 2' : 'Máquina'} con ${player2Score} palabras.`;
        wordSearchResult.className = 'result-message win';
    } else {
        message = `¡Empate! Ambos encontraron ${player1Score} palabras.`;
        wordSearchResult.className = 'result-message tie';
    }
    
    wordSearchResult.textContent = message;
}

function resetWordSearchGame() {
    clearInterval(timerInterval);
    wordSearchGrid.innerHTML = '';
    wordsList.innerHTML = '';
    wordSearchResult.style.display = 'none';
    
    // Limpiar las clases de selección
    document.querySelectorAll('.word-search-cell.selected').forEach(cell => cell.classList.remove('selected'));
    document.querySelectorAll('.word-search-cell.found').forEach(cell => cell.classList.remove('found'));
}


// ==========================================================
// --- Lógica del juego de la Serpiente ---
// ==========================================================

function initSnakeGame() {
    // Crear la cuadrícula
    snakeGrid.innerHTML = '';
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
    
    // La dirección actual toma el valor de la dirección pendiente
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
    
    // Verificar colisiones consigo misma (cuerpo, excluyendo la cola que se va a mover)
    if (snake.some((segment, index) => index > 0 && segment.row === head.row && segment.col === head.col)) {
        gameOver();
        return;
    }
    
    // Agregar nueva cabeza
    snake.unshift(head);
    
    // Verificar si comió comida
    if (head.row === food.row && head.col === food.col) {
        // Incrementa score, NO quita la cola
        score++;
        snakeScore.textContent = score;
        generateFood();
    } else {
        // Quitar cola si no comió
        snake.pop();
    }
    
    drawSnake();
}

// Función para manejar teclas - CORREGIDA
function handleKeyPress(e) {
    if (isPaused) return;
    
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
    if (!isPaused) return; 
    
    isPaused = false;
    
    // Agregar event listener para teclas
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