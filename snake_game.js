const readline = require('readline');

// Color codes for terminal
const COLORS = {
  RESET: '\x1b[0m',
  RED: '\x1b[91m',
  GREEN: '\x1b[92m',
  YELLOW: '\x1b[93m',
  BLUE: '\x1b[94m',
  MAGENTA: '\x1b[95m',
  CYAN: '\x1b[96m',
  WHITE: '\x1b[97m',
  BG_GREEN: '\x1b[102m',
  BG_RED: '\x1b[101m',
  BG_YELLOW: '\x1b[103m',
  BRIGHT_BLACK: '\x1b[90m',
  HIDE_CURSOR: '\x1b[?25l',
  SHOW_CURSOR: '\x1b[?25h'
};

// Game constants
const WIDTH = 40;
const HEIGHT = 20;
const GAME_SPEED = 200; // milliseconds between moves

// Game state
let snake = [];
let food = {};
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let score = 0;
let gameRunning = true;
let gameBoard = [];

// Initialize game
function initGame() {
  // Create snake starting from center
  const centerX = Math.floor(WIDTH / 2);
  const centerY = Math.floor(HEIGHT / 2);
  snake = [
    { x: centerX, y: centerY },
    { x: centerX - 1, y: centerY },
    { x: centerX - 2, y: centerY }
  ];
  
  // Spawn first food
  spawnFood();
  
  // Clear board
  gameBoard = [];
  for (let y = 0; y < HEIGHT; y++) {
    gameBoard[y] = [];
    for (let x = 0; x < WIDTH; x++) {
      gameBoard[y][x] = ' ';
    }
  }
}

// Spawn food at random location
function spawnFood() {
  let newFood;
  let validPosition = false;
  
  while (!validPosition) {
    newFood = {
      x: Math.floor(Math.random() * WIDTH),
      y: Math.floor(Math.random() * HEIGHT)
    };
    
    // Check if food spawns on snake
    validPosition = !snake.some(segment => 
      segment.x === newFood.x && segment.y === newFood.y
    );
  }
  
  food = newFood;
}

// Draw the game board
function draw() {
  // Create empty board
  const board = [];
  for (let y = 0; y < HEIGHT + 2; y++) {
    board[y] = [];
    for (let x = 0; x < WIDTH + 2; x++) {
      if (y === 0 || y === HEIGHT + 1) {
        board[y][x] = { char: '═', color: COLORS.CYAN };
      } else if (x === 0 || x === WIDTH + 1) {
        board[y][x] = { char: '║', color: COLORS.CYAN };
      } else {
        board[y][x] = { char: ' ', color: COLORS.RESET };
      }
    }
  }
  
  // Add corners
  board[0][0] = { char: '╔', color: COLORS.CYAN };
  board[0][WIDTH + 1] = { char: '╗', color: COLORS.CYAN };
  board[HEIGHT + 1][0] = { char: '╚', color: COLORS.CYAN };
  board[HEIGHT + 1][WIDTH + 1] = { char: '╝', color: COLORS.CYAN };
  
  // Draw snake
  snake.forEach((segment, index) => {
    if (index === 0) {
      // Head in bright red
      board[segment.y + 1][segment.x + 1] = { char: '●', color: COLORS.RED };
    } else {
      // Body in green
      board[segment.y + 1][segment.x + 1] = { char: '○', color: COLORS.GREEN };
    }
  });
  
  // Draw food in yellow
  board[food.y + 1][food.x + 1] = { char: '★', color: COLORS.YELLOW };
  
  // Build output buffer
  let output = COLORS.HIDE_CURSOR + '\x1b[2J\x1b[0f'; // Clear screen and move to top-left
  
  board.forEach((row, rowIndex) => {
    output += `\x1b[${rowIndex + 1};0H`; // Position cursor at beginning of each row
    row.forEach(cell => {
      output += cell.color + cell.char + COLORS.RESET;
    });
  });
  
  // Position for stats and show cursor
  output += `\x1b[${HEIGHT + 4};0H`;
  output += `${COLORS.GREEN}Score: ${score}${COLORS.RESET} | ${COLORS.BLUE}Length: ${snake.length}${COLORS.RESET}`;
  output += COLORS.SHOW_CURSOR;
  
  // Write all at once
  process.stdout.write(output);
}

// Update game state
function update() {
  if (!gameRunning) return;
  
  // Update direction
  direction = nextDirection;
  
  // Calculate new head position
  const head = snake[0];
  const newHead = {
    x: head.x + direction.x,
    y: head.y + direction.y
  };
  
  // Check collision with walls
  if (newHead.x < 0 || newHead.x >= WIDTH || newHead.y < 0 || newHead.y >= HEIGHT) {
    gameRunning = false;
    return;
  }
  
  // Check collision with self
  if (snake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
    gameRunning = false;
    return;
  }
  
  // Add new head
  snake.unshift(newHead);
  
  // Check if food eaten
  if (newHead.x === food.x && newHead.y === food.y) {
    score += 10;
    spawnFood();
  } else {
    // Remove tail if no food eaten
    snake.pop();
  }
}

// Game loop
function gameLoop() {
  if (!gameRunning) {
    endGame();
    return;
  }
  
  update();
  draw();
  
  setTimeout(gameLoop, GAME_SPEED);
}

// End game
function endGame() {
  process.stdout.write(`\x1b[2J\x1b[0f${COLORS.SHOW_CURSOR}`);
  console.log(`${COLORS.RED}╔════════════════════════════════════╗`);
  console.log(`║         GAME OVER                  ║`);
  console.log(`╚════════════════════════════════════╝${COLORS.RESET}`);
  console.log(`\n${COLORS.YELLOW}Final Score: ${score}${COLORS.RESET}`);
  console.log(`${COLORS.GREEN}Snake Length: ${snake.length}${COLORS.RESET}`);
  console.log(`\n${COLORS.MAGENTA}Thanks for playing!${COLORS.RESET}`);
  
  process.exit(0);
}

// Set up keyboard input
function setupInput() {
  readline.emitKeypressEvents(process.stdin);
  
  if (process.stdin.isTTY) {
    process.stdin.setRawMode(true);
  }
  
  process.stdin.on('keypress', (str, key) => {
    if (!key) return;
    
    if (key.ctrl && key.name === 'c') {
      process.exit();
    }
    
    // Handle arrow keys and WASD - only update if valid move
    if (key.name === 'up' || str === 'w') {
      if (direction.y === 0) nextDirection = { x: 0, y: -1 };
    } else if (key.name === 'down' || str === 's') {
      if (direction.y === 0) nextDirection = { x: 0, y: 1 };
    } else if (key.name === 'left' || str === 'a') {
      if (direction.x === 0) nextDirection = { x: -1, y: 0 };
    } else if (key.name === 'right' || str === 'd') {
      if (direction.x === 0) nextDirection = { x: 1, y: 0 };
    }
  });
}

// Start the game
process.stdout.write(COLORS.HIDE_CURSOR);
console.log(`${COLORS.CYAN}Starting Snake Game...${COLORS.RESET}\n`);
setupInput();
initGame();

// Initial draw
setTimeout(() => {
  draw();
  console.log(`\n${COLORS.YELLOW}Use arrow keys or WASD to move the snake${COLORS.RESET}`);
  console.log(`${COLORS.MAGENTA}Press Ctrl+C to quit${COLORS.RESET}\n`);
  setTimeout(() => gameLoop(), GAME_SPEED);
}, 500);
