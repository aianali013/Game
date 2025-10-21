const playerBoard = document.getElementById("player-board");
const enemyBoard = document.getElementById("enemy-board");
const statusText = document.getElementById("status");
const menu = document.getElementById("menu");
const game = document.getElementById("game");
const soloBtn = document.getElementById("solo");
const duoBtn = document.getElementById("duo");

const size = 10;
let mode = "solo";
let playerCells = [];
let enemyCells = [];
let playerShips = [];
let enemyShips = [];
let currentPlayer = "player";
let gameStarted = false;
let placing = true;
let shipsToPlace = [4, 3, 3, 2, 2, 1];
let currentShip = [];

// --- Создание поля ---
function createBoard(board, isEnemy) {
  board.innerHTML = "";
  const cells = [];
  for (let i = 0; i < size * size; i++) {
    const cell = document.createElement("div");
    cell.classList.add("cell");
    board.appendChild(cell);
    cells.push(cell);
  }
  return cells;
}

// --- Начало игры ---
soloBtn.onclick = () => startGame("solo");
duoBtn.onclick = () => startGame("duo");

function startGame(selectedMode) {
  mode = selectedMode;
  menu.style.display = "none";
  game.style.display = "block";
  statusText.textContent = "Игрок 1: поставь корабль (" + shipsToPlace[0] + " клеток)";
  playerCells = createBoard(playerBoard, false);
  enemyCells = createBoard(enemyBoard, true);
  addPlacementEvents(playerCells);
}

// --- Добавление кликов при расстановке ---
function addPlacementEvents(cells) {
  cells.forEach((cell, i) => {
    cell.onclick = () => placeShip(cell, i);
  });
}

// --- Расстановка кораблей ---
function placeShip(cell, index) {
  if (!placing) return;
  if (currentShip.includes(index)) return;
  currentShip.push(index);
  cell.classList.add("ship");

  if (currentShip.length === shipsToPlace[0]) {
    if (currentPlayer === "player") playerShips.push([...currentShip]);
    else enemyShips.push([...currentShip]);
    currentShip = [];
    shipsToPlace.shift();

    if (shipsToPlace.length === 0) {
      if (mode === "solo" && currentPlayer === "player") {
        placing = false;
        enemyShips = randomShips(); // бот получает те же 6 кораблей
        startBattleSolo();
      } else if (mode === "duo" && currentPlayer === "player") {
        alert("Теперь Игрок 2 расставляет корабли!");
        switchToPlayer2Setup();
      } else if (mode === "duo" && currentPlayer === "enemy") {
        placing = false;
        alert("Оба игрока готовы! Начинаем бой!");
        startBattleDuo();
      }
    } else {
      statusText.textContent = `Поставь корабль (${shipsToPlace[0]} клеток)`;
    }
  }
}

function switchToPlayer2Setup() {
  currentPlayer = "enemy";
  shipsToPlace = [4, 3, 3, 2, 2, 1];
  currentShip = [];
  hideShips(playerCells);
  enemyCells = createBoard(enemyBoard, false);
  addPlacementEvents(enemyCells);
  statusText.textContent = "Игрок 2: поставь корабль (" + shipsToPlace[0] + " клеток)";
}

// --- Режим с ботом ---
function startBattleSolo() {
  gameStarted = true;
  placing = false;
  hideShips(playerCells);
  statusText.textContent = "Бой начался!";
  enemyCells.forEach((cell, i) => {
    cell.onclick = () => handleShot(cell, i);
  });
}

// --- Режим 2 игроков ---
function startBattleDuo() {
  gameStarted = true;
  currentPlayer = "player";
  hideShips(enemyCells);
  hideShips(playerCells);
  statusText.textContent = "Ход Игрока 1!";

  playerBoard.style.pointerEvents = "none";
  enemyBoard.style.pointerEvents = "auto";

  enemyCells.forEach((cell, i) => {
    cell.onclick = () => handleDuoShot(cell, i, "enemy");
  });

  playerCells.forEach((cell, i) => {
    cell.onclick = () => handleDuoShot(cell, i, "player");
  });
}

