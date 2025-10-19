document.addEventListener('DOMContentLoaded', () => {
    // Game state
    let grid = [];
    let score = 0;
    let bestScore = localStorage.getItem('bestScore') || 0;
    let gameOver = false;
    
    // DOM elements
    const gridContainer = document.querySelector('.grid');
    const scoreElement = document.getElementById('score');
    const bestScoreElement = document.getElementById('best-score');
    const newGameButton = document.getElementById('new-game');
    const gameOverElement = document.querySelector('.game-over');
    const tryAgainButton = gameOverElement.querySelector('button');
    
    // Initialize the game
    function initGame() {
        // Create grid cells
        gridContainer.innerHTML = '';
        for (let i = 0; i < 25; i++) {
            const cell = document.createElement('div');
            cell.classList.add('grid-cell');
            gridContainer.appendChild(cell);
        }
        
        // Reset game state
        grid = Array(4).fill().map(() => Array(4).fill(0));
        score = 0;
        gameOver = false;
        scoreElement.textContent = '0';
        bestScoreElement.textContent = bestScore;
        gameOverElement.style.display = 'none';
        
        // Add initial tiles
        addRandomTile();
        addRandomTile();
        
        // Remove all tile elements
        document.querySelectorAll('.tile').forEach(tile => tile.remove());
        
        // Render initial tiles
        renderTiles();
    }
    
    // Add a random tile (2 or 4) to an empty cell
    function addRandomTile() {
        const emptyCells = [];
        
        // Find all empty cells
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                if (grid[row][col] === 0) {
                    emptyCells.push({ row, col });
                }
            }
        }
        
        // If there are empty cells, add a new tile
        if (emptyCells.length > 0) {
            const { row, col } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            grid[row][col] = Math.random() < 0.9 ? 2 : 4;
            
            // Create and animate the new tile
            const tile = createTileElement(row, col, grid[row][col]);
            gridContainer.appendChild(tile);
            
            // Check if game over after adding a new tile
            if (emptyCells.length === 1) {
                checkGameOver();
            }
        }
    }
    
    // Create a tile element
    function createTileElement(row, col, value) {
        const tile = document.createElement('div');
        tile.className = `tile tile-${value}`;
        tile.textContent = value;
        tile.style.top = `${(row * 25) + (row * 15) + 15}px`;
        tile.style.left = `${(col * 25) + (col * 15) + 15}px`;
        return tile;
    }
    
    // Render all tiles based on the grid state
    function renderTiles() {
        // Remove all tile elements
        document.querySelectorAll('.tile').forEach(tile => tile.remove());
        
        // Create new tile elements for non-zero cells
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                if (grid[row][col] !== 0) {
                    const tile = createTileElement(row, col, grid[row][col]);
                    gridContainer.appendChild(tile);
                }
            }
        }
    }
    
    // Move tiles in a direction
    function moveTiles(direction) {
        if (gameOver) return false;
        
        let moved = false;
        const newGrid = JSON.parse(JSON.stringify(grid));
        
        // Process the grid based on direction
        if (direction === 'ArrowUp' || direction === 'ArrowDown') {
            for (let col = 0; col < 4; col++) {
                const column = [];
                for (let row = 0; row < 4; row++) {
                    if (grid[row][col] !== 0) {
                        column.push(grid[row][col]);
                    }
                }
                
                // Merge tiles
                if (direction === 'ArrowUp') {
                    for (let i = 0; i < column.length - 1; i++) {
                        if (column[i] === column[i + 1]) {
                            column[i] *= 2;
                            score += column[i];
                            column.splice(i + 1, 1);
                        }
                    }
                } else {
                    for (let i = column.length - 1; i > 0; i--) {
                        if (column[i] === column[i - 1]) {
                            column[i] *= 2;
                            score += column[i];
                            column.splice(i - 1, 1);
                            i--;
                        }
                    }
                }
                
                // Pad with zeros
                while (column.length < 4) {
                    if (direction === 'ArrowUp') {
                        column.push(0);
                    } else {
                        column.unshift(0);
                    }
                }
                
                // Update the grid
                for (let row = 0; row < 4; row++) {
                    if (grid[row][col] !== column[row]) {
                        moved = true;
                    }
                    grid[row][col] = column[row];
                }
            }
        } else if (direction === 'ArrowLeft' || direction === 'ArrowRight') {
            for (let row = 0; row < 4; row++) {
                const line = [];
                for (let col = 0; col < 4; col++) {
                    if (grid[row][col] !== 0) {
                        line.push(grid[row][col]);
                    }
                }
                
                // Merge tiles
                if (direction === 'ArrowLeft') {
                    for (let i = 0; i < line.length - 1; i++) {
                        if (line[i] === line[i + 1]) {
                            line[i] *= 2;
                            score += line[i];
                            line.splice(i + 1, 1);
                        }
                    }
                } else {
                    for (let i = line.length - 1; i > 0; i--) {
                        if (line[i] === line[i - 1]) {
                            line[i] *= 2;
                            score += line[i];
                            line.splice(i - 1, 1);
                            i--;
                        }
                    }
                }
                
                // Pad with zeros
                while (line.length < 4) {
                    if (direction === 'ArrowLeft') {
                        line.push(0);
                    } else {
                        line.unshift(0);
                    }
                }
                
                // Update the grid
                for (let col = 0; col < 4; col++) {
                    if (grid[row][col] !== line[col]) {
                        moved = true;
                    }
                    grid[row][col] = line[col];
                }
            }
        }
        
        if (moved) {
            // Update score
            scoreElement.textContent = score;
            if (score > bestScore) {
                bestScore = score;
                bestScoreElement.textContent = bestScore;
                localStorage.setItem('bestScore', bestScore);
            }
            
            // Add a new tile and re-render
            setTimeout(() => {
                addRandomTile();
                renderTiles();
            }, 150);
        }
        
        return moved;
    }
    
    // Check if the game is over
    function checkGameOver() {
        // Check for any empty cells
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                if (grid[row][col] === 0) {
                    return false;
                }
                
                // Check right neighbor
                if (col < 3 && grid[row][col] === grid[row][col + 1]) {
                    return false;
                }
                
                // Check bottom neighbor
                if (row < 3 && grid[row][col] === grid[row + 1][col]) {
                    return false;
                }
            }
        }
        
        // If we get here, game over
        gameOver = true;
        gameOverElement.style.display = 'flex';
    }
    
    // Event listeners
    document.addEventListener('keydown', (e) => {
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            e.preventDefault();
            moveTiles(e.key);
        }
    });
    
    // Touch support
    let touchStartX = 0;
    let touchStartY = 0;
    let touchEndX = 0;
    let touchEndY = 0;
    
    document.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    }, false);
    
    document.addEventListener('touchend', (e) => {
        if (!touchStartX || !touchStartY) return;
        
        touchEndX = e.changedTouches[0].clientX;
        touchEndY = e.changedTouches[0].clientY;
        
        const deltaX = touchEndX - touchStartX;
        const deltaY = touchEndY - touchStartY;
        
        // Determine the direction of the swipe
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            // Horizontal swipe
            if (deltaX > 0) {
                moveTiles('ArrowRight');
            } else {
                moveTiles('ArrowLeft');
            }
        } else {
            // Vertical swipe
            if (deltaY > 0) {
                moveTiles('ArrowDown');
            } else {
                moveTiles('ArrowUp');
            }
        }
        
        // Reset touch coordinates
        touchStartX = 0;
        touchStartY = 0;
    }, false);
    
    // New game button
    newGameButton.addEventListener('click', initGame);
    tryAgainButton.addEventListener('click', () => {
        gameOverElement.style.display = 'none';
        initGame();
    });
    
    // Initialize the game
    initGame();
});
