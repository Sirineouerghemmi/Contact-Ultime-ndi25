// Base de données des équipes gagnantes (comparaison insensible à la casse)
const WINNING_TEAMS = {
    'pirates du code': { 
        defis: ['Défi créativité', 'Défi technique', 'Défi innovation'], 
        prize: 'Carte Illicado 15€ + Coffre au trésor numérique' 
    },
    'développeurs nocturnes': { 
        defis: ['Défi design', 'Défi accessibilité'], 
        prize: 'Carte Illicado 15€ + Clé USB pirate 64Go' 
    },
    'hackers créatifs': { 
        defis: ['Défi originalité', 'Défi UX/UI', 'Défi performance'], 
        prize: 'Carte Illicado 15€ + Livre de codes secrets premium' 
    },
    'geeks unis': { 
        defis: ['Défi collaboration', 'Défi rapidité'], 
        prize: 'Carte Illicado 15€ + Figurine collector édition limitée' 
    },
    'les mousquetaires du web': { 
        defis: ['Défi mobile', 'Défi responsive design'], 
        prize: 'Carte Illicado 15€ + Casque gaming Bluetooth' 
    },
    'byte busters': { 
        defis: ['Défi sécurité', 'Défi optimisation'], 
        prize: 'Carte Illicado 15€ + Pack stickers développeur' 
    }
};

// Configuration globale
let CONFIG = {
    currentPhase: 1,
    musicEnabled: true,
    isWinner: false,
    userData: {
        name: '',
        team: ''
    },
    gameScore: 0,
    pirateTestPassed: false,
    gamePlayed: false
};

// Éléments DOM
const phases = {
    form: document.getElementById('form-phase'),
    teasing: document.getElementById('teasing-phase'),
    game: document.getElementById('game-phase'),
    celebration: document.getElementById('celebration-phase')
};

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    createPirateBackground();
    init();
    startBackgroundConfetti();
    resetData();
});

function createPirateBackground() {
    const background = document.createElement('div');
    background.className = 'pirate-background';
    
    for (let i = 0; i < 6; i++) {
        const pirate = document.createElement('div');
        pirate.className = 'pirate-floating';
        pirate.innerHTML = '🏴‍☠️';
        background.appendChild(pirate);
    }
    
    document.body.appendChild(background);
}

function resetData() {
    CONFIG = {
        currentPhase: 1,
        musicEnabled: true,
        isWinner: false,
        userData: {
            name: '',
            team: ''
        },
        gameScore: 0,
        pirateTestPassed: false,
        gamePlayed: false
    };
    
    // Réinitialiser le formulaire
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.reset();
    }
    
    // Cacher les éléments de jeu
    document.getElementById('game-over')?.classList.add('hidden');
    document.querySelector('.mobile-controls')?.classList.add('hidden');
    document.querySelector('.game-instructions-container')?.classList.remove('hidden');
    
    // Réinitialiser le jeu
    if (window.gameInstance) {
        window.gameInstance.reset();
    }
    
    // Cacher le minuteur
    const timerContainer = document.querySelector('.timer-container');
    if (timerContainer) {
        timerContainer.classList.add('hidden');
    }
    
    // Réinitialiser les contrôles de jeu
    const gameControls = document.querySelector('.game-controls');
    if (gameControls) {
        gameControls.innerHTML = '';
    }
    
    // Cacher le résultat final
    const finalResult = document.getElementById('final-result');
    if (finalResult) {
        finalResult.classList.add('hidden');
    }
    
    // Supprimer le conteneur de progression s'il existe
    const progressContainer = document.querySelector('.progress-container');
    if (progressContainer) {
        progressContainer.remove();
    }
    
    // Réinitialiser le jeu global
    window.gameInstance = null;
}

function init() {
    // Test pirate
    setupPirateTest();
    
    // Navigation
    document.getElementById('skip-teasing').addEventListener('click', () => goToPhase(3));
    
    // Jeu
    document.getElementById('start-game-btn').addEventListener('click', startGameHandler);
    document.getElementById('continue-game').addEventListener('click', () => goToPhase(4));
    document.getElementById('retry-game').addEventListener('click', () => {
        document.getElementById('game-over').classList.add('hidden');
        if (window.gameInstance) {
            window.gameInstance.reset();
        }
        showGameStart();
    });
    
    // Bouton Quitter
    document.getElementById('share-result').addEventListener('click', quitGame);
}

