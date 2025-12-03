// Polyfill pour ctx.roundRect
if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, width, height, radius) {
        if (typeof radius === 'number') {
            radius = {tl: radius, tr: radius, br: radius, bl: radius};
        } else {
            radius = {...{tl: 0, tr: 0, br: 0, bl: 0}, ...radius};
        }
        
        this.beginPath();
        this.moveTo(x + radius.tl, y);
        this.lineTo(x + width - radius.tr, y);
        this.quadraticCurveTo(x + width, y, x + width, y + radius.tr);
        this.lineTo(x + width, y + height - radius.br);
        this.quadraticCurveTo(x + width, y + height, x + width - radius.br, y + height);
        this.lineTo(x + radius.bl, y + height);
        this.quadraticCurveTo(x, y + height, x, y + height - radius.bl);
        this.lineTo(x, y + radius.tl);
        this.quadraticCurveTo(x, y, x + radius.tl, y);
        this.closePath();
        return this;
    };
}

class SnakeGame {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        
        // Configuration
        this.gridSize = 20;
        this.tileCount = this.canvas.width / this.gridSize;
        this.speed = 8;
        this.targetApples = 10;
        
        // Minuteur
        this.timerDuration = 10000;
        this.timeLeft = this.timerDuration;
        this.timerInterval = null;
        this.timerActive = false;
        
        // État du jeu
        this.reset();
        
        // Contrôles
        this.keys = {};
        this.lastKey = null;
        this.setupControls();
        
