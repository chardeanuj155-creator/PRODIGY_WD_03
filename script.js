const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const modeEl = document.getElementById("mode");
const restartBtn = document.getElementById("restart");

const WINS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6]             // diagonals
];

let board, player, gameOver, aiTimer;

// Create the 9 cells
const cells = Array.from({ length: 9 }, (_, i) => {
  const cell = document.createElement("button");
  cell.className = "cell";
  cell.setAttribute("aria-label", `Square ${i + 1}`);
  cell.addEventListener("click", () => handleClick(i));
  boardEl.appendChild(cell);
  return cell;
});

function winningLine(b) {
  return WINS.find(([x, y, z]) => b[x] && b[x] === b[y] && b[x] === b[z]);
}

function handleClick(i) {
  const computerTurn = modeEl.value === "ai" && player === "O";
  if (gameOver || board[i] || computerTurn) return;
  makeMove(i);
  if (!gameOver && modeEl.value === "ai") {
    aiTimer = setTimeout(() => makeMove(bestMove()), 400);
  }
}

function makeMove(i) {
  board[i] = player;
  cells[i].textContent = player;
  cells[i].setAttribute("aria-label", `Square ${i + 1}: ${player}`);

  const line = winningLine(board);
  if (line) {
    line.forEach((n) => cells[n].classList.add("win"));
    statusEl.textContent = `${player} wins!`;
    gameOver = true;
  } else if (board.every(Boolean)) {
    statusEl.textContent = "It's a draw!";
    gameOver = true;
  } else {
    player = player === "X" ? "O" : "X";
    statusEl.textContent = `${player}'s turn`;
  }
}

// Minimax: the computer (O) checks every possible game
function minimax(turn) {
  if (winningLine(board)) return turn === "O" ? -1 : 1; // previous player won
  if (board.every(Boolean)) return 0;

  const scores = [];
  board.forEach((value, i) => {
    if (value) return;
    board[i] = turn;
    scores.push(minimax(turn === "O" ? "X" : "O"));
    board[i] = "";
  });
  return turn === "O" ? Math.max(...scores) : Math.min(...scores);
}

function bestMove() {
  let best = -Infinity;
  let move;
  board.forEach((value, i) => {
    if (value) return;
    board[i] = "O";
    const score = minimax("X");
    board[i] = "";
    if (score > best) {
      best = score;
      move = i;
    }
  });
  return move;
}

function restart() {
  clearTimeout(aiTimer);
  board = Array(9).fill("");
  player = "X";
  gameOver = false;
  statusEl.textContent = "X's turn";
  cells.forEach((cell, i) => {
    cell.textContent = "";
    cell.classList.remove("win");
    cell.setAttribute("aria-label", `Square ${i + 1}`);
  });
}

restartBtn.addEventListener("click", restart);
modeEl.addEventListener("change", restart);
restart();