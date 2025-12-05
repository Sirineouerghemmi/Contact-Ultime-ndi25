// Base de données statique des villages gagnants (NIRD)
const WINNING_TEAMS = {
    'lutèce': { 
        defis: ['Défi créativité', 'Défi technique', 'Défi innovation'], 
        prize: 'Carte cadeau 15€ + Coffre numérique gaulois' 
    },
    'armorique': { 
        defis: ['Défi design', 'Défi accessibilité'], 
        prize: 'Carte cadeau 15€ + Clé USB gauloise 64Go' 
    },
    'aquarium': { 
        defis: ['Défi originalité', 'Défi UX/UI', 'Défi performance'], 
        prize: 'Carte cadeau 15€ + Livre des savoirs gaulois' 
    },
    'gergovie': { 
        defis: ['Défi collaboration', 'Défi rapidité'], 
        prize: 'Carte cadeau 15€ + Figurine collector édition limitée' 
    },
    'alesia': { 
        defis: ['Défi mobile', 'Défi responsive design'], 
        prize: 'Carte cadeau 15€ + Casque de chef gaulois' 
    },
    'carnutes': { 
        defis: ['Défi sécurité', 'Défi optimisation'], 
        prize: 'Carte cadeau 15€ + Pack stickers résistance' 
    }
};

// Configuration globale
let CONFIG = {
    currentPhase: 1,
    musicEnabled: true,
    isWinner: false,
    userData: {
        name: '',
        email: '',
        team: '',
        message: ''
    },
    gameScore: 0,
    gauloisTestPassed: false,
    gamePlayed: false,
    formSubmitted: false
};

// Éléments DOM
const phases = {
    form: document.getElementById('form-phase'),
    teasing: document.getElementById('teasing-phase'),
    game: document.getElementById('game-phase'),
    celebration: document.getElementById('celebration-phase')
};

// Stockage des données avant rafraîchissement
let PRE_REFRESH_DATA = null;

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    // Vérifier si on vient d'un rafraîchissement
    const isRefreshed = performance.navigation.type === 1;
    
    if (isRefreshed && sessionStorage.getItem('formData')) {
        // Réinitialiser complètement après rafraîchissement
        sessionStorage.removeItem('formData');
        sessionStorage.removeItem('gauloisTestPassed');
        sessionStorage.removeItem('gameData');
    }
    
    createGauloisBackground();
    init();
    startBackgroundConfetti();
    resetData();
});

function createGauloisBackground() {
    const background = document.createElement('div');
    background.className = 'pirate-background';
    
    const symbols = ['🛡️', '⚔️', '🏺', '🌳', '🐗', '🧙‍♂️'];
    
    for (let i = 0; i < 6; i++) {
        const symbol = document.createElement('div');
        symbol.className = 'pirate-floating';
        symbol.innerHTML = symbols[i];
        symbol.style.fontSize = '2.5rem';
        symbol.style.opacity = '0.08';
        background.appendChild(symbol);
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
            email: '',
            team: '',
            message: ''
        },
        gameScore: 0,
        gauloisTestPassed: false,
        gamePlayed: false,
        formSubmitted: false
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
    console.log("Initialisation...");
    
    // Test gaulois
    setupGauloisTest();
    
    // Navigation
    const skipBtn = document.getElementById('skip-teasing');
    if (skipBtn) {
        skipBtn.addEventListener('click', () => goToPhase(3));
    }
    
    // Jeu
    const startBtn = document.getElementById('start-game-btn');
    if (startBtn) {
        startBtn.addEventListener('click', startGameHandler);
    }
    
    const continueBtn = document.getElementById('continue-game');
    if (continueBtn) {
        continueBtn.addEventListener('click', () => goToPhase(4));
    }
    
    const retryBtn = document.getElementById('retry-game');
    if (retryBtn) {
        retryBtn.addEventListener('click', () => {
            document.getElementById('game-over').classList.add('hidden');
            if (window.gameInstance) {
                window.gameInstance.reset();
            }
            showGameStart();
        });
    }
    
    // Bouton Retour
    const shareBtn = document.getElementById('share-result');
    if (shareBtn) {
        shareBtn.addEventListener('click', quitGame);
    }
    
    console.log("Initialisation terminée");
}

