const gameBoard = document.getElementById('gameBoard');
const difficulty = document.getElementById('difficulty');
const restartBtn = document.getElementById('restart');
const darkToggle = document.getElementById('darkModeToggle');
const timerDisplay = document.getElementById('timer');
const congrats = document.querySelector('.congrats');
const trainingBtn = document.getElementById('trainingBtn');
const peekBtn = document.getElementById('peekBtn');
const peekLives = document.getElementById('peekLives');

let peekCount = 3;
let peekCooldown = false;
let firstCard, secondCard;
let lockBoard = false;
let matched = 0;
let totalPairs = 0;
let timer;
let seconds = 0;

// Use file paths of your own images
let cardImages = Array.from({ length: 12 }, (_, i) => `images/img${i + 1}.png`);

function startTimer() {
  clearInterval(timer);
  seconds = 0;
  timer = setInterval(() => {
    seconds++;
    const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
    const secs = String(seconds % 60).padStart(2, '0');
    timerDisplay.textContent = `${mins}:${secs}`;
  }, 1000);
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function createCard(imageSrc) {
  const card = document.createElement('div');
  card.classList.add('card');
  card.innerHTML = `
    <div class="inner-card">
      <div class="front"><img src="${imageSrc}" alt="Card image" /></div>
      <div class="back"></div>
    </div>
  `;
  card.addEventListener('click', () => flipCard(card, imageSrc));
  return card;
}

function initGame() {
  stopConfetti();

  gameBoard.innerHTML = '';
  document.getElementById('congratsPopup').classList.add('hidden');

  // Set grid columns and row-gap based on difficulty
  // Set number of columns based on difficulty
  let columns;
  if (difficulty.value === 'easy') {
    columns = 3;
  } else if (difficulty.value === 'medium') {
    columns = 4;
  } else {
    columns = 6;
  }

  // Dynamically update grid layout
  gameBoard.style.gridTemplateColumns = `repeat(${columns}, 1fr)`;


  matched = 0;
  firstCard = secondCard = null;
  lockBoard = false;
  peekCount = 3;
  peekCooldown = false;
  peekBtn.disabled = false;
  peekLives.textContent = 'Peeks left: 3';

  let num = difficulty.value === 'easy' ? 6 : difficulty.value === 'medium' ? 8 : 12;
  totalPairs = num;

  let selectedImages = shuffle(cardImages).slice(0, num);
  let gameImages = shuffle([...selectedImages, ...selectedImages]);

  gameImages.forEach(img => {
    const card = createCard(img);
    gameBoard.appendChild(card);
  });
  startTimer();
}

function flipCard(card, imageSrc) {
  if (lockBoard || card.classList.contains('flipped')) return;

  card.classList.add('flipped');

  if (!firstCard) {
    firstCard = { card, imageSrc };
    return;
  }

  secondCard = { card, imageSrc };
  lockBoard = true;

  if (firstCard.imageSrc === secondCard.imageSrc) {
    matched++;
    resetTurn();

    if (matched === totalPairs) {
      clearInterval(timer);
        setTimeout(() => {
          document.getElementById('congratsPopup').classList.remove('hidden');
          startConfetti();
        }, 800);

    }
  } else {
    setTimeout(() => {
      firstCard.card.classList.remove('flipped');
      secondCard.card.classList.remove('flipped');
      resetTurn();
    }, 1000);
  }
}

function resetTurn() {
  [firstCard, secondCard] = [null, null];
  lockBoard = false;
}

restartBtn.addEventListener('click', initGame);
difficulty.addEventListener('change', initGame);

darkToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark-mode');
});

// Initialize on load
window.onload = initGame;
trainingBtn.addEventListener('click', () => {
  const allCards = document.querySelectorAll('.card:not(.flipped)');
  
  if (allCards.length === 0) return; // no cards to peek

  // Temporarily reveal all unflipped cards
  allCards.forEach(card => card.classList.add('flipped'));

  setTimeout(() => {
    allCards.forEach(card => card.classList.remove('flipped'));
  }, 2000); // Show for 2 seconds
});
// Confetti setup
const confettiCanvas = document.getElementById('confettiCanvas');
const ctx = confettiCanvas.getContext('2d');
let confettiParticles = [];

function resizeCanvas() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);

function createConfetti() {
  confettiParticles = [];
  for (let i = 0; i < 150; i++) {
    confettiParticles.push({
      x: Math.random() * confettiCanvas.width,
      y: Math.random() * confettiCanvas.height - confettiCanvas.height,
      r: Math.random() * 6 + 4,
      d: Math.random() * 10 + 5,
      color: `hsl(${Math.random() * 360}, 70%, 60%)`,
      tilt: Math.random() * 10 - 5
    });
  }
}

function drawConfetti() {
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiParticles.forEach(p => {
    ctx.beginPath();
    ctx.lineWidth = p.r;
    ctx.strokeStyle = p.color;
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x + p.tilt, p.y + p.tilt + 10);
    ctx.stroke();
  });

  updateConfetti();
}

function updateConfetti() {
  for (let p of confettiParticles) {
    p.y += p.d;
    p.x += Math.sin(p.y * 0.01);
    if (p.y > confettiCanvas.height) {
      p.y = -10;
      p.x = Math.random() * confettiCanvas.width;
    }
  }
}

let confettiInterval;
function startConfetti() {
  confettiCanvas.classList.remove('hidden');
  resizeCanvas();
  createConfetti();
  clearInterval(confettiInterval);
  confettiInterval = setInterval(drawConfetti, 30);
}

function stopConfetti() {
  clearInterval(confettiInterval);
  ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiCanvas.classList.add('hidden');
}
peekBtn.addEventListener('click', () => {
  if (peekCount <= 0 || peekCooldown) return;

  const allCards = document.querySelectorAll('.card');
  allCards.forEach(card => card.classList.add('flipped'));

  // Hide after 2 seconds
  setTimeout(() => {
    allCards.forEach(card => {
      if (!card.classList.contains('matched')) {
        card.classList.remove('flipped');
      }
    });
  }, 2000); // 2 seconds

  // Update state
  peekCount--;
  peekLives.textContent = `Peeks left: ${peekCount}`;
  peekCooldown = true;
  peekBtn.disabled = true;

  // Enable again after 15s cooldown (if peeks remain)
  setTimeout(() => {
    peekCooldown = false;
    if (peekCount > 0) {
      peekBtn.disabled = false;
    }
  }, 15000);
});