function setupPirateTest() {
    const pirate = document.getElementById('pirate-character');
    const yesBtn = document.querySelector('.yes-btn');
    const noBtn = document.querySelector('.no-btn');
    const teamNameInput = document.getElementById('team-name');
    
    // Animation du pirate
    let bounceInterval = setInterval(() => {
        if (pirate) {
            pirate.style.animation = 'pirateBounce 0.5s';
            setTimeout(() => {
                pirate.style.animation = 'pirateBounce 2s infinite';
            }, 500);
        }
    }, 3000);
    
    // Message quand on entre le nom de l'équipe
    teamNameInput?.addEventListener('input', (e) => {
        if (e.target.value.length > 3) {
            showPirateMessage("Arrrgghh ! Un nouvel équipage à l'horizon : " + e.target.value + " ! 🏴‍☠️");
        }
    });
    
    // "Oui, je suis humain" -> Refus
    yesBtn?.addEventListener('click', () => {
        showTestResponse("Arrrgghh ! Seuls les pirates sont autorisés ! 🏴‍☠️");
        shakePirate();
        
        // Animation de refus
        yesBtn.classList.add('pressed');
        setTimeout(() => {
            yesBtn.classList.remove('pressed');
        }, 1000);
    });
    
    // "Non, je suis pirate !" -> Accepté et passe directement à la page 2
    noBtn?.addEventListener('click', () => {
        CONFIG.pirateTestPassed = true;
        
        // Récupérer les données du formulaire
        const name = document.getElementById('name').value;
        const teamName = document.getElementById('team-name').value;
        
        if (!teamName) {
            showTestResponse("Arrrgghh ! Il me faut un nom d'équipage d'abord !");
            return;
        }
        
        CONFIG.userData = {
            name: name,
            team: teamName
        };
        
        // Animation du bouton
        noBtn.classList.add('pressed');
        noBtn.innerHTML = '<i class="fas fa-skull-crossbones"></i> Bienvenue pirate !';
        
        showTestConfirmation("Arrrgghh ! Bienvenue à bord pirate ! 🏴‍☠️");
        
        // Passer directement à la page 2 après 1.5 secondes
        setTimeout(() => {
            goToPhase(2);
            noBtn.innerHTML = '<i class="fas fa-skull-crossbones"></i> Non, je suis pirate !';
            noBtn.classList.remove('pressed');
        }, 1500);
    });
}

function showPirateMessage(message) {
    const existing = document.querySelector('.pirate-floating-message');
    if (existing) existing.remove();
    
    const messageDiv = document.createElement('div');
    messageDiv.className = 'pirate-floating-message';
    messageDiv.innerHTML = `
        <div class="pirate-message-bubble">
            <p>${message}</p>
        </div>
    `;
    
    document.querySelector('.form-mini-container').appendChild(messageDiv);
    
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.parentNode.removeChild(messageDiv);
        }
    }, 3000);
}

function showTestConfirmation(message) {
    const existing = document.querySelector('.test-confirmation');
    if (existing) existing.remove();
    
    const confirmation = document.createElement('div');
    confirmation.className = 'test-confirmation';
    confirmation.innerHTML = `<i class="fas fa-skull-crossbones"></i> ${message}`;
    document.body.appendChild(confirmation);
    
    setTimeout(() => {
        if (confirmation.parentNode) {
            confirmation.parentNode.removeChild(confirmation);
        }
    }, 2000);
}

function showTestResponse(message) {
    const testQuestion = document.querySelector('.test-question p');
    if (testQuestion) {
        const original = testQuestion.textContent;
        testQuestion.textContent = message;
        testQuestion.style.color = '#ff6584';
        testQuestion.style.fontSize = '1rem';
        
        setTimeout(() => {
            testQuestion.textContent = original;
            testQuestion.style.color = '#FFD700';
            testQuestion.style.fontSize = '';
        }, 2000);
    }
}

