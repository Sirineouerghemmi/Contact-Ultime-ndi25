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
        this.speed = 10; // Augmenté pour plus de fluidité
        this.targetRomans = 10; // Changé de 10 à 10 (déjà bon)
        
        // Minuteur
        this.timerDuration = 5000; 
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
        this.romans = [];
        // Générer 10 Romains au lieu d'1
        for (let i = 0; i < this.targetRomans; i++) {
            this.generateRoman();
        }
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
    
    generateRoman() {
        let roman;
        let onSnake;
        let attempts = 0;
        const maxAttempts = 100;
        
        do {
            onSnake = false;
            roman = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
            
            // Vérifier si le Romain est sur le serpent
            for (let segment of this.snake) {
                if (segment.x === roman.x && segment.y === roman.y) {
                    onSnake = true;
                    break;
                }
            }
            
            // Vérifier si le Romain est sur un autre Romain
            for (let existingRoman of this.romans) {
                if (existingRoman.x === roman.x && existingRoman.y === roman.y) {
                    onSnake = true;
                    break;
                }
            }
            
            attempts++;
            if (attempts > maxAttempts) {
                // Position de secours
                roman = {
                    x: Math.min(this.tileCount - 1, Math.floor(Math.random() * this.tileCount)),
                    y: Math.min(this.tileCount - 1, Math.floor(Math.random() * this.tileCount))
                };
                break;
            }
            
        } while (onSnake);
        
        this.romans.push(roman);
        return roman;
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
                btn.style.backgroundColor = 'rgba(212, 175, 55, 0.5)';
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
                btn.style.backgroundColor = 'rgba(212, 175, 55, 0.5)';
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
                timerElement.style.color = '#D4AF37';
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
                timerBar.style.background = 'linear-gradient(90deg, #FFA500, #D4AF37)';
                timerBar.style.animation = '';
            } else {
                timerBar.style.background = 'linear-gradient(90deg, #D4AF37, #1E3A8A)';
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
        
        // Téléportation intelligente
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
        
        let romanDefeated = false;
        for (let i = this.romans.length - 1; i >= 0; i--) {
            const roman = this.romans[i];
            if (head.x === roman.x && head.y === roman.y) {
                this.romans.splice(i, 1);
                this.score++;
                romanDefeated = true;
                
                // Vérifier si on a gagné
                if (this.score >= this.targetRomans) {
                    this.endGame(true, 'win');
                    return;
                }
                
                this.resetTimer();
                if (this.gameStarted) {
                    this.startTimer();
                }
                break;
            }
        }
        
        if (!romanDefeated) {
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
        // Fond du jeu
        this.ctx.fillStyle = 'rgba(10, 42, 68, 0.9)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Grille
        this.ctx.strokeStyle = 'rgba(212, 175, 55, 0.1)';
        this.ctx.lineWidth = 1;
        for (let i = 0; i < this.tileCount; i++) {
            for (let j = 0; j < this.tileCount; j++) {
                this.ctx.strokeRect(i * this.gridSize, j * this.gridSize, this.gridSize, this.gridSize);
            }
        }
        
        // Romains (tous les 10)
        this.romans.forEach(roman => {
            // Corps du Romain
            this.ctx.fillStyle = '#B22222';
            this.ctx.beginPath();
            this.ctx.arc(
                (roman.x + 0.5) * this.gridSize,
                (roman.y + 0.5) * this.gridSize,
                this.gridSize * 0.4,
                0,
                Math.PI * 2
            );
            this.ctx.fill();
            
            // Casque romain
            this.ctx.fillStyle = '#D4AF37';
            this.ctx.beginPath();
            this.ctx.arc(
                (roman.x + 0.5) * this.gridSize,
                (roman.y + 0.5) * this.gridSize,
                this.gridSize * 0.2,
                0,
                Math.PI * 2
            );
            this.ctx.fill();
            
            // Crête du casque
            this.ctx.fillStyle = '#B22222';
            this.ctx.fillRect(
                (roman.x + 0.5) * this.gridSize - 1,
                (roman.y + 0.3) * this.gridSize - 5,
                2,
                this.gridSize * 0.3
            );
            
            // Reflet
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            this.ctx.beginPath();
            this.ctx.arc(
                (roman.x + 0.3) * this.gridSize,
                (roman.y + 0.3) * this.gridSize,
                this.gridSize * 0.1,
                0,
                Math.PI * 2
            );
            this.ctx.fill();
            
            // Épée
            this.ctx.fillStyle = '#8B4513';
            this.ctx.fillRect(
                (roman.x + 0.7) * this.gridSize,
                (roman.y + 0.5) * this.gridSize,
                this.gridSize * 0.2,
                2
            );
        });
        
        // Serpent (Astérix)
        this.snake.forEach((segment, index) => {
            const alpha = 1 - (index / this.snake.length) * 0.5;
            
            if (index === 0) {
                // Tête du serpent
                this.ctx.fillStyle = `rgba(212, 175, 55, ${alpha})`;
                this.ctx.fillRect(
                    segment.x * this.gridSize,
                    segment.y * this.gridSize,
                    this.gridSize,
                    this.gridSize
                );
                
                // Casque gaulois
                this.ctx.fillStyle = `rgba(30, 58, 138, ${alpha})`;
                this.ctx.fillRect(
                    segment.x * this.gridSize,
                    segment.y * this.gridSize,
                    this.gridSize,
                    this.gridSize * 0.3
                );
                
                // Ailes du casque
                this.ctx.fillStyle = `rgba(178, 34, 34, ${alpha})`;
                this.ctx.beginPath();
                this.ctx.arc(
                    segment.x * this.gridSize + this.gridSize * 0.25,
                    segment.y * this.gridSize + this.gridSize * 0.15,
                    this.gridSize * 0.15,
                    0,
                    Math.PI * 2
                );
                this.ctx.fill();
                
                this.ctx.beginPath();
                this.ctx.arc(
                    segment.x * this.gridSize + this.gridSize * 0.75,
                    segment.y * this.gridSize + this.gridSize * 0.15,
                    this.gridSize * 0.15,
                    0,
                    Math.PI * 2
                );
                this.ctx.fill();
                
                // Yeux
                this.ctx.fillStyle = 'white';
                const eyeSize = this.gridSize / 4;
                
                let eyeOffsetX = 0;
                let eyeOffsetY = 0;
                
                if (this.dx === 1) {
                    eyeOffsetX = 0.6;
                    eyeOffsetY = 0.6;
                } else if (this.dx === -1) {
                    eyeOffsetX = 0.2;
                    eyeOffsetY = 0.6;
                } else if (this.dy === 1) {
                    eyeOffsetX = 0.3;
                    eyeOffsetY = 0.7;
                } else if (this.dy === -1) {
                    eyeOffsetX = 0.3;
                    eyeOffsetY = 0.5;
                }
                
                // Premier œil
                this.ctx.beginPath();
                this.ctx.arc(
                    (segment.x + eyeOffsetX) * this.gridSize,
                    (segment.y + eyeOffsetY) * this.gridSize,
                    eyeSize/2,
                    0,
                    Math.PI * 2
                );
                this.ctx.fill();
                
                // Deuxième œil
                this.ctx.beginPath();
                this.ctx.arc(
                    (segment.x + eyeOffsetX + 0.4) * this.gridSize,
                    (segment.y + eyeOffsetY) * this.gridSize,
                    eyeSize/2,
                    0,
                    Math.PI * 2
                );
                this.ctx.fill();
                
                // Pupilles
                this.ctx.fillStyle = '#1E3A8A';
                this.ctx.beginPath();
                this.ctx.arc(
                    (segment.x + eyeOffsetX + 0.1) * this.gridSize,
                    (segment.y + eyeOffsetY) * this.gridSize,
                    eyeSize/4,
                    0,
                    Math.PI * 2
                );
                this.ctx.fill();
                
                this.ctx.beginPath();
                this.ctx.arc(
                    (segment.x + eyeOffsetX + 0.5) * this.gridSize,
                    (segment.y + eyeOffsetY) * this.gridSize,
                    eyeSize/4,
                    0,
                    Math.PI * 2
                );
                this.ctx.fill();
                
            } else {
                // Corps du serpent
                this.ctx.fillStyle = `rgba(30, 58, 138, ${alpha})`;
                this.ctx.fillRect(
                    segment.x * this.gridSize,
                    segment.y * this.gridSize,
                    this.gridSize,
                    this.gridSize
                );
                
                // Détails sur le corps
                this.ctx.fillStyle = `rgba(212, 175, 55, ${alpha * 0.5})`;
                this.ctx.fillRect(
                    segment.x * this.gridSize + 2,
                    segment.y * this.gridSize + 2,
                    this.gridSize - 4,
                    this.gridSize - 4
                );
            }
        });
        
        // Affichage du score
        this.ctx.fillStyle = 'rgba(212, 175, 55, 0.9)';
        this.ctx.font = 'bold 16px Poppins';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(`Romains: ${this.score}/10`, this.canvas.width / 2, 25);
    }
    
    endGame(isWin, reason) {
        this.gameOver = true;
        this.gameStarted = false;
        this.stopTimer();
        
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
            this.gameLoop = null;
        }
        
        // Afficher les boutons directement sous le jeu
        const gameControls = document.querySelector('.game-controls');
        if (gameControls) {
            gameControls.innerHTML = `
                <button id="replay-game" class="btn btn-secondary">
                    <i class="fas fa-redo"></i> Rejouer
                </button>
                <button id="see-treasure" class="btn btn-primary">
                    <i class="fas fa-treasure-chest"></i> Voir le butin
                </button>
            `;
            
            // Ajouter les écouteurs d'événements
            document.getElementById('replay-game').addEventListener('click', () => {
                this.reset();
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
        this.reset();
        
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
        }
        
        this.gameStarted = true;
        
        // Direction initiale
        this.dx = 1;
        this.dy = 0;
        this.lastKey = 'ArrowRight';
        
        // 10 Romains au début
        for (let i = 0; i < this.targetRomans; i++) {
            this.generateRoman();
        }
        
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
    }
}

// Initialisation globale et fonction de démarrage
let gameInstance;

function startSnakeGame() {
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
}

// Exposer l'instance globalement
window.gameInstance = gameInstance;