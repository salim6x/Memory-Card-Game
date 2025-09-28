const gameBoard = document.getElementById('gameBoard');
const movesCounter = document.getElementById('moves');
const timerDisplay = document.getElementById('timer');
const highScoreDisplay = document.getElementById('highscore');
const difficultySelect = document.getElementById('difficulty');
const themeSelect = document.getElementById('theme');
const restartBtn = document.getElementById('restartBtn');

let timerInterval;
let moves = 0;
let matchedPairs = 0;
let boardSize;
let cards = [];
let flippedCards = [];
let timeElapsed = 0;
let theme;
let highScoreKey;

const themes = {
    animals: ['🐶','🐱','🦊','🐻','🐼','🐨','🐸','🦄','🐯','🐷','🐵','🐔','🐧','🐢','🐙','🐬','🦋','🐞','🐝','🐴','🦖','🐍','🐦','🐡','🐊','🦀','🐢','🐳','🐗','🐺','🐝','🦉'],
    colors: ['🔴','🟠','🟡','🟢','🔵','🟣','🟤','⚫','⚪','🟢','🟠','🔴','🟣','⚪','⚫','🟤','🔵','🟡','🟣','⚫','⚪','🟠','🟡','🟢','🔴','🔵','🟤','⚪','🟢','🔴','⚫'],
    symbols: ['★','♠','♣','♥','♦','☀','☂','♫','☯','☮','♬','☾','✈','☃','☕','⚓','⚡','☘','♛','☁','✉','✿','✔','✌','☠','☢','⚜','⚽','☹','♞','♟']
};

// Shuffle array helper function
function shuffle(array) {
    let currentIndex = array.length, randomIndex;
    while(currentIndex !== 0) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex--;
        [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
    }
    return array;
}

// Format time mm:ss
function formatTime(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2,'0');
    const s = (seconds % 60).toString().padStart(2,'0');
    return `${m}:${s}`;
}

function startTimer() {
    clearInterval(timerInterval);
    timeElapsed = 0;
    timerDisplay.textContent = formatTime(timeElapsed);
    timerInterval = setInterval(() => {
        timeElapsed++;
        timerDisplay.textContent = formatTime(timeElapsed);
    }, 1000);
}

function stopTimer() {
    clearInterval(timerInterval);
}

// Create cards and their elements
function createCardsArray(size, themeArray) {
    const numPairs = (size * size) / 2;
    const selectedIcons = shuffle(themeArray).slice(0, numPairs);
    const cardValues = [...selectedIcons, ...selectedIcons];
    return shuffle(cardValues);
}

function createCardElement(value, index) {
    const card = document.createElement('div');
    card.classList.add('card');
    card.dataset.value = value;
    card.dataset.index = index;

    const cardInner = document.createElement('div');
    cardInner.classList.add('card-inner');

    const cardFront = document.createElement('div');
    cardFront.classList.add('card-front');
    cardFront.textContent = '?'; // card back content

    const cardBack = document.createElement('div');
    cardBack.classList.add('card-back');
    cardBack.textContent = value; // card face content (emoji or symbol)

    cardInner.appendChild(cardFront);
    cardInner.appendChild(cardBack);
    card.appendChild(cardInner);

    card.addEventListener('click', () => handleCardClick(card));

    return card;
}

function handleCardClick(card) {
    if (
        flippedCards.length === 2 ||
        card.classList.contains('flipped') ||
        card.classList.contains('matched')
    ) return;

    card.classList.add('flipped');
    flippedCards.push(card);

    if (flippedCards.length === 2) {
        moves++;
        movesCounter.textContent = moves;
        checkMatch();
    }
}

function checkMatch() {
    const [card1, card2] = flippedCards;
    if (card1.dataset.value === card2.dataset.value) {
        // Cards matched
        card1.classList.add('matched');
        card2.classList.add('matched');
        matchedPairs++;
        flippedCards = [];

        if (matchedPairs === (boardSize * boardSize)/2) {
            stopTimer();
            saveHighScore();
            alert(`Congratulations! You won in ${moves} moves and ${formatTime(timeElapsed)}.`);
        }
    } else {
        // Not matched - flip back after a short delay
        setTimeout(() => {
            card1.classList.remove('flipped');
            card2.classList.remove('flipped');
            flippedCards = [];
        }, 1000);
    }
}

function saveHighScore() {
    const stored = localStorage.getItem(highScoreKey);
    const currentScore = {moves, timeElapsed};
    if (!stored) {
        localStorage.setItem(highScoreKey, JSON.stringify(currentScore));
        updateHighScoreDisplay(currentScore);
    } else {
        const prevScore = JSON.parse(stored);
        // Prioritize moves, then time
        if (
            moves < prevScore.moves ||
            (moves === prevScore.moves && timeElapsed < prevScore.timeElapsed)
        ) {
            localStorage.setItem(highScoreKey, JSON.stringify(currentScore));
            updateHighScoreDisplay(currentScore);
        }
    }
}

function updateHighScoreDisplay(score) {
    highScoreDisplay.textContent = `${score.moves} moves / ${formatTime(score.timeElapsed)}`;
}

function loadHighScore() {
    const stored = localStorage.getItem(highScoreKey);
    if (stored) {
        const score = JSON.parse(stored);
        updateHighScoreDisplay(score);
    } else {
        highScoreDisplay.textContent = '--';
    }
}

function setupBoard() {
    moves = 0;
    matchedPairs = 0;
    flippedCards = [];
    movesCounter.textContent = moves;
    timerDisplay.textContent = '00:00';
    stopTimer();

    boardSize = parseInt(difficultySelect.value);
    theme = themeSelect.value;
    highScoreKey = `memoryGame_${boardSize}x${boardSize}_${theme}`;

    loadHighScore();

    gameBoard.innerHTML = '';

    cards = createCardsArray(boardSize, themes[theme]);

    // Configure grid style for the game board
    gameBoard.style.gridTemplateColumns = `repeat(${boardSize}, 1fr)`;
    gameBoard.style.gridTemplateRows = `repeat(${boardSize}, 1fr)`;

    // Create card elements and add to game board
    cards.forEach((cardValue, index) => {
        const cardElement = createCardElement(cardValue, index);
        gameBoard.appendChild(cardElement);
    });

    setTimeout(startTimer, 500);
}

// Event Listeners
restartBtn.addEventListener('click', setupBoard);
difficultySelect.addEventListener('change', setupBoard);
themeSelect.addEventListener('change', setupBoard);

// Initial setup
setupBoard();
