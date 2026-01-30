// ============================================
// QUIZ MASTER - Application Moderne de Quiz
// ============================================

document.addEventListener("DOMContentLoaded", () => {
    // ============================================
    // CONSTANTES ET VARIABLES GLOBALES
    // ============================================
    const STORAGE_KEYS = {
        USER: 'quizmaster_user',
        THEME: 'quizmaster_theme',
        SCORES: 'quizmaster_scores',
        USERS_COUNT: 'quizmaster_users_count'
    };

    const CATEGORIES = {
        MATHEMATIQUES: 'mathematiques',
        PHYSIQUE: 'physique',
        FRANCAIS: 'francais',
        CULTURE_GENERALE: 'culture-generale',
        HISTOIRE: 'histoire',
        SCIENCES: 'sciences'
    };

    const CATEGORY_ICONS = {
        [CATEGORIES.MATHEMATIQUES]: 'fa-calculator',
        [CATEGORIES.PHYSIQUE]: 'fa-atom',
        [CATEGORIES.FRANCAIS]: 'fa-book',
        [CATEGORIES.CULTURE_GENERALE]: 'fa-globe-europe',
        [CATEGORIES.HISTOIRE]: 'fa-landmark',
        [CATEGORIES.SCIENCES]: 'fa-flask'
    };

    const DIFFICULTY = {
        EASY: 'easy',
        MEDIUM: 'medium',
        HARD: 'hard'
    };

    const SCORE_MESSAGES = {
        EXCELLENT: {
            min: 90,
            title: "Excellent !",
            message: "Impressionnant ! Vous maîtrisez parfaitement ce sujet."
        },
        GOOD: {
            min: 70,
            title: "Très bien !",
            message: "Excellent travail ! Vous avez de solides connaissances."
        },
        AVERAGE: {
            min: 50,
            title: "Pas mal !",
            message: "Bon score ! Continuez à vous améliorer."
        },
        NEEDS_IMPROVEMENT: {
            min: 0,
            title: "À améliorer",
            message: "Ne vous découragez pas ! Chaque erreur est une opportunité d'apprendre."
        }
    };

    // ============================================
    // ÉTAT DE L'APPLICATION
    // ============================================
    let currentUser = null;
    let currentCategory = null;
    let currentQuestions = [];
    let currentQuestionIndex = 0;
    let score = 0;
    let timer = null;
    let timeLeft = 30;
    let userScores = {};
    let intermediateScores = {};
    let selectedAnswers = [];

    // ============================================
    // ÉLÉMENTS DOM
    // ============================================
    // Pages
    const loginPage = document.getElementById('loginPage');
    const categoriesPage = document.getElementById('categoriesPage');
    const quizPage = document.getElementById('quizPage');
    const resultsPage = document.getElementById('resultsPage');

    // Login
    const usernameInput = document.getElementById('username');
    const loginBtn = document.getElementById('loginBtn');
    const guestLoginBtn = document.getElementById('guestLogin');
    const totalUsersSpan = document.getElementById('totalUsers');

    // Catégories
    const userDisplayName = document.getElementById('userDisplayName');
    const userHighScore = document.getElementById('userHighScore');
    const userQuizCount = document.getElementById('userQuizCount');
    const themeToggle = document.getElementById('themeToggle');
    const logoutBtn = document.getElementById('logoutBtn');
    const categoryCards = document.querySelectorAll('.category-card');

    // Quiz
    const backToCategoriesBtn = document.getElementById('backToCategories');
    const quizCategory = document.getElementById('quizCategory');
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    const timerElement = document.getElementById('timer');
    const currentScore = document.getElementById('currentScore');
    const questionNumber = document.getElementById('questionNumber');
    const questionText = document.getElementById('questionText');
    const questionDifficulty = document.getElementById('questionDifficulty');
    const answerButtons = document.getElementById('answerButtons');
    const hintBtn = document.getElementById('hintBtn');
    const nextBtn = document.getElementById('nextBtn');
    const quizUserName = document.getElementById('quizUserName');
    const progressDots = document.getElementById('progressDots');
    const intermediateScoreElements = {
        q4: document.getElementById('scoreQ4'),
        q8: document.getElementById('scoreQ8'),
        q12: document.getElementById('scoreQ12'),
        q16: document.getElementById('scoreQ16')
    };
    const historyList = document.getElementById('historyList');

    // Modal
    const scoreModal = document.getElementById('scoreModal');
    const closeScoreModal = document.getElementById('closeScoreModal');
    const continueQuizBtn = document.getElementById('continueQuiz');
    const modalScoreValue = document.getElementById('modalScoreValue');
    const scoreMessage = document.getElementById('scoreMessage');
    const correctAnswers = document.getElementById('correctAnswers');
    const incorrectAnswers = document.getElementById('incorrectAnswers');
    const successRate = document.getElementById('successRate');

    // Résultats
    const resultsCategory = document.getElementById('resultsCategory');
    const finalScoreValue = document.getElementById('finalScoreValue');
    const scoreGrade = document.getElementById('scoreGrade');
    const finalCorrect = document.getElementById('finalCorrect');
    const finalPercentage = document.getElementById('finalPercentage');
    const finalTime = document.getElementById('finalTime');
    const messageText = document.getElementById('messageText');
    const retryBtn = document.getElementById('retryBtn');
    const backToCategoriesFromResults = document.getElementById('backToCategoriesFromResults');
    const shareBtn = document.getElementById('shareBtn');

    // ============================================
    // INITIALISATION
    // ============================================
    function init() {
        loadAppData();
        setupEventListeners();
        updateTotalUsers();

        // Vérifier si un utilisateur est déjà connecté
        const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
        if (savedUser) {
            currentUser = JSON.parse(savedUser);
            showCategoriesPage();
        } else {
            showLoginPage();
        }
    }

    function loadAppData() {
        // Charger le thème
        const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
        setTheme(savedTheme);

        // Charger les scores
        const savedScores = localStorage.getItem(STORAGE_KEYS.SCORES);
        userScores = savedScores ? JSON.parse(savedScores) : {};
    }

    function updateTotalUsers() {
        const total = parseInt(localStorage.getItem(STORAGE_KEYS.USERS_COUNT) || '0');
        totalUsersSpan.textContent = total;
    }

    // ============================================
    // GESTION DES PAGES
    // ============================================
    function showLoginPage() {
        hideAllPages();
        loginPage.classList.remove('hidden');
    }

    function showCategoriesPage() {
        hideAllPages();
        updateUserInfo();
        categoriesPage.classList.remove('hidden');
    }

    function showQuizPage() {
        hideAllPages();
        quizPage.classList.remove('hidden');
        startQuiz();
    }

    function showResultsPage() {
        hideAllPages();
        resultsPage.classList.remove('hidden');
        displayResults();
    }

    function hideAllPages() {
        loginPage.classList.add('hidden');
        categoriesPage.classList.add('hidden');
        quizPage.classList.add('hidden');
        resultsPage.classList.add('hidden');
    }

    // ============================================
    // GESTION DES UTILISATEURS
    // ============================================
    function loginUser(username, isGuest = false) {
        if (!username.trim() && !isGuest) {
            alert('Veuillez entrer un nom d\'utilisateur');
            return;
        }

        const usernameToUse = isGuest ? 'Invité' : username.trim();

        currentUser = {
            name: usernameToUse,
            isGuest: isGuest,
            joinDate: new Date().toISOString(),
            id: Date.now().toString()
        };

        // Sauvegarder l'utilisateur
        localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));

        // Mettre à jour le compteur d'utilisateurs
        if (!isGuest) {
            const totalUsers = parseInt(localStorage.getItem(STORAGE_KEYS.USERS_COUNT) || '0') + 1;
            localStorage.setItem(STORAGE_KEYS.USERS_COUNT, totalUsers.toString());
            updateTotalUsers();
        }

        // Initialiser les scores si nécessaire
        if (!userScores[currentUser.id]) {
            userScores[currentUser.id] = {
                scores: {},
                quizCount: 0
            };
            saveUserScores();
        }

        showCategoriesPage();
    }

    function logoutUser() {
        currentUser = null;
        localStorage.removeItem(STORAGE_KEYS.USER);
        showLoginPage();
    }

    function updateUserInfo() {
        if (!currentUser) return;

        userDisplayName.textContent = currentUser.name;
        quizUserName.textContent = currentUser.name;

        const userData = userScores[currentUser.id];
        if (userData) {
            // Trouver le meilleur score
            let highestScore = 0;
            Object.values(userData.scores).forEach(score => {
                if (score > highestScore) highestScore = score;
            });

            userHighScore.textContent = highestScore;
            userQuizCount.textContent = userData.quizCount || 0;
        }
    }

    function saveUserScore(category, score) {
        if (!currentUser || currentUser.isGuest) return;

        const userData = userScores[currentUser.id];
        if (!userData) return;

        // Sauvegarder le score pour cette catégorie
        if (!userData.scores[category]) {
            userData.scores[category] = score;
        } else {
            // Garder le meilleur score
            userData.scores[category] = Math.max(userData.scores[category], score);
        }

        // Incrémenter le compteur de quiz
        userData.quizCount = (userData.quizCount || 0) + 1;

        saveUserScores();
    }

    function saveUserScores() {
        localStorage.setItem(STORAGE_KEYS.SCORES, JSON.stringify(userScores));
    }

    // ============================================
    // GESTION DU THÈME
    // ============================================
    function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem(STORAGE_KEYS.THEME, theme);

        // Mettre à jour l'icône du bouton
        const icon = themeToggle.querySelector('i');
        icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }

    function toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
    }

    // ============================================
    // GESTION DU QUIZ
    // ============================================
    function selectCategory(category) {
        currentCategory = category;
        currentQuestions = getQuestionsForCategory(category);
        showQuizPage();
    }

    function startQuiz() {
        // Réinitialiser l'état du quiz
        currentQuestionIndex = 0;
        score = 0;
        timeLeft = 30;
        intermediateScores = {};
        selectedAnswers = [];

        // Mettre à jour l'interface
        updateQuizHeader();
        updateProgressDots();
        updateIntermediateScores();
        updateHistoryList();
        startTimer();
        showQuestion();
    }

    function showQuestion() {
        resetQuestionState();

        const question = currentQuestions[currentQuestionIndex];
        if (!question) return;

        // Mettre à jour les informations de la question
        questionNumber.textContent = `Question ${currentQuestionIndex + 1}`;
        questionText.textContent = question.question;

        // Mettre à jour la difficulté
        questionDifficulty.textContent = getDifficultyLabel(question.difficulty);
        questionDifficulty.className = `difficulty ${question.difficulty}`;

        // Mettre à jour la barre de progression
        const progress = ((currentQuestionIndex + 1) / currentQuestions.length) * 100;
        progressBar.style.width = `${progress}%`;
        progressText.textContent = `Question ${currentQuestionIndex + 1}/${currentQuestions.length}`;

        // Créer les boutons de réponse
        question.answers.forEach((answer, index) => {
            const button = document.createElement('button');
            button.className = 'answer-btn';
            button.innerHTML = `
                <span class="answer-letter">${String.fromCharCode(65 + index)}.</span>
                <span class="answer-text">${answer.text}</span>
            `;

            if (answer.correct) {
                button.dataset.correct = 'true';
            }

            button.addEventListener('click', () => selectAnswer(answer, button));
            answerButtons.appendChild(button);
        });

        // Mettre à jour le bouton suivant
        nextBtn.disabled = true;
        nextBtn.innerHTML = currentQuestionIndex === currentQuestions.length - 1 ?
            'Terminer <i class="fas fa-flag-checkered"></i>' :
            'Suivant <i class="fas fa-arrow-right"></i>';

        // Mettre à jour le bouton d'indice
        hintBtn.disabled = false;

        // Mettre à jour le score actuel
        currentScore.textContent = score;

        // Mettre à jour la catégorie dans l'en-tête
        const categoryName = getCategoryName(currentCategory);
        const categoryIcon = CATEGORY_ICONS[currentCategory];
        quizCategory.innerHTML = `<i class="fas ${categoryIcon}"></i><span>${categoryName}</span>`;
    }

    function selectAnswer(answer, button) {
        // Désactiver tous les boutons
        const buttons = answerButtons.querySelectorAll('.answer-btn');
        buttons.forEach(btn => {
            btn.disabled = true;
            btn.classList.remove('hover:not(:disabled)');
        });

        // Marquer la réponse sélectionnée
        const isCorrect = answer.correct;
        button.classList.add(isCorrect ? 'correct' : 'incorrect');

        // Si incorrect, montrer la bonne réponse
        if (!isCorrect) {
            const correctButton = answerButtons.querySelector('[data-correct="true"]');
            if (correctButton) {
                correctButton.classList.add('correct');
                correctButton.classList.add('pulse');
            }
            button.classList.add('shake');
        } else {
            button.classList.add('pulse');
            score += getPointsForDifficulty(currentQuestions[currentQuestionIndex].difficulty);
        }

        // Enregistrer la réponse
        selectedAnswers.push({
            question: currentQuestions[currentQuestionIndex].question,
            selected: answer.text,
            correct: answer.correct,
            correctAnswer: currentQuestions[currentQuestionIndex].answers.find(a => a.correct).text
        });

        // Mettre à jour le score et l'historique
        currentScore.textContent = score;
        updateHistoryList();
        updateProgressDots();

        // Activer le bouton suivant
        nextBtn.disabled = false;

        // Arrêter le timer
        clearInterval(timer);

        // Vérifier si on doit afficher le score intermédiaire
        if ((currentQuestionIndex + 1) % 4 === 0) {
            setTimeout(showIntermediateScore, 1000);
        }
    }

    function getPointsForDifficulty(difficulty) {
        switch (difficulty) {
            case DIFFICULTY.EASY:
                return 5;
            case DIFFICULTY.MEDIUM:
                return 10;
            case DIFFICULTY.HARD:
                return 15;
            default:
                return 5;
        }
    }

    function getDifficultyLabel(difficulty) {
        switch (difficulty) {
            case DIFFICULTY.EASY:
                return 'Facile';
            case DIFFICULTY.MEDIUM:
                return 'Moyen';
            case DIFFICULTY.HARD:
                return 'Difficile';
            default:
                return 'Facile';
        }
    }

    function showIntermediateScore() {
        const questionNum = currentQuestionIndex + 1;
        intermediateScores[questionNum] = score;

        // Mettre à jour l'affichage
        const correctCount = selectedAnswers.filter(a => a.correct).length;
        const totalCount = selectedAnswers.length;
        const successRateValue = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

        modalScoreValue.textContent = score;
        correctAnswers.textContent = correctCount;
        incorrectAnswers.textContent = totalCount - correctCount;
        successRate.textContent = `${successRateValue}%`;

        // Déterminer le message
        let message = '';
        if (successRateValue >= 90) {
            message = 'Excellent travail ! Continue comme ça !';
        } else if (successRateValue >= 70) {
            message = 'Très bon score ! Tu es sur la bonne voie.';
        } else if (successRateValue >= 50) {
            message = 'Bon travail ! Quelques révisions pourraient aider.';
        } else {
            message = 'Ne te décourage pas ! Chaque erreur est une opportunité d\'apprendre.';
        }

        scoreMessage.textContent = message;

        // Afficher le modal
        scoreModal.classList.remove('hidden');
    }

    function nextQuestion() {
        currentQuestionIndex++;

        if (currentQuestionIndex < currentQuestions.length) {
            timeLeft = 30;
            startTimer();
            showQuestion();
        } else {
            finishQuiz();
        }
    }

    function finishQuiz() {
        clearInterval(timer);

        // Sauvegarder le score si l'utilisateur n'est pas un invité
        if (currentUser && !currentUser.isGuest) {
            saveUserScore(currentCategory, score);
        }

        showResultsPage();
    }

    function resetQuestionState() {
        // Réinitialiser les boutons de réponse
        while (answerButtons.firstChild) {
            answerButtons.removeChild(answerButtons.firstChild);
        }

        // Réinitialiser le bouton suivant
        nextBtn.disabled = true;

        // Réinitialiser le bouton d'indice
        hintBtn.disabled = false;
    }

    function startTimer() {
        clearInterval(timer);

        timer = setInterval(() => {
            timeLeft--;
            timerElement.querySelector('span').textContent = `${timeLeft}s`;

            if (timeLeft <= 10) {
                timerElement.style.color = 'var(--accent-color)';
                if (timeLeft <= 5) {
                    timerElement.classList.add('pulse');
                }
            }

            if (timeLeft <= 0) {
                clearInterval(timer);
                timeUp();
            }
        }, 1000);
    }

    function timeUp() {
        // Sélectionner automatiquement une réponse (la première)
        const buttons = answerButtons.querySelectorAll('.answer-btn');
        if (buttons.length > 0 && !nextBtn.disabled) {
            buttons[0].click();
        }
    }

    function updateQuizHeader() {
        // Cette fonction met à jour l'en-tête du quiz
    }

    function updateProgressDots() {
        progressDots.innerHTML = '';

        for (let i = 0; i < currentQuestions.length; i++) {
            const dot = document.createElement('div');
            dot.className = 'progress-dot';

            if (i < currentQuestionIndex) {
                const answer = selectedAnswers[i];
                dot.classList.add(answer.correct ? 'correct' : 'incorrect');
            } else if (i === currentQuestionIndex) {
                dot.classList.add('active');
            }

            progressDots.appendChild(dot);
        }
    }

    function updateIntermediateScores() {
        intermediateScoreElements.q4.textContent = intermediateScores[4] || '-';
        intermediateScoreElements.q8.textContent = intermediateScores[8] || '-';
        intermediateScoreElements.q12.textContent = intermediateScores[12] || '-';
        intermediateScoreElements.q16.textContent = intermediateScores[16] || '-';
    }

    function updateHistoryList() {
        historyList.innerHTML = '';

        selectedAnswers.slice(-5).forEach((answer, index) => {
            const item = document.createElement('div');
            item.className = `history-item ${answer.correct ? 'correct' : 'incorrect'}`;

            const questionNum = currentQuestionIndex - (selectedAnswers.length - index) + 1;
            item.innerHTML = `
                <span>Q${questionNum}</span>
                <span>${answer.correct ? '+' : '-'}${getPointsForDifficulty(currentQuestions[questionNum - 1]?.difficulty || DIFFICULTY.EASY)}</span>
            `;

            historyList.appendChild(item);
        });
    }

    // ============================================
    // PAGE DES RÉSULTATS
    // ============================================
    function displayResults() {
        const totalQuestions = currentQuestions.length;
        const correctAnswersCount = selectedAnswers.filter(a => a.correct).length;
        const percentage = Math.round((correctAnswersCount / totalQuestions) * 100);

        // Mettre à jour les informations
        resultsCategory.textContent = getCategoryName(currentCategory);
        finalScoreValue.textContent = score;
        finalCorrect.textContent = correctAnswersCount;
        finalPercentage.textContent = `${percentage}%`;
        finalTime.textContent = '30'; // À améliorer avec un vrai chronomètre

        // Déterminer le grade et le message
        let grade = '';
        let message = '';

        if (percentage >= 90) {
            grade = 'excellent';
            message = SCORE_MESSAGES.EXCELLENT.message;
        } else if (percentage >= 70) {
            grade = 'good';
            message = SCORE_MESSAGES.GOOD.message;
        } else if (percentage >= 50) {
            grade = 'average';
            message = SCORE_MESSAGES.AVERAGE.message;
        } else {
            grade = 'average';
            message = SCORE_MESSAGES.NEEDS_IMPROVEMENT.message;
        }

        scoreGrade.className = `score-grade ${grade}`;
        scoreGrade.querySelector('span').textContent =
            grade === 'excellent' ? 'Excellent !' :
            grade === 'good' ? 'Très bien !' :
            grade === 'average' ? 'Pas mal !' : 'À améliorer';

        messageText.textContent = message;
    }

    // ============================================
    // QUESTIONS PAR CATÉGORIE
    // ============================================
    function getQuestionsForCategory(category) {
        // Cette fonction retourne les questions pour une catégorie donnée
        // Pour cette démonstration, nous allons créer des questions génériques
        // Dans une application réelle, vous auriez une base de données complète

        const questions = {
            [CATEGORIES.MATHEMATIQUES]: generateMathQuestions(),
            [CATEGORIES.PHYSIQUE]: generatePhysicsQuestions(),
            [CATEGORIES.FRANCAIS]: generateFrenchQuestions(),
            [CATEGORIES.CULTURE_GENERALE]: generateGeneralCultureQuestions(),
            [CATEGORIES.HISTOIRE]: generateHistoryQuestions(),
            [CATEGORIES.SCIENCES]: generateScienceQuestions()
        };

        return questions[category] || [];
    }

    function generateMathQuestions() {
        return [{
                question: "Quelle est la valeur de π arrondie à deux décimales ?",
                answers: [
                    { text: "3.14", correct: true },
                    { text: "3.15", correct: false },
                    { text: "3.16", correct: false },
                    { text: "3.17", correct: false }
                ],
                difficulty: DIFFICULTY.EASY
            },
            {
                question: "Quelle est la racine carrée de 144 ?",
                answers: [
                    { text: "11", correct: false },
                    { text: "12", correct: true },
                    { text: "13", correct: false },
                    { text: "14", correct: false }
                ],
                difficulty: DIFFICULTY.EASY
            },
            {
                question: "Si un triangle a des angles de 45° et 45°, quel est le troisième angle ?",
                answers: [
                    { text: "45°", correct: false },
                    { text: "90°", correct: true },
                    { text: "60°", correct: false },
                    { text: "30°", correct: false }
                ],
                difficulty: DIFFICULTY.EASY
            },
            {
                question: "Quelle est la solution de l'équation 2x + 5 = 15 ?",
                answers: [
                    { text: "x = 5", correct: true },
                    { text: "x = 10", correct: false },
                    { text: "x = 7.5", correct: false },
                    { text: "x = 8", correct: false }
                ],
                difficulty: DIFFICULTY.EASY
            },
            {
                question: "Combien font 7 × 8 ?",
                answers: [
                    { text: "54", correct: false },
                    { text: "56", correct: true },
                    { text: "58", correct: false },
                    { text: "60", correct: false }
                ],
                difficulty: DIFFICULTY.EASY
            },
            {
                question: "Quelle est l'aire d'un rectangle de longueur 8 cm et de largeur 5 cm ?",
                answers: [
                    { text: "13 cm²", correct: false },
                    { text: "40 cm²", correct: true },
                    { text: "26 cm²", correct: false },
                    { text: "35 cm²", correct: false }
                ],
                difficulty: DIFFICULTY.MEDIUM
            },
            {
                question: "Quelle est la formule du théorème de Pythagore ?",
                answers: [
                    { text: "a² + b² = c²", correct: true },
                    { text: "a + b = c", correct: false },
                    { text: "a² × b² = c²", correct: false },
                    { text: "a² - b² = c²", correct: false }
                ],
                difficulty: DIFFICULTY.MEDIUM
            },
            {
                question: "Quelle est la dérivée de x³ ?",
                answers: [
                    { text: "3x²", correct: true },
                    { text: "3x", correct: false },
                    { text: "x²", correct: false },
                    { text: "2x²", correct: false }
                ],
                difficulty: DIFFICULTY.MEDIUM
            },
            {
                question: "Combien font 15% de 200 ?",
                answers: [
                    { text: "15", correct: false },
                    { text: "20", correct: false },
                    { text: "30", correct: true },
                    { text: "25", correct: false }
                ],
                difficulty: DIFFICULTY.MEDIUM
            },
            {
                question: "Quelle est la formule de l'aire d'un cercle ?",
                answers: [
                    { text: "πr²", correct: true },
                    { text: "2πr", correct: false },
                    { text: "πd", correct: false },
                    { text: "πr²/2", correct: false }
                ],
                difficulty: DIFFICULTY.MEDIUM
            },
            {
                question: "Résolvez : (3 + 5) × 2 - 4",
                answers: [
                    { text: "12", correct: true },
                    { text: "10", correct: false },
                    { text: "14", correct: false },
                    { text: "16", correct: false }
                ],
                difficulty: DIFFICULTY.MEDIUM
            },
            {
                question: "Quelle est la valeur de sin(90°) ?",
                answers: [
                    { text: "0", correct: false },
                    { text: "0.5", correct: false },
                    { text: "1", correct: true },
                    { text: "√2/2", correct: false }
                ],
                difficulty: DIFFICULTY.HARD
            },
            {
                question: "Combien de côtés a un hexagone ?",
                answers: [
                    { text: "5", correct: false },
                    { text: "6", correct: true },
                    { text: "7", correct: false },
                    { text: "8", correct: false }
                ],
                difficulty: DIFFICULTY.HARD
            },
            {
                question: "Quelle est la formule du volume d'une sphère ?",
                answers: [
                    { text: "4/3πr³", correct: true },
                    { text: "πr²h", correct: false },
                    { text: "2πr²", correct: false },
                    { text: "4πr²", correct: false }
                ],
                difficulty: DIFFICULTY.HARD
            },
            {
                question: "Quelle est la suite logique : 2, 4, 8, 16, ... ?",
                answers: [
                    { text: "24", correct: false },
                    { text: "32", correct: true },
                    { text: "20", correct: false },
                    { text: "18", correct: false }
                ],
                difficulty: DIFFICULTY.HARD
            },
            {
                question: "Combien font 2⁵ ?",
                answers: [
                    { text: "10", correct: false },
                    { text: "16", correct: false },
                    { text: "32", correct: true },
                    { text: "64", correct: false }
                ],
                difficulty: DIFFICULTY.HARD
            },
            {
                question: "Quelle est la moyenne de 10, 20, 30, 40 ?",
                answers: [
                    { text: "20", correct: false },
                    { text: "25", correct: true },
                    { text: "30", correct: false },
                    { text: "35", correct: false }
                ],
                difficulty: DIFFICULTY.HARD
            },
            {
                question: "Quelle est la factorisation de x² - 9 ?",
                answers: [
                    { text: "(x-3)(x+3)", correct: true },
                    { text: "(x-9)(x+9)", correct: false },
                    { text: "(x-3)²", correct: false },
                    { text: "(x+3)²", correct: false }
                ],
                difficulty: DIFFICULTY.HARD
            },
            {
                question: "Quelle est la probabilité d'obtenir un 6 avec un dé à 6 faces ?",
                answers: [
                    { text: "1/2", correct: false },
                    { text: "1/3", correct: false },
                    { text: "1/6", correct: true },
                    { text: "1/4", correct: false }
                ],
                difficulty: DIFFICULTY.HARD
            },
            {
                question: "Quelle est la valeur de log₁₀(100) ?",
                answers: [
                    { text: "1", correct: false },
                    { text: "2", correct: true },
                    { text: "10", correct: false },
                    { text: "100", correct: false }
                ],
                difficulty: DIFFICULTY.HARD
            }
        ];
    }

    function generatePhysicsQuestions() {
        return [{
                question: "Quelle est l'unité de mesure de la force dans le système international ?",
                answers: [
                    { text: "Newton", correct: true },
                    { text: "Joule", correct: false },
                    { text: "Watt", correct: false },
                    { text: "Pascal", correct: false }
                ],
                difficulty: DIFFICULTY.EASY
            },
            {
                question: "Qui a découvert la loi de la gravitation universelle ?",
                answers: [
                    { text: "Albert Einstein", correct: false },
                    { text: "Isaac Newton", correct: true },
                    { text: "Galilée", correct: false },
                    { text: "Stephen Hawking", correct: false }
                ],
                difficulty: DIFFICULTY.EASY
            },
            // ... Ajouter 18 autres questions de physique
        ];
    }

    function generateFrenchQuestions() {
        return [{
                question: "Quel est le pluriel de 'cheval' ?",
                answers: [
                    { text: "Chevals", correct: false },
                    { text: "Chevaux", correct: true },
                    { text: "Chevales", correct: false },
                    { text: "Chevaus", correct: false }
                ],
                difficulty: DIFFICULTY.EASY
            },
            {
                question: "Qui a écrit 'Les Misérables' ?",
                answers: [
                    { text: "Émile Zola", correct: false },
                    { text: "Victor Hugo", correct: true },
                    { text: "Gustave Flaubert", correct: false },
                    { text: "Alexandre Dumas", correct: false }
                ],
                difficulty: DIFFICULTY.EASY
            },
            // ... Ajouter 18 autres questions de français
        ];
    }

    function generateGeneralCultureQuestions() {
        return [{
                question: "Quelle est la capitale de l'Australie ?",
                answers: [
                    { text: "Sydney", correct: false },
                    { text: "Melbourne", correct: false },
                    { text: "Canberra", correct: true },
                    { text: "Perth", correct: false }
                ],
                difficulty: DIFFICULTY.EASY
            },
            {
                question: "Combien de continents y a-t-il sur Terre ?",
                answers: [
                    { text: "5", correct: false },
                    { text: "6", correct: false },
                    { text: "7", correct: true },
                    { text: "8", correct: false }
                ],
                difficulty: DIFFICULTY.EASY
            },
            // ... Ajouter 18 autres questions de culture générale
        ];
    }

    function generateHistoryQuestions() {
        return [{
                question: "En quelle année a eu lieu la Révolution française ?",
                answers: [
                    { text: "1789", correct: true },
                    { text: "1799", correct: false },
                    { text: "1776", correct: false },
                    { text: "1804", correct: false }
                ],
                difficulty: DIFFICULTY.EASY
            },
            {
                question: "Qui était le premier président des États-Unis ?",
                answers: [
                    { text: "Thomas Jefferson", correct: false },
                    { text: "Abraham Lincoln", correct: false },
                    { text: "George Washington", correct: true },
                    { text: "John Adams", correct: false }
                ],
                difficulty: DIFFICULTY.EASY
            },
            // ... Ajouter 18 autres questions d'histoire
        ];
    }

    function generateScienceQuestions() {
        return [{
                question: "Quel est l'élément chimique représenté par le symbole 'O' ?",
                answers: [
                    { text: "Or", correct: false },
                    { text: "Osmium", correct: false },
                    { text: "Oxygène", correct: true },
                    { text: "Oganesson", correct: false }
                ],
                difficulty: DIFFICULTY.EASY
            },
            {
                question: "Combien de chromosomes possède un être humain ?",
                answers: [
                    { text: "23", correct: false },
                    { text: "46", correct: true },
                    { text: "32", correct: false },
                    { text: "64", correct: false }
                ],
                difficulty: DIFFICULTY.EASY
            },
            // ... Ajouter 18 autres questions de sciences
        ];
    }

    function getCategoryName(category) {
        const names = {
            [CATEGORIES.MATHEMATIQUES]: 'Mathématiques',
            [CATEGORIES.PHYSIQUE]: 'Physique',
            [CATEGORIES.FRANCAIS]: 'Français',
            [CATEGORIES.CULTURE_GENERALE]: 'Culture Générale',
            [CATEGORIES.HISTOIRE]: 'Histoire',
            [CATEGORIES.SCIENCES]: 'Sciences'
        };
        return names[category] || 'Catégorie inconnue';
    }

    // ============================================
    // CONFIGURATION DES ÉVÉNEMENTS
    // ============================================
    function setupEventListeners() {
        // Login
        loginBtn.addEventListener('click', () => {
            loginUser(usernameInput.value);
        });

        guestLoginBtn.addEventListener('click', (e) => {
            e.preventDefault();
            loginUser('', true);
        });

        usernameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                loginUser(usernameInput.value);
            }
        });

        // Catégories
        themeToggle.addEventListener('click', toggleTheme);
        logoutBtn.addEventListener('click', logoutUser);

        categoryCards.forEach(card => {
            card.addEventListener('click', () => {
                const category = card.dataset.category;
                selectCategory(category);
            });
        });

        // Quiz
        backToCategoriesBtn.addEventListener('click', showCategoriesPage);
        hintBtn.addEventListener('click', showHint);
        nextBtn.addEventListener('click', nextQuestion);

        // Modal
        closeScoreModal.addEventListener('click', () => {
            scoreModal.classList.add('hidden');
        });

        continueQuizBtn.addEventListener('click', () => {
            scoreModal.classList.add('hidden');
            nextQuestion();
        });

        // Résultats
        retryBtn.addEventListener('click', () => {
            showQuizPage();
        });

        backToCategoriesFromResults.addEventListener('click', showCategoriesPage);

        shareBtn.addEventListener('click', shareResults);
    }

    function showHint() {
        // Implémentation simple des indices
        const question = currentQuestions[currentQuestionIndex];
        const hints = question.hints || [];

        const hintElements = [
            document.getElementById('hint1'),
            document.getElementById('hint2')
        ];

        // Afficher les indices disponibles
        for (let i = 0; i < Math.min(hints.length, 2); i++) {
            if (hintElements[i]) {
                hintElements[i].classList.remove('hidden');
                hintElements[i].querySelector('span').textContent = `Indice ${i + 1}: ${hints[i]}`;
            }
        }

        // Désactiver le bouton d'indice
        hintBtn.disabled = true;
    }

    function shareResults() {
        const score = finalScoreValue.textContent;
        const category = resultsCategory.textContent;
        const percentage = finalPercentage.textContent;

        const text = `J'ai obtenu ${score} points (${percentage}) au quiz ${category} sur QuizMaster !`;

        if (navigator.share) {
            navigator.share({
                title: 'Mon résultat QuizMaster',
                text: text,
                url: window.location.href
            });
        } else {
            // Fallback pour les navigateurs qui ne supportent pas l'API Share
            navigator.clipboard.writeText(text)
                .then(() => alert('Résultat copié dans le presse-papiers !'))
                .catch(() => prompt('Copiez ce texte:', text));
        }
    }

    // ============================================
    // DÉMARRAGE DE L'APPLICATION
    // ============================================
    init();
});