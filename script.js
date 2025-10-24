class FlappyBird {
    constructor() {
        this.canvas = document.getElementById("gameCanvas");
        this.ctx = this.canvas.getContext("2d");
        this.gameWidth = this.canvas.width;
        this.gameHeight = this.canvas.height;
        
        // Game state
        this.gameState = "start"; // start, playing, gameOver
        this.score = 0;
        this.highScore = localStorage.getItem("flappyBirdHighScore") || 0;
        
        // Bird properties
        this.bird = {
            x: 80,
            y: this.gameHeight / 2,
            width: 30,
            height: 25,
            velocity: 0,
            gravity: 0.5,
            jumpPower: -8,
            rotation: 0
        };
        
        // Pipes
        this.pipes = [];
        this.pipeWidth = 60;
        this.pipeGap = 150;
        this.pipeSpeed = 2;
        this.pipeSpawnRate = 120; // frames between pipe spawns
        this.frameCount = 0;
        
        // Game loop
        this.lastTime = 0;
        this.gameLoop = null;
        
        // Initialize game
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.draw();
    }
    
    setupEventListeners() {
        // Start button
        document.getElementById("startBtn").addEventListener("click", () => {
            this.startGame();
        });
        
        // Restart button
        document.getElementById("restartBtn").addEventListener("click", () => {
            this.restartGame();
        });
        
        // Keyboard controls
        document.addEventListener("keydown", (e) => {
            if (e.code === "Space") {
                e.preventDefault();
                if (this.gameState === "start") {
                    this.startGame();
                } else if (this.gameState === "playing") {
                    this.jump();
                } else if (this.gameState === "gameOver") {
                    this.restartGame();
                }
            }
        });
        
        // Mouse/touch controls
        this.canvas.addEventListener("click", () => {
            if (this.gameState === "start") {
                this.startGame();
            } else if (this.gameState === "playing") {
                this.jump();
            } else if (this.gameState === "gameOver") {
                this.restartGame();
            }
        });
    }
    
    startGame() {
        this.gameState = "playing";
        document.getElementById("gameOverlay").style.display = "none";
        this.resetGame();
        this.gameLoop = requestAnimationFrame((time) => this.update(time));
    }
    
    restartGame() {
        this.gameState = "playing";
        document.getElementById("gameOverScreen").style.display = "none";
        document.getElementById("gameOverlay").style.display = "none";
        this.resetGame();
        this.gameLoop = requestAnimationFrame((time) => this.update(time));
    }
    
    resetGame() {
        this.score = 0;
        this.bird.y = this.gameHeight / 2;
        this.bird.velocity = 0;
        this.bird.rotation = 0;
        this.pipes = [];
        this.frameCount = 0;
        this.updateScore();
    }
    
    jump() {
        if (this.gameState === "playing") {
            this.bird.velocity = this.bird.jumpPower;
        }
    }
    
    update(currentTime) {
        if (this.gameState !== "playing") return;
        
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        // Update bird physics
        this.bird.velocity += this.bird.gravity;
        this.bird.y += this.bird.velocity;
        
        // Update bird rotation based on velocity
        this.bird.rotation = Math.min(Math.max(this.bird.velocity * 0.1, -0.5), 0.5);
        
        // Spawn pipes
        this.frameCount++;
        if (this.frameCount % this.pipeSpawnRate === 0) {
            this.spawnPipe();
        }
        
        // Update pipes
        this.pipes.forEach((pipe, index) => {
            pipe.x -= this.pipeSpeed;
            
            // Check for scoring
            if (!pipe.scored && pipe.x + this.pipeWidth < this.bird.x) {
                pipe.scored = true;
                this.score++;
                this.updateScore();
            }
        });
        
        // Remove off-screen pipes
        this.pipes = this.pipes.filter(pipe => pipe.x + this.pipeWidth > 0);
        
        // Check collisions
        if (this.checkCollisions()) {
            this.gameOver();
            return;
        }
        
        // Draw everything
        this.draw();
        
        // Continue game loop
        this.gameLoop = requestAnimationFrame((time) => this.update(time));
    }
    
    spawnPipe() {
        const minHeight = 50;
        const maxHeight = this.gameHeight - this.pipeGap - 50;
        const topHeight = Math.random() * (maxHeight - minHeight) + minHeight;
        
        this.pipes.push({
            x: this.gameWidth,
            topHeight: topHeight,
            bottomY: topHeight + this.pipeGap,
            scored: false
        });
    }
    
    checkCollisions() {
        // Ground and ceiling collision
        if (this.bird.y + this.bird.height > this.gameHeight || this.bird.y < 0) {
            return true;
        }
        
        // Pipe collision
        for (let pipe of this.pipes) {
            if (this.bird.x < pipe.x + this.pipeWidth &&
                this.bird.x + this.bird.width > pipe.x) {
                if (this.bird.y < pipe.topHeight || 
                    this.bird.y + this.bird.height > pipe.bottomY) {
                    return true;
                }
            }
        }
        
        return false;
    }
    
    gameOver() {
        this.gameState = "gameOver";
        cancelAnimationFrame(this.gameLoop);
        
        // Update high score
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem("flappyBirdHighScore", this.highScore);
        }
        
        // Show game over screen
        document.getElementById("finalScore").textContent = this.score;
        document.getElementById("gameOverScreen").style.display = "block";
        document.getElementById("gameOverlay").style.display = "flex";
    }
    
    updateScore() {
        document.getElementById("score").textContent = this.score;
    }
    
    draw() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.gameWidth, this.gameHeight);
        
        // Draw background gradient
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.gameHeight);
        gradient.addColorStop(0, "#87CEEB");
        gradient.addColorStop(1, "#98FB98");
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.gameWidth, this.gameHeight);
        
        // Draw pipes
        this.drawPipes();
        
        // Draw bird
        this.drawBird();
        
        // Draw ground
        this.drawGround();
    }
    
    drawPipes() {
        this.ctx.fillStyle = "#2ECC71";
        this.ctx.strokeStyle = "#27AE60";
        this.ctx.lineWidth = 3;
        
        this.pipes.forEach(pipe => {
            // Top pipe
            this.ctx.fillRect(pipe.x, 0, this.pipeWidth, pipe.topHeight);
            this.ctx.strokeRect(pipe.x, 0, this.pipeWidth, pipe.topHeight);
            
            // Bottom pipe
            this.ctx.fillRect(pipe.x, pipe.bottomY, this.pipeWidth, this.gameHeight - pipe.bottomY);
            this.ctx.strokeRect(pipe.x, pipe.bottomY, this.pipeWidth, this.gameHeight - pipe.bottomY);
            
            // Pipe caps
            this.ctx.fillStyle = "#27AE60";
            this.ctx.fillRect(pipe.x - 5, pipe.topHeight - 20, this.pipeWidth + 10, 20);
            this.ctx.fillRect(pipe.x - 5, pipe.bottomY, this.pipeWidth + 10, 20);
            this.ctx.fillStyle = "#2ECC71";
        });
    }
    
    drawBird() {
        this.ctx.save();
        this.ctx.translate(this.bird.x + this.bird.width / 2, this.bird.y + this.bird.height / 2);
        this.ctx.rotate(this.bird.rotation);
        
        // Bird body
        this.ctx.fillStyle = "#FFD700";
        this.ctx.fillRect(-this.bird.width / 2, -this.bird.height / 2, this.bird.width, this.bird.height);
        
        // Bird wing
        this.ctx.fillStyle = "#FFA500";
        this.ctx.fillRect(-this.bird.width / 2 + 5, -this.bird.height / 2 + 5, this.bird.width - 10, this.bird.height - 10);
        
        // Bird eye
        this.ctx.fillStyle = "#000";
        this.ctx.fillRect(this.bird.width / 2 - 8, -this.bird.height / 2 + 5, 6, 6);
        
        // Bird beak
        this.ctx.fillStyle = "#FF6347";
        this.ctx.fillRect(this.bird.width / 2 - 3, -2, 8, 4);
        
        this.ctx.restore();
    }
    
    drawGround() {
        this.ctx.fillStyle = "#8B4513";
        this.ctx.fillRect(0, this.gameHeight - 20, this.gameWidth, 20);
        
        // Grass on ground
        this.ctx.fillStyle = "#228B22";
        this.ctx.fillRect(0, this.gameHeight - 20, this.gameWidth, 5);
    }
}

// Initialize game when page loads
document.addEventListener("DOMContentLoaded", () => {
    new FlappyBird();});