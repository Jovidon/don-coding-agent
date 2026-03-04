# Terminal Snake Game 🐍

A classic Snake game implemented in JavaScript that runs directly in your terminal. Guide your snake to eat food and grow while avoiding walls and colliding with yourself!

## Features

- 🎮 **Interactive Gameplay** - Real-time snake movement with smooth controls
- 🐍 **Classic Mechanics** - Eat food to grow longer and increase your score
- 🧱 **Bordered Arena** - 40x20 game board with visible borders
- 🍎 **Random Food Spawning** - Food appears at random locations (never on the snake)
- 📊 **Score System** - Earn 10 points for each food consumed
- 💥 **Collision Detection** - Game ends when hitting walls or yourself
- 🎨 **Beautiful ASCII Graphics** - Uses Unicode box-drawing characters for visual appeal

## Requirements

- **Node.js** v10 or higher
- A terminal that supports arrow keys and raw input mode

## Installation

1. Clone or download the `snake_game.js` file
2. Ensure Node.js is installed on your system

## Usage

Run the game with:

```bash
node snake_game.js
```

The game will start immediately with the snake in the center of the board and the first food spawned randomly.

## Controls

| Key | Action |
|-----|--------|
| `↑` or `W` | Move Up |
| `↓` or `S` | Move Down |
| `←` or `A` | Move Left |
| `→` or `D` | Move Right |
| `Ctrl + C` | Quit Game |

## Game Rules

1. The snake starts with a length of 3 segments in the center of the board
2. Each frame, the snake moves in the current direction
3. When the snake's head touches food (`★`), the snake grows and you gain 10 points
4. The game ends if:
   - The snake hits any wall (border)
   - The snake collides with itself
5. When the game ends, your final score and snake length are displayed

## Game Display

```
╔════════════════════════════════════════════╗
║                                            ║
║              ○  ●  ★                       ║
║                                            ║
║                                            ║
╚════════════════════════════════════════════╝

Score: 30 | Length: 6
```

- `●` = Snake head
- `○` = Snake body segment
- `★` = Food
- `═` and `║` = Borders
- `╔` `╗` `╚` `╝` = Corners

## Game Settings

You can adjust the following constants in the code:

```javascript
const WIDTH = 40;           // Board width
const HEIGHT = 20;          // Board height
const GAME_SPEED = 200;     // Milliseconds between moves (lower = faster)
```

## How to Play

1. **Start the game** with `node snake_game.js`
2. **Use arrow keys or WASD** to direct the snake
3. **Eat the food** (★) to grow and gain points
4. **Avoid walls and yourself** to stay alive
5. **Watch your score** increase as you progress
6. **Game ends** when you collide - your final stats will be displayed

## Tips for Better Scores

- Plan your moves ahead to avoid trapping yourself
- Don't move directly into walls
- Try to create loops that maximize your snake's length
- The higher your score, the faster the game gets (adjust `GAME_SPEED` for difficulty)

## Technical Details

- Built with pure Node.js (no external dependencies)
- Uses `readline` for keyboard input
- Implements collision detection algorithms
- Real-time rendering using `console.clear()`

## Troubleshooting

**Arrow keys not working:**
- Make sure your terminal supports raw input mode
- Try using WASD keys instead

**Game is too fast/slow:**
- Adjust the `GAME_SPEED` constant (default: 200ms)
- Increase the value to slow down, decrease to speed up

**Display issues:**
- Ensure your terminal window is at least 45 characters wide and 22 rows tall
- Use a modern terminal emulator for best results

## Future Enhancements

Potential features to add:
- Multiple difficulty levels
- Power-ups (speed boost, shield, etc.)
- Obstacles on the board
- Leaderboard/high score system
- Different game modes
- Sound effects

## License

Feel free to use, modify, and distribute this game freely!

---

**Enjoy the game! 🎮** Happy coding and happy snake hunting! 🐍
