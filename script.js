const emojis = ["🐶", "🐱", "🦊", "🐼", "🐸", "🐵", "🦁", "🐰"];

const timerElement = document.getElementById("timer");
const movesElement = document.getElementById("moves");
const restartButton = document.getElementById("restart-button");
const gameStatus = document.getElementById("game-status");
const gameBoard = document.getElementById("game-board");

let cards = [];
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matchedPairs = 0;
let seconds = 0;
let timerId = null;
let gameStarted = false;

function shuffle(array) {
  const newArray = [...array];

  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }

  return newArray;
}

function createDeck() {
  return shuffle([...emojis, ...emojis]).map((emoji, index) => ({
    id: index,
    emoji,
    matched: false,
  }));
}

function formatTime(totalSeconds) {
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const secs = String(totalSeconds % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

function startTimer() {
  stopTimer();

  timerId = setInterval(() => {
    seconds++;
    timerElement.textContent = formatTime(seconds);
  }, 1000);
}

function stopTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function updateStatus(message) {
  gameStatus.textContent = message;
}

function resetTurn() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
}

function resetGameState() {
  stopTimer();
  cards = [];
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  moves = 0;
  matchedPairs = 0;
  seconds = 0;
  gameStarted = false;

  movesElement.textContent = "0";
  timerElement.textContent = "00:00";
  gameBoard.innerHTML = "";
}

function createCardElement(card, index) {
  const button = document.createElement("button");
  button.className = "card";
  button.type = "button";
  button.dataset.index = index;
  button.setAttribute("aria-label", "Закрита картка");
  button.textContent = "";

  button.addEventListener("click", handleCardClick);

  return button;
}

function renderBoard() {
  gameBoard.innerHTML = "";

  cards.forEach((card, index) => {
    const cardElement = createCardElement(card, index);
    gameBoard.append(cardElement);
  });
}

function revealCard(cardElement, cardData) {
  cardElement.textContent = cardData.emoji;
  cardElement.classList.add("flipped");
  cardElement.setAttribute("aria-label", `Картка ${cardData.emoji}`);
}

function hideCard(cardElement) {
  cardElement.textContent = "";
  cardElement.classList.remove("flipped");
  cardElement.setAttribute("aria-label", "Закрита картка");
}

function markCardsAsMatched() {
  cards[firstCard.index].matched = true;
  cards[secondCard.index].matched = true;

  firstCard.element.classList.add("matched");
  secondCard.element.classList.add("matched");

  firstCard.element.disabled = true;
  secondCard.element.disabled = true;

  matchedPairs++;
}

function checkWin() {
  if (matchedPairs === emojis.length) {
    stopTimer();
    gameStarted = false;
    lockBoard = true;

    updateStatus(`Перемога! Час: ${formatTime(seconds)}, ходи: ${moves}`);
  }
}

function checkForMatch() {
  const isMatch = firstCard.data.emoji === secondCard.data.emoji;

  if (isMatch) {
    markCardsAsMatched();
    resetTurn();
    checkWin();
    return;
  }

  lockBoard = true;

  setTimeout(() => {
    hideCard(firstCard.element);
    hideCard(secondCard.element);
    resetTurn();
  }, 800);
}

function handleCardClick(event) {
  if (!gameStarted || lockBoard) return;

  const clickedCard = event.currentTarget;
  const index = Number(clickedCard.dataset.index);
  const cardData = cards[index];

  if (!cardData || cardData.matched) return;
  if (firstCard && firstCard.index === index) return;
  if (clickedCard.classList.contains("flipped")) return;

  revealCard(clickedCard, cardData);

  if (!firstCard) {
    firstCard = {
      index,
      data: cardData,
      element: clickedCard,
    };
    return;
  }

  secondCard = {
    index,
    data: cardData,
    element: clickedCard,
  };

  moves++;
  movesElement.textContent = String(moves);
  checkForMatch();
}

function initGame() {
  resetGameState();

  cards = createDeck();
  renderBoard();

  gameStarted = true;
  startTimer();
  updateStatus("Гра триває, шукай пари.");
}

restartButton.addEventListener("click", initGame);