        // Game loop
        this.gameLoop = null;
        this.gameStarted = false;
    }
    
    reset() {
        this.snake = [{x: 10, y: 10}];
        this.apples = [];
        this.generateApple(); // UNE seule pomme au début
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.gameOver = false;
        this.gameStarted = false;
        this.lastKey = null;
        
        // Réinitialiser le minuteur
        this.timeLeft = this.timerDuration;
        this.timerActive = false;
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        // Mettre à jour l'UI
        this.updateUI();
        this.updateTimerDisplay();
    }
    
    generateApple() {
        // Supprimer l'ancienne pomme avant d'en générer une nouvelle
        this.apples = [];
        
        let apple;
        let onSnake;
        let attempts = 0;
        const maxAttempts = 100; // Pour éviter une boucle infinie
        
        do {
            onSnake = false;
            apple = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
            
            // Vérifier si la pomme est sur le serpent
            for (let segment of this.snake) {
                if (segment.x === apple.x && segment.y === apple.y) {
                    onSnake = true;
                    break;
                }
            }
            
            attempts++;
            if (attempts > maxAttempts) {
                console.log("Trop d'essais pour générer une pomme, position par défaut");
                apple = {x: 5, y: 5}; // Position par défaut
                break;
            }
            
        } while (onSnake);
        
        this.apples.push(apple);
        console.log("Nouvelle pomme générée à:", apple.x, apple.y);
        return apple;
    }
    
    setupControls() {
        // Contrôles clavier
        document.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || 
                e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.preventDefault();
                
                const key = e.key;
                
                if (this.lastKey === key) return;
                
                this.keys[key] = true;
                this.lastKey = key;
                
                if (!this.gameStarted) {
                    this.gameStarted = true;
                }
            }
        });
        
        document.addEventListener('keyup', (e) => {
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || 
                e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                this.keys[e.key] = false;
                if (this.lastKey === e.key) {
                    this.lastKey = null;
                }
            }
        });
        
        // Contrôles mobiles tactiles
        this.setupMobileControls();
    }
    
    setupMobileControls() {
        const controlBtns = document.querySelectorAll('.control-btn');
        controlBtns.forEach(btn => {
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                const key = btn.getAttribute('data-key');
                
                if (this.lastKey === key) return;
                
                this.keys[key] = true;
                this.lastKey = key;
                btn.style.backgroundColor = 'rgba(255, 215, 0, 0.5)';
                btn.style.transform = 'scale(0.9)';
                
                if (!this.gameStarted) {
                    this.gameStarted = true;
                }
            });
            
            btn.addEventListener('touchend', (e) => {
                e.preventDefault();
                const key = btn.getAttribute('data-key');
                this.keys[key] = false;
                if (this.lastKey === key) {
                    this.lastKey = null;
                }
                btn.style.backgroundColor = '';
                btn.style.transform = '';
            });
            
            btn.addEventListener('mousedown', (e) => {
                e.preventDefault();
                const key = btn.getAttribute('data-key');
                
                if (this.lastKey === key) return;
                
                this.keys[key] = true;
                this.lastKey = key;
                btn.style.backgroundColor = 'rgba(255, 215, 0, 0.5)';
                btn.style.transform = 'scale(0.9)';
                
                if (!this.gameStarted) {
                    this.gameStarted = true;
                }
            });
            
            btn.addEventListener('mouseup', (e) => {
                e.preventDefault();
                const key = btn.getAttribute('data-key');
                this.keys[key] = false;
                if (this.lastKey === key) {
                    this.lastKey = null;
                }
                btn.style.backgroundColor = '';
                btn.style.transform = '';
            });
            
            btn.addEventListener('mouseleave', (e) => {
                const key = btn.getAttribute('data-key');
                this.keys[key] = false;
                if (this.lastKey === key) {
                    this.lastKey = null;
                }
                btn.style.backgroundColor = '';
                btn.style.transform = '';
            });
        });
    }
    
    handleInput() {
        if (!this.gameStarted) return;
        
        if (this.keys['ArrowUp']) {
            if (this.dy !== 1) {
                this.dx = 0;
                this.dy = -1;
                this.keys['ArrowUp'] = false;
                if (this.lastKey === 'ArrowUp') this.lastKey = null;
            }
        } 
        if (this.keys['ArrowDown']) {
            if (this.dy !== -1) {
                this.dx = 0;
                this.dy = 1;
                this.keys['ArrowDown'] = false;
                if (this.lastKey === 'ArrowDown') this.lastKey = null;
            }
        } 
        if (this.keys['ArrowLeft']) {
            if (this.dx !== 1) {
                this.dx = -1;
                this.dy = 0;
                this.keys['ArrowLeft'] = false;
                if (this.lastKey === 'ArrowLeft') this.lastKey = null;
            }
        } 
        if (this.keys['ArrowRight']) {
            if (this.dx !== -1) {
                this.dx = 1;
                this.dy = 0;
                this.keys['ArrowRight'] = false;
                if (this.lastKey === 'ArrowRight') this.lastKey = null;
            }
        }
    }
    
    startTimer() {
        if (!this.timerActive) {
            this.timerActive = true;
            this.timerInterval = setInterval(() => {
                this.timeLeft -= 100;
                this.updateTimerDisplay();
                
                if (this.timeLeft <= 0) {
                    this.timeLeft = 0;
                    this.endGame(false, 'timeout');
                    clearInterval(this.timerInterval);
                }
            }, 100);
        }
    }
    
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        this.timerActive = false;
    }
    
    resetTimer() {
        this.stopTimer();
        this.timeLeft = this.timerDuration;
        this.updateTimerDisplay();
    }
    
    updateTimerDisplay() {
        const timerElement = document.getElementById('game-timer');
        const timerBar = document.querySelector('.timer-bar-fill');
        
        if (timerElement) {
            const seconds = Math.ceil(this.timeLeft / 1000);
            timerElement.textContent = `${seconds}s`;
            
            if (seconds <= 3) {
                timerElement.style.color = '#DC143C';
                timerElement.style.animation = 'pulse 0.5s infinite alternate';
            } else if (seconds <= 5) {
                timerElement.style.color = '#FFA500';
            } else {
                timerElement.style.color = '#FFD700';
                timerElement.style.animation = '';
            }
        }
        
        if (timerBar) {
            const percentage = (this.timeLeft / this.timerDuration) * 100;
            timerBar.style.width = `${percentage}%`;
            
            if (percentage <= 30) {
                timerBar.style.background = 'linear-gradient(90deg, #DC143C, #FFA500)';
                timerBar.style.animation = 'pulse 0.5s infinite alternate';
            } else if (percentage <= 60) {
                timerBar.style.background = 'linear-gradient(90deg, #FFA500, #FFD700)';
                timerBar.style.animation = '';
            } else {
                timerBar.style.background = 'linear-gradient(90deg, #FFD700, #8B4513)';
                timerBar.style.animation = '';
            }
        }
    }
    
    update() {
        this.handleInput();
        
        if (!this.gameStarted || (this.dx === 0 && this.dy === 0)) return;
        
        if (!this.timerActive) {
            this.startTimer();
        }
        
        const head = {x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy};
        
        // CORRECTION : Téléportation intelligente
        if (head.y < 0) head.y = this.tileCount - 1;
        if (head.y >= this.tileCount) head.y = 0;
        if (head.x < 0) head.x = this.tileCount - 1;
        if (head.x >= this.tileCount) head.x = 0;
        
        // Vérification de collision avec soi-même
        for (let i = 1; i < this.snake.length; i++) {
            const segment = this.snake[i];
            if (head.x === segment.x && head.y === segment.y) {
                this.endGame(false, 'collision');
                return;
            }
        }
        
        this.snake.unshift(head);
        
        let appleEaten = false;
        for (let i = this.apples.length - 1; i >= 0; i--) {
            const apple = this.apples[i];
            if (head.x === apple.x && head.y === apple.y) {
                this.apples.splice(i, 1);
                this.score++;
                appleEaten = true;
                console.log("Pomme mangée! Score:", this.score);
                
                // Générer une nouvelle pomme seulement si on n'a pas encore atteint 10
                if (this.score < this.targetApples) {
                    console.log("Génération d'une nouvelle pomme...");
                    this.generateApple();
                }
                
                this.resetTimer();
                if (this.gameStarted) {
                    this.startTimer();
                }
                
                if (this.score >= this.targetApples) {
                    this.endGame(true, 'win');
                    return;
                }
                break;
            }
        }
        
        if (!appleEaten) {
            this.snake.pop();
        }
        
        this.updateUI();
    }
    
    updateUI() {
        const finalScore = document.getElementById('final-score');
        if (finalScore) {
            finalScore.textContent = this.score;
        }
    }
    
    draw() {
        this.ctx.fillStyle = 'rgba(10, 10, 42, 0.9)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.strokeStyle = 'rgba(255, 215, 0, 0.1)';
        this.ctx.lineWidth = 1;
        for (let i = 0; i < this.tileCount; i++) {
            for (let j = 0; j < this.tileCount; j++) {
                this.ctx.strokeRect(i * this.gridSize, j * this.gridSize, this.gridSize, this.gridSize);
            }
        }
        
        this.apples.forEach(apple => {
            // Pomme dorée
            this.ctx.fillStyle = '#FFD700';
            this.ctx.beginPath();
            this.ctx.arc(
                (apple.x + 0.5) * this.gridSize,
                (apple.y + 0.5) * this.gridSize,
                this.gridSize * 0.35,
                0,
                Math.PI * 2
            );
            this.ctx.fill();
            
            this.ctx.fillStyle = 'rgba(139, 69, 19, 0.3)';
            this.ctx.beginPath();
            this.ctx.arc(
                (apple.x + 0.3) * this.gridSize,
                (apple.y + 0.3) * this.gridSize,
                this.gridSize * 0.1,
                0,
                Math.PI * 2
            );
            this.ctx.fill();
            
            this.ctx.fillStyle = '#8B4513';
            this.ctx.fillRect(
                (apple.x + 0.5) * this.gridSize - 1,
                apple.y * this.gridSize,
                2,
                this.gridSize * 0.2
            );
        });
        
        this.snake.forEach((segment, index) => {
            const alpha = 1 - (index / this.snake.length) * 0.5;
            
            if (index === 0) {
                // Tête du serpent
                this.ctx.fillStyle = `rgba(255, 215, 0, ${alpha})`;
                this.ctx.fillRect(
                    segment.x * this.gridSize,
                    segment.y * this.gridSize,
                    this.gridSize,
                    this.gridSize
                );
                
                // Yeux blancs seulement
                this.ctx.fillStyle = 'white';
                const eyeSize = this.gridSize / 4;
                
                let eyeOffsetX = 0;
                let eyeOffsetY = 0;
                
                if (this.dx === 1) {
                    eyeOffsetX = 0.6;
                    eyeOffsetY = 0.3;
                } else if (this.dx === -1) {
                    eyeOffsetX = 0.2;
                    eyeOffsetY = 0.3;
                } else if (this.dy === 1) {
                    eyeOffsetX = 0.3;
                    eyeOffsetY = 0.6;
                } else if (this.dy === -1) {
                    eyeOffsetX = 0.3;
                    eyeOffsetY = 0.2;
                }
                
                // Premier œil
                this.ctx.beginPath();
                this.ctx.arc(
                    (segment.x + eyeOffsetX) * this.gridSize + eyeSize/2,
                    (segment.y + eyeOffsetY) * this.gridSize + eyeSize/2,
                    eyeSize/2,
                    0,
                    Math.PI * 2
                );
                this.ctx.fill();
                
                // Deuxième œil
                this.ctx.beginPath();
                this.ctx.arc(
                    (segment.x + eyeOffsetX + 0.3) * this.gridSize + eyeSize/2,
                    (segment.y + eyeOffsetY) * this.gridSize + eyeSize/2,
                    eyeSize/2,
                    0,
                    Math.PI * 2
                );
                this.ctx.fill();
                
            } else {
                // Corps du serpent
                this.ctx.fillStyle = `rgba(139, 69, 19, ${alpha})`;
                this.ctx.fillRect(
                    segment.x * this.gridSize,
                    segment.y * this.gridSize,
                    this.gridSize,
                    this.gridSize
                );
                
                this.ctx.fillStyle = `rgba(255, 215, 0, ${alpha * 0.3})`;
                this.ctx.fillRect(
                    segment.x * this.gridSize + 2,
                    segment.y * this.gridSize + 2,
                    this.gridSize - 4,
                    this.gridSize - 4
                );
            }
        });
        
        this.ctx.fillStyle = 'rgba(255, 215, 0, 0.9)';
        this.ctx.font = 'bold 16px Poppins';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`Pommes: ${this.score}/10`, this.canvas.width / 2, 25);
    }
    
    endGame(isWin, reason) {
        this.gameOver = true;
        this.gameStarted = false;
        this.stopTimer();
        
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
            this.gameLoop = null;
        }
        
        // Cacher la fenêtre modale
        const gameOverElement = document.getElementById('game-over');
        if (gameOverElement) {
            gameOverElement.classList.add('hidden');
        }
        
        // Afficher les boutons directement sous le jeu
        const gameControls = document.querySelector('.game-controls');
        if (gameControls) {
            gameControls.innerHTML = `
                <button id="replay-game" class="btn btn-secondary">
                    <i class="fas fa-redo"></i> Rejouer
                </button>
                <button id="see-treasure" class="btn btn-primary">
                    <i class="fas fa-treasure-chest"></i> Découvrir le trésor
                </button>
            `;
            
            // Ajouter les écouteurs d'événements
            document.getElementById('replay-game').addEventListener('click', () => {
                this.reset();
                // S'assurer que le minuteur reste visible
                const timerContainer = document.querySelector('.timer-container');
                if (timerContainer) {
                    timerContainer.classList.remove('hidden');
                }
                this.start();
                gameControls.innerHTML = '';
            });
            
            document.getElementById('see-treasure').addEventListener('click', () => {
                if (window.goToPhase) {
                    window.goToPhase(4);
                }
            });
        }
        
        if (window.onGameComplete) {
            window.onGameComplete(this.score, isWin);
        }
    }
    
    start() {
        console.log("Démarrage du jeu Snake...");
        
        this.reset();
        
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
        }
        
        this.gameStarted = true;
        
        // Direction initiale
        this.dx = 1;
        this.dy = 0;
        this.lastKey = 'ArrowRight';
        
        // UNE seule pomme au début
        this.generateApple();
        
        this.resetTimer();
        
        // S'assurer que le minuteur est visible
        const timerContainer = document.querySelector('.timer-container');
        if (timerContainer) {
            timerContainer.classList.remove('hidden');
        }
        
        this.gameLoop = setInterval(() => {
            this.update();
            this.draw();
        }, 1000 / this.speed);
        
        console.log("Jeu Snake démarré avec succès !");
    }
}

// Initialisation globale et fonction de démarrage
let gameInstance;

function startSnakeGame() {
    console.log("Fonction startSnakeGame appelée");
    
    // Masquer l'écran de démarrage
    const startContainer = document.querySelector('.game-instructions-container');
    if (startContainer) {
        startContainer.classList.add('hidden');
    }
    
    // Afficher les contrôles mobiles
    const mobileControls = document.querySelector('.mobile-controls');
    if (mobileControls) {
        mobileControls.classList.remove('hidden');
    }
    
    // Afficher le minuteur
    const timerContainer = document.querySelector('.timer-container');
    if (timerContainer) {
        timerContainer.classList.remove('hidden');
    }
    
    // Créer ou réutiliser l'instance
    if (!gameInstance) {
        console.log("Création d'une nouvelle instance de jeu");
        gameInstance = new SnakeGame('snake-game');
    }
    
    // Démarrer le jeu
    gameInstance.start();
    
    // Activer les contrôles mobiles
    if (gameInstance && typeof gameInstance.setupMobileControls === 'function') {
        setTimeout(() => {
            gameInstance.setupMobileControls();
        }, 100);
    }
    
    console.log("Jeu prêt à jouer !");
}

// Exposer l'instance globalement
window.gameInstance = gameInstance;