// Phase 2: Teasing avec phrases qui apparaissent une par une
function startTeasingPhase() {
    const texts = [
        "Attends, attends… tu veux VRAIMENT voir ton résultat là, tout de suite ? 😏",
        "T'es sûr que ton petit cœur est prêt pour ça ? Parce que moi je sens la tension d'ici… 💓",
        "Avant de te montrer quoi que ce soit… il va falloir prouver que t'es digne ! ⚔️",
        "On va jouer à un petit jeu, okay ? Si tu gagnes, je te montre le résultat direct. Si tu perds… bah tu attends hahaha 😈 Prêt(e) ?"
    ];
    
    const container = document.getElementById('teasing-text');
    container.innerHTML = '';
    
    // Masquer le bouton au début
    const skipBtn = document.getElementById('skip-teasing');
    if (skipBtn) {
        skipBtn.style.display = 'none';
        skipBtn.style.opacity = '0';
    }
    
    texts.forEach((text, index) => {
        setTimeout(() => {
            // Créer la phrase
            const phrase = document.createElement('div');
            phrase.className = 'teasing-message';
            phrase.textContent = text;
            phrase.style.opacity = '0';
            phrase.style.transform = 'translateY(20px)';
            
            container.appendChild(phrase);
            
            // Animation d'apparition
            setTimeout(() => {
                phrase.style.transition = 'all 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
                phrase.style.opacity = '1';
                phrase.style.transform = 'translateY(0)';
                
                // Si c'est la dernière phrase, afficher le bouton "Prêt pour jouer"
                if (index === texts.length - 1) {
                    setTimeout(() => {
                        if (skipBtn) {
                            skipBtn.innerHTML = '<i class="fas fa-gamepad"></i> Prêt pour jouer !';
                            skipBtn.style.animation = 'bounceIn 1s forwards';
                            skipBtn.style.display = 'flex';
                            skipBtn.style.opacity = '1';
                        }
                    }, 800);
                }
            }, 100);
        }, index * 2500); // Intervalle entre chaque phrase
    });
}

// Phase 3: Gestion du jeu
function showGameStart() {
    const instructionsContainer = document.querySelector('.game-instructions-container');
    if (instructionsContainer) {
        instructionsContainer.classList.remove('hidden');
    }
    
    const startBtn = document.getElementById('start-game-btn');
    if (startBtn) {
        startBtn.disabled = false;
    }
}