// --- Ход при дуо ---
function handleDuoShot(cell, index, target) {
  if (!gameStarted) return;
  if (cell.classList.contains("hit") || cell.classList.contains("miss")) return;

  const targetShips = target === "enemy" ? enemyShips : playerShips;

  if (isHit(targetShips, index)) {
    cell.classList.add("hit");
    statusText.textContent = `${currentPlayer === "player" ? "Игрок 1" : "Игрок 2"} попал! 💥`;
  } else {
    cell.classList.add("miss");
    switchTurn();
  }

  checkWin();
}

// --- Переключение хода ---
function switchTurn() {
  if (currentPlayer === "player") {
    currentPlayer = "enemy";
    statusText.textContent = "Ход Игрока 2!";
    playerBoard.style.pointerEvents = "auto";
    enemyBoard.style.pointerEvents = "none";
  } else {
    currentPlayer = "player";
    statusText.textContent = "Ход Игрока 1!";
    playerBoard.style.pointerEvents = "none";
    enemyBoard.style.pointerEvents = "auto";
  }
}

// --- Стрельба в solo ---
function handleShot(cell, index) {
  if (cell.classList.contains("hit") || cell.classList.contains("miss")) return;

  if (isHit(enemyShips, index)) {
    cell.classList.add("hit");
    statusText.textContent = "Попал! 🎯";
  } else {
    cell.classList.add("miss");
    statusText.textContent = "Мимо 💨";
    setTimeout(enemyTurn, 700);
  }

  checkWin();
}

// --- Ход бота ---
function enemyTurn() {
  let index;
  do {
    index = Math.floor(Math.random() * size * size);
  } while (
    playerCells[index].classList.contains("hit") ||
    playerCells[index].classList.contains("miss")
  );

  if (isHit(playerShips, index)) {
    playerCells[index].classList.add("hit");
    statusText.textContent = "Бот попал 💥";
  } else {
    playerCells[index].classList.add("miss");
    statusText.textContent = "Бот промахнулся!";
  }

  checkWin();
}

// --- Проверка попадания ---
function isHit(ships, index) {
  return ships.some(ship => ship.includes(index));
}

// --- Проверка победы ---
function checkWin() {
  const playerHits = playerCells.filter(c => c.classList.contains("hit")).length;
  const enemyHits = enemyCells.filter(c => c.classList.contains("hit")).length;

  if (enemyHits >= enemyShips.flat().length) {
    statusText.textContent = "Игрок 1 победил! 🏆";
    endGame();
  } else if (playerHits >= playerShips.flat().length) {
    if (mode === "solo") statusText.textContent = "Бот победил! 🤖";
    else statusText.textContent = "Игрок 2 победил! 🏆";
    endGame();
  }
}

function endGame() {
  gameStarted = false;
  playerBoard.style.pointerEvents = "none";
  enemyBoard.style.pointerEvents = "none";
}

// --- Скрыть корабли ---
function hideShips(cells) {
  cells.forEach(c => {
    if (!c.classList.contains("hit") && !c.classList.contains("miss")) {
      c.classList.remove("ship");
    }
  });
}

// --- Случайные корабли (бот получает такие же по длине) ---
function randomShips() {
  const ships = [];
  const board = Array(size * size).fill(0);
  const shipSizes = [4, 3, 3, 2, 2, 1];

  for (let length of shipSizes) {
    let placed = false;
    while (!placed) {
      const start = Math.floor(Math.random() * size * size);
      const direction = Math.random() > 0.5 ? "horizontal" : "vertical";
      const ship = [];
      let valid = true;

      for (let i = 0; i < length; i++) {
        let pos;
        if (direction === "horizontal") {
          const row = Math.floor(start / size);
          pos = row * size + ((start % size) + i);
          if (pos >= row * size + size) { valid = false; break; }
        } else {
          pos = start + i * size;
          if (pos >= size * size) { valid = false; break; }
        }
        if (board[pos] === 1) { valid = false; break; }
        ship.push(pos);
      }

      if (valid) {
        ship.forEach(p => board[p] = 1);
        ships.push(ship);
        placed = true;
      }
    }
  }
  return ships;
}
 