function setupGauloisTest() {
    console.log("Setup du test gaulois...");
    
    const yesBtn = document.querySelector('.yes-btn');
    const noBtn = document.querySelector('.no-btn');
    
    // "Je suis Romain !" -> Refus
    if (yesBtn) {
        yesBtn.addEventListener('click', () => {
            console.log("Bouton 'Je suis Romain' cliqué");
            showTestResponse("Par Bélénos ! Les Romains ne sont pas les bienvenus ici ! ⚔️");
            shakePotion();
            
            yesBtn.classList.add('pressed');
            setTimeout(() => {
                yesBtn.classList.remove('pressed');
            }, 1000);
        });
    }
    
    // "Je suis Gaulois !" -> Accepté + ENVOI AUTOMATIQUE
    if (noBtn) {
        noBtn.addEventListener('click', () => {
            console.log("Bouton 'Je suis Gaulois' cliqué");
            
            const name = document.getElementById('name').value;
            const teamName = document.getElementById('team-name').value;
            const email = document.getElementById('email').value;
            const message = document.getElementById('message').value;
            
            if (!teamName) {
                showTestResponse("Par Toutatis ! Il me faut un nom de village d'abord !");
                return;
            }
            
            if (!name || !email || !message) {
                showTestResponse("Par Toutatis ! Remplis tous les champs du parchemin !");
                return;
            }
            
            CONFIG.gauloisTestPassed = true;
            CONFIG.userData = {
                name: name,
                email: email,
                team: teamName,
                message: message
            };
            
            // Animation du bouton
            noBtn.classList.add('pressed');
            noBtn.innerHTML = '<i class="fas fa-dragon"></i> Envoi en cours...';
            noBtn.disabled = true;
            
            // Envoyer automatiquement le formulaire via API
            submitFormToAPI();
        });
    }
    
    console.log("Test gaulois configuré");
}

async function submitFormToAPI() {
    if (CONFIG.formSubmitted) return;
    
    console.log("Envoi du formulaire...");
    
    // Simulation d'envoi réussi
    setTimeout(() => {
        console.log("Formulaire envoyé avec succès (simulation) !");
        CONFIG.formSubmitted = true;
        
        showTestConfirmation("Par Toutatis ! Le parchemin est envoyé ! 🧙‍♂️");
        
        const noBtn = document.querySelector('.no-btn');
        if (noBtn) {
            noBtn.innerHTML = '<i class="fas fa-dragon"></i> Bienvenue Gaulois !';
            noBtn.classList.remove('pressed');
            noBtn.disabled = false;
        }
        
        setTimeout(() => {
            goToPhase(2);
            if (noBtn) {
                noBtn.innerHTML = '<i class="fas fa-dragon"></i> Je suis Gaulois !';
            }
        }, 1500);
    }, 1000);
}

function showTestConfirmation(message) {
    const existing = document.querySelector('.test-confirmation');
    if (existing) existing.remove();
    
    const confirmation = document.createElement('div');
    confirmation.className = 'test-confirmation';
    confirmation.innerHTML = `<i class="fas fa-dragon"></i> ${message}`;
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
        testQuestion.style.color = '#B22222';
        testQuestion.style.fontSize = '1rem';
        
        setTimeout(() => {
            testQuestion.textContent = original;
            testQuestion.style.color = '#D4AF37';
            testQuestion.style.fontSize = '';
        }, 2000);
    }
}

function shakePotion() {
    const potion = document.querySelector('.potion-container');
    if (potion) {
        potion.style.animation = 'none';
        setTimeout(() => {
            potion.style.animation = 'shake 0.5s';
            setTimeout(() => {
                potion.style.animation = 'potionFloat 3s infinite ease-in-out';
            }, 500);
        }, 10);
    }
}