function startGameHandler() {
    console.log("Bouton commencer cliqué !");
    
    // Masquer le bouton de démarrage
    const instructionsContainer = document.querySelector('.game-instructions-container');
    if (instructionsContainer) {
        instructionsContainer.classList.add('hidden');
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
    
    // Démarrer le jeu
    if (typeof startSnakeGame === 'function') {
        console.log("Fonction startSnakeGame trouvée");
        startSnakeGame();
    } else {
        console.error("Fonction startSnakeGame non trouvée !");
        if (!window.gameInstance) {
            console.log("Création de l'instance de jeu...");
            window.gameInstance = new SnakeGame('snake-game');
        }
        window.gameInstance.start();
    }
    
    // Marquer que le jeu a été joué
    CONFIG.gamePlayed = true;
}

function onGameComplete(finalScore, success) {
    CONFIG.gameScore = finalScore;
    
    const finalScoreSpan = document.getElementById('final-score');
    const message = document.getElementById('game-result-message');
    
    const timerContainer = document.querySelector('.timer-container');
    if (timerContainer) {
        timerContainer.classList.add('hidden');
    }
    
    if (finalScoreSpan) {
        finalScoreSpan.textContent = finalScore;
        
        if (success) {
            message.innerHTML = `Bravo ! Le serpent a mangé ses <strong>10 pommes</strong> ! 🎉`;
        } else {
            message.innerHTML = `Le serpent a mangé <strong>${finalScore} pommes</strong> avant de... se mordre la queue ? 🤔`;
        }
    }
}

// Phase 4: Célébration avec barre de progression qui triche
function startCelebrationPhase() {
    // D'abord, la barre de progression qui triche
    showCheatingProgressBar();
}

function showCheatingProgressBar() {
    // Créer l'overlay de progression
    const progressOverlay = document.createElement('div');
    progressOverlay.className = 'progress-container';
    
    progressOverlay.innerHTML = `
        <h2><i class="fas fa-map"></i> Recherche du trésor</h2>
        <div class="progress-bar">
            <div class="progress-fill" style="width: 0%;"></div>
        </div>
        <p class="progress-text">0%</p>
    `;
    document.querySelector('.celebration-container').appendChild(progressOverlay);
    
    let progress = 0;
    const progressFill = progressOverlay.querySelector('.progress-fill');
    const progressText = progressOverlay.querySelector('.progress-text');
    
    // Première progression rapide à 99%
    const interval = setInterval(() => {
        if (progress < 99) {
            progress += 5;
            progressFill.style.width = `${progress}%`;
            progressText.textContent = `${progress}%`;
        } else {
            clearInterval(interval);
            
            // Pause à 99%
            setTimeout(() => {
                // Animation de retour à 0% avec message fun
                progress = 0;
                progressFill.style.transition = 'width 1s ease-in-out';
                progressFill.style.width = '0%';
                progressText.textContent = 'Attends... un trésor pirate, ça se mérite ! 😈';
                progressText.style.color = '#FFD700';
                progressText.style.fontWeight = 'bold';
                progressText.style.fontSize = '1.1rem';
                
                // Deuxième progression plus rapide
                setTimeout(() => {
                    progressFill.style.transition = 'width 0.3s linear';
                    const secondInterval = setInterval(() => {
                        if (progress < 100) {
                            progress += 25;
                            if (progress > 100) progress = 100;
                            progressFill.style.width = `${progress}%`;
                            progressText.textContent = `${progress}%`;
                            progressText.style.color = '';
                            progressText.style.fontSize = '';
                            
                            if (progress === 100) {
                                clearInterval(secondInterval);
                                setTimeout(() => {
                                    progressOverlay.remove();
                                    showFinalResult();
                                }, 500);
                            }
                        }
                    }, 100); // Plus rapide
                }, 2000);
            }, 1500);
        }
    }, 200);
}

function showFinalResult() {
    const teamName = CONFIG.userData.team || 'Équipage sans nom';
    const teamNameLower = teamName.toLowerCase().trim();
    const isWinner = WINNING_TEAMS.hasOwnProperty(teamNameLower);
    CONFIG.isWinner = isWinner;
    
    // Jouer un son selon le résultat
    playResultSound(isWinner);
    
    // Afficher le résultat
    const resultCard = document.getElementById('result-card');
    const teamResult = document.getElementById('team-result-display');
    const prizeDisplay = document.getElementById('prize-display');
    const pirateText = document.getElementById('pirate-text');
    const resultTitle = document.getElementById('result-title');
    
    if (isWinner) {
        const teamData = WINNING_TEAMS[teamNameLower];
        
        resultTitle.textContent = "🏆 TRÉSOR DÉROBÉ ! 🏆";
        resultTitle.style.color = '#FFD700';
        
        teamResult.innerHTML = `
            <div class="team-name">Équipage : <strong>${teamName}</strong></div>
            <div class="result-status">Statut : <span class="won">GAGNANT !</span></div>
        `;
        
        prizeDisplay.innerHTML = `
            <div class="prize-header">
                <i class="fas fa-trophy prize-icon"></i>
                <h3>BUTIN CONQUIS :</h3>
            </div>
            <div class="defis-list">
                <h4>Défis piratés avec succès :</h4>
                <ul>
                    ${teamData.defis.map(defi => `<li><i class="fas fa-check-circle"></i> ${defi}</li>`).join('')}
                </ul>
            </div>
            <div class="prize-details">
                <h4>Trésor obtenu :</h4>
                <div class="treasure">💰 ${teamData.prize}</div>
            </div>
        `;
        
        pirateText.innerHTML = `
            "ARGHHH ! Impossible ! Tu as réussi à me voler mon trésor ! 🏴‍☠️<br>
            Mais... je dois admettre, tu es un vrai pirate ! Prends ce butin, matelot !<br>
            <span style="font-size:0.9em;color:#8B4513">(Bon OK, t'as gagné... mais la prochaine fois je serai plus malin !)</span>"
        `;
        
    } else {
        resultTitle.textContent = "😈 TRÉSOR GARDÉ ! 😈";
        resultTitle.style.color = '#8B4513';
        
        teamResult.innerHTML = `
            <div class="team-name">Équipage : <strong>${teamName}</strong></div>
            <div class="result-status">Statut : <span class="lost">PIRATÉ !</span></div>
        `;
        
        prizeDisplay.innerHTML = `
            <div class="no-treasure">
                <h4>❌ TRÉSOR NON DÉROBÉ</h4>
                <p>Ton équipage n'est pas dans la liste des pirates légendaires...</p>
                <p>Mais ne t'inquiète pas, l'aventure était incroyable !</p>
                <div class="pirate-laugh">😂😂😂</div>
            </div>
        `;
        
        pirateText.innerHTML = `
            "HAHAHA ! Mon trésor reste en sécurité ! 😈<br>
            Ton équipage '${teamName}' n'est pas assez pirate pour moi !<br>
            Reviens plus fort, moussaillon ! (Mais bravo pour l'essai ! 👏)"
        `;
    }
    
    // Afficher le résultat final
    document.getElementById('final-result').classList.remove('hidden');
    
    // Lancer les confettis si gagnant
    if (isWinner && typeof confetti === 'function') {
        startCelebrationConfetti();
    }
}

function playResultSound(isWinner) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        
        if (isWinner) {
            // Son de victoire
            const duration = 4;
            const notes = [523.25, 659.25, 783.99, 1046.50];
            
            notes.forEach((frequency, index) => {
                setTimeout(() => {
                    const oscillator = audioContext.createOscillator();
                    const gainNode = audioContext.createGain();
                    
                    oscillator.connect(gainNode);
                    gainNode.connect(audioContext.destination);
                    
                    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
                    
                    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.8);
                    
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.8);
                }, index * 800);
            });
            
        } else {
            // Son de rire de pirate
            const laughCount = 4;
            for (let i = 0; i < laughCount; i++) {
                setTimeout(() => {
                    const oscillator = audioContext.createOscillator();
                    const gainNode = audioContext.createGain();
                    
                    oscillator.connect(gainNode);
                    gainNode.connect(audioContext.destination);
                    
                    oscillator.type = 'sawtooth';
                    oscillator.frequency.setValueAtTime(200 + i * 30, audioContext.currentTime);
                    
                    gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
                    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
                    
                    oscillator.start(audioContext.currentTime);
                    oscillator.stop(audioContext.currentTime + 0.5);
                }, i * 800);
            }
        }
    } catch (e) {
        console.log("Audio non supporté");
    }
}

// Navigation entre phases
function goToPhase(phaseNumber) {
    const currentPhase = document.querySelector('.phase.active');
    if (currentPhase) {
        currentPhase.classList.add('exit');
        setTimeout(() => {
            currentPhase.classList.remove('active', 'exit');
            showPhase(phaseNumber);
        }, 300);
    } else {
        showPhase(phaseNumber);
    }
}

function showPhase(phaseNumber) {
    Object.values(phases).forEach(phase => {
        if (phase) {
            phase.classList.remove('active');
        }
    });
    
    let phaseElement;
    switch(phaseNumber) {
        case 1:
            phaseElement = phases.form;
            // Réinitialiser complètement les données
            resetData();
            break;
        case 2:
            phaseElement = phases.teasing;
            setTimeout(() => startTeasingPhase(), 100);
            break;
        case 3:
            phaseElement = phases.game;
            showGameStart();
            document.getElementById('game-over')?.classList.add('hidden');
            document.querySelector('.mobile-controls')?.classList.add('hidden');
            const timerContainer = document.querySelector('.timer-container');
            if (timerContainer) {
                timerContainer.classList.add('hidden');
            }
            break;
        case 4:
            phaseElement = phases.celebration;
            setTimeout(() => startCelebrationPhase(), 100);
            break;
    }
    
    if (phaseElement) {
        setTimeout(() => {
            phaseElement.classList.add('active');
        }, 10);
    }
    
    CONFIG.currentPhase = phaseNumber;
}

// Fonction Quitter - Retour à la page initiale et actualisation
function quitGame() {
    // Afficher un message de confirmation
    showTestConfirmation("Retour à l'aventure ! 🏴‍☠️");
    
    // Retour à la phase 1 après un court délai
    setTimeout(() => {
        // Retour à la phase 1
        goToPhase(1);
        
        // Réinitialiser complètement toutes les données
        resetAllData();
    }, 1000);
}