// Phase 2: Teasing avec phrases affichées lettre par lettre (VERSION 3)
function startTeasingPhase() {
    const texts = [
        "Holà ! Ton village résiste aux Big Tech ? 😏",
        "Même Obélix prendrait une double dose de potion ! 💫",
        "Prouve que tu es un vrai irréductible. ⚔️",
        "Gagne mon défi… et les secrets seront à toi ! 🐗🔥"
    ];
    
    const container = document.getElementById('teasing-text');
    const skipBtn = document.getElementById('skip-teasing');
    
    if (!container) return;
    
    container.innerHTML = '';
    
    // Masquer le bouton
    if (skipBtn) {
        skipBtn.style.display = 'none';
        skipBtn.style.opacity = '0';
    }
    
    // Sons (optionnels - commentés car pas de fichiers audio)
    // const typeSound = new Audio('typewriter-key.mp3');
    // const spaceSound = new Audio('typewriter-space.mp3');
    // const returnSound = new Audio('typewriter-return.mp3');
    
    // Fonction pour jouer un son de frappe (optionnel)
    function playTypeSound(char) {
        if (!CONFIG.musicEnabled) return;
        
        // À décommenter si vous avez des fichiers audio
        /*
        try {
            if (char === ' ') {
                spaceSound.currentTime = 0;
                spaceSound.play().catch(e => console.log("Son espace ignoré"));
            } else {
                typeSound.currentTime = 0;
                typeSound.volume = 0.3;
                typeSound.play().catch(e => console.log("Son frappe ignoré"));
            }
        } catch (e) {
            // Silencieux en cas d'erreur
        }
        */
    }
    
    // Fonction d'affichage lettre par lettre
    async function typeText(element, text) {
        return new Promise((resolve) => {
            let i = 0;
            element.innerHTML = '';
            
            function typeNext() {
                if (i < text.length) {
                    const char = text.charAt(i);
                    
                    // Ajouter le caractère
                    element.innerHTML += char;
                    
                    // Jouer le son approprié (optionnel)
                    if (Math.random() > 0.3) { // 70% du temps pour éviter la surcharge
                        playTypeSound(char);
                    }
                    
                    i++;
                    
                    // Délai variable pour effet naturel
                    let delay = 50; // Base
                    if (char === ' ') delay = 30;
                    if (char === '.' || char === '!' || char === '?') delay = 200;
                    if (char === '…') delay = 100;
                    if (char === ',' || char === ';') delay = 150;
                    
                    // Variabilité aléatoire
                    delay += Math.random() * 20 - 10;
                    
                    setTimeout(typeNext, delay);
                } else {
                    // Son de fin de ligne (optionnel)
                    /*
                    if (CONFIG.musicEnabled) {
                        returnSound.currentTime = 0;
                        returnSound.play().catch(() => {});
                    }
                    */
                    resolve();
                }
            }
            
            typeNext();
        });
    }
    
    // Afficher les phrases en séquence
    async function displayTexts() {
        for (let i = 0; i < texts.length; i++) {
            // Créer le conteneur
            const phraseDiv = document.createElement('div');
            phraseDiv.className = 'teasing-message';
            phraseDiv.style.opacity = '0';
            phraseDiv.style.transform = 'translateY(15px)';
            phraseDiv.style.marginBottom = '15px';
            
            container.appendChild(phraseDiv);
            
            // Animation d'entrée
            setTimeout(() => {
                phraseDiv.style.transition = 'all 0.4s ease';
                phraseDiv.style.opacity = '1';
                phraseDiv.style.transform = 'translateY(0)';
            }, 100);
            
            // Attendre un peu
            await new Promise(r => setTimeout(r, 300));
            
            // Afficher le texte lettre par lettre
            await typeText(phraseDiv, texts[i]);
            
            // Pause entre les phrases
            await new Promise(r => setTimeout(r, 800));
            
            // Dernière phrase ? Afficher bouton
            if (i === texts.length - 1) {
                setTimeout(() => {
                    if (skipBtn) {
                        skipBtn.innerHTML = '<i class="fas fa-shield"></i> C\'est parti !';
                        skipBtn.style.animation = 'bounceIn 0.8s forwards';
                        skipBtn.style.display = 'flex';
                        skipBtn.style.opacity = '1';
                        
                        // Animation supplémentaire
                        skipBtn.style.transform = 'scale(1)';
                        skipBtn.addEventListener('mouseenter', () => {
                            skipBtn.style.transform = 'scale(1.05)';
                        });
                        skipBtn.addEventListener('mouseleave', () => {
                            skipBtn.style.transform = 'scale(1)';
                        });
                    }
                }, 500);
            }
        }
    }
    
    // Démarrer l'affichage
    displayTexts();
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
            message.innerHTML = `Bravo ! Le village a affronté <strong>10 Romains</strong> avec succès ! 🎉`;
        } else {
            message.innerHTML = `Le village a affronté <strong>${finalScore} Romains</strong> avant la retraite stratégique ! ⚔️`;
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
        <h2><i class="fas fa-map"></i> Recherche du trésor Gaulois</h2>
        <div class="progress-bar">
            <div class="progress-fill" style="width: 0%;"></div>
        </div>
        <p class="progress-text">0%</p>
    `;
    
    const celebrationContainer = document.querySelector('.celebration-container');
    if (celebrationContainer) {
        celebrationContainer.appendChild(progressOverlay);
    }
    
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
                progressText.textContent = 'Attends... un trésor gaulois, ça se mérite ! ⚔️';
                progressText.style.color = '#D4AF37';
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

async function showFinalResult() {
    const teamName = CONFIG.userData.team || 'Village sans nom';
    const teamNameLower = teamName.toLowerCase().trim();
    
    // Utiliser la base de données locale directement
    const isWinner = WINNING_TEAMS.hasOwnProperty(teamNameLower);
    const teamData = isWinner ? WINNING_TEAMS[teamNameLower] : null;
    CONFIG.isWinner = isWinner;
    
    // Afficher le résultat
    const teamResult = document.getElementById('team-result-display');
    const prizeDisplay = document.getElementById('prize-display');
    const pirateText = document.getElementById('pirate-text');
    const resultTitle = document.getElementById('result-title');
    
    if (!teamResult || !prizeDisplay || !pirateText || !resultTitle) return;
    
    if (isWinner && teamData) {
        resultTitle.textContent = "🏆 VILLAGE VICTORIEUX ! 🏆";
        resultTitle.style.color = '#D4AF37';
        
        teamResult.innerHTML = `
            <div class="team-name">Village : <strong>${teamName}</strong></div>
            <div class="result-status">Statut : <span class="won">RÉSISTANT !</span></div>
        `;
        
        prizeDisplay.innerHTML = `
            <div class="prize-header">
                <i class="fas fa-trophy prize-icon"></i>
                <h3>BUTIN DE RÉSISTANCE :</h3>
            </div>
            <div class="defis-list">
                <h4>Défis relevés avec succès :</h4>
                <ul>
                    ${teamData.defis.map(defi => `<li><i class="fas fa-check-circle"></i> ${defi}</li>`).join('')}
                </ul>
            </div>
            <div class="prize-details">
                <h4>Trésor obtenu :</h4>
                <div class="treasure">🛡️ ${teamData.prize}</div>
            </div>
        `;
        
        pirateText.innerHTML = `
            "Par Toutatis ! Ton village a résisté aux Romains du numérique ! 🧙‍♂️<br>
            Voici ta récompense pour ta bravoure !<br>
            <span style="font-size:0.9em;color:#1E3A8A">(Continue à résister, Gaulois !)</span>"
        `;
        
    } else {
        resultTitle.textContent = "⚔️ RÉSISTANCE CONTINUE ! ⚔️";
        resultTitle.style.color = '#B22222';
        
        teamResult.innerHTML = `
            <div class="team-name">Village : <strong>${teamName}</strong></div>
            <div class="result-status">Statut : <span class="lost">EN TRAINING !</span></div>
        `;
        
        prizeDisplay.innerHTML = `
            <div class="no-treasure">
                <h4>🛡️ CONTINUE À RÉSISTER</h4>
                <p>Ton village n'est pas encore dans la liste des résistants légendaires...</p>
                <p>Mais ne baisse pas les bras, la résistance continue !</p>
                <div class="pirate-laugh">⚔️🛡️⚔️</div>
            </div>
        `;
        
        pirateText.innerHTML = `
            "Par Bélénos ! La résistance continue, jeune Gaulois ! 🧙‍♂️<br>
            Ton village '${teamName}' doit encore s'entraîner !<br>
            Reviens avec plus de potion magique et on en reparle !"
        `;
    }
    
    // Afficher le résultat final
    const finalResult = document.getElementById('final-result');
    if (finalResult) {
        finalResult.classList.remove('hidden');
    }
    
    // Lancer les confettis si gagnant
    if (isWinner && typeof confetti === 'function') {
        startCelebrationConfetti();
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
    showTestConfirmation("Retour au village ! 🛡️");
    
    // Effacer toutes les données
    sessionStorage.clear();
    
    // Retour à la phase 1 après un court délai
    setTimeout(() => {
        // Réinitialiser complètement toutes les données
        resetAllData();
        // Retour à la phase 1
        goToPhase(1);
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
            email: '',
            team: '',
            message: ''
        },
        gameScore: 0,
        gauloisTestPassed: false,
        gamePlayed: false,
        formSubmitted: false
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

// Confettis
function startBackgroundConfetti() {
    setInterval(() => {
        if (Math.random() > 0.7 && typeof confetti === 'function') {
            confetti({
                particleCount: 20,
                spread: 50,
                origin: { y: 0 },
                colors: ['#1E3A8A', '#D4AF37', '#B22222']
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

// Gestion du rafraîchissement de la page
window.addEventListener('beforeunload', () => {
    // Effacer les données stockées avant le rafraîchissement
    sessionStorage.clear();
});

// Exposer les fonctions globales
window.onGameComplete = onGameComplete;
window.goToPhase = goToPhase;
window.CONFIG = CONFIG;
window.WINNING_TEAMS = WINNING_TEAMS;