// Réinitialiser toutes les données
function resetAllData() {
    // Réinitialiser la configuration
    CONFIG = {
        currentPhase: 1,
        musicEnabled: true,
        isWinner: false,
        userData: {
            name: '',
            team: ''
        },
        gameScore: 0,
        pirateTestPassed: false,
        gamePlayed: false
    };
    
    // Réinitialiser le formulaire
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.reset();
    }
    
    // Réinitialiser le jeu
    if (window.gameInstance) {
        window.gameInstance.reset();
        window.gameInstance = null;
    }
    
    // Cacher tous les éléments
    document.getElementById('game-over')?.classList.add('hidden');
    document.querySelector('.mobile-controls')?.classList.add('hidden');
    document.querySelector('.timer-container')?.classList.add('hidden');
    document.getElementById('final-result')?.classList.add('hidden');
    
    // Réinitialiser le conteneur de progression
    const progressContainer = document.querySelector('.progress-container');
    if (progressContainer) {
        progressContainer.remove();
    }
    
    // Réinitialiser les contrôles de jeu
    const gameControls = document.querySelector('.game-controls');
    if (gameControls) {
        gameControls.innerHTML = '';
    }
    
    // Réinitialiser le texte de teasing
    const teasingText = document.getElementById('teasing-text');
    if (teasingText) {
        teasingText.innerHTML = '';
    }
    
    // Réinitialiser le bouton skip
    const skipBtn = document.getElementById('skip-teasing');
    if (skipBtn) {
        skipBtn.style.display = 'none';
    }
}

// Exposer les fonctions globales
window.onGameComplete = onGameComplete;
window.goToPhase = goToPhase;
window.CONFIG = CONFIG;
window.WINNING_TEAMS = WINNING_TEAMS;

// CSS additionnel dynamique
const dynamicCSS = `
@keyframes formShrink {
    to { transform: scale(0.95); opacity: 0.9; }
}

@keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-10px); }
    75% { transform: translateX(10px); }
}

@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}

.pressed {
    transform: scale(0.95) !important;
    opacity: 0.8 !important;
}

.exit {
    opacity: 0;
    transform: translateY(-20px);
    transition: var(--transition-smooth);
}

/* Contrôles pour mobile */
@media (max-width: 768px) {
    .game-controls {
        flex-direction: row !important;
        flex-wrap: wrap;
        justify-content: center;
    }
    
    .game-controls .btn {
        min-width: 140px;
        margin: 5px;
    }
}

@media (max-width: 480px) {
    .game-controls .btn {
        min-width: 130px;
        padding: 10px 15px;
        font-size: 0.85rem;
    }
    
    .result-actions .btn {
        min-width: 130px;
        padding: 10px 15px;
        font-size: 0.85rem;
    }
}
`;

// Injecter le CSS
document.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style');
    style.textContent = dynamicCSS;
    document.head.appendChild(style);
});

// Confettis
function startBackgroundConfetti() {
    setInterval(() => {
        if (Math.random() > 0.7 && typeof confetti === 'function') {
            confetti({
                particleCount: 20,
                spread: 50,
                origin: { y: 0 },
                colors: ['#8B4513', '#FFD700', '#B22222']
            });
        }
    }, 5000);
}

function startCelebrationConfetti() {
    const duration = 10 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 25, spread: 360, ticks: 60, zIndex: 0 };
    
    function randomInRange(min, max) {
        return Math.random() * (max - min) + min;
    }
    
    const interval = setInterval(function() {
        const timeLeft = animationEnd - Date.now();
        
        if (timeLeft <= 0) {
            return clearInterval(interval);
        }
        
        const particleCount = 40 * (timeLeft / duration);
        
        confetti({
            ...defaults,
            particleCount,
            origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
        });
        confetti({
            ...defaults,
            particleCount,
            origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
        });
    }, 250);
}

// Fonctions utilitaires
function shakePirate() {
    const pirate = document.getElementById('pirate-character');
    if (pirate) {
        pirate.style.animation = 'none';
        setTimeout(() => {
            pirate.style.animation = 'shake 0.5s';
            setTimeout(() => {
                pirate.style.animation = 'pirateBounce 2s infinite';
            }, 500);
        }, 10);
    }
}