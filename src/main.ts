interface GameState {
  score: number;
  currentTable: number;
  currentMultiplier: number;
  questionNumber: number;
  totalQuestions: number;
  frogPosition: number;
  isJumping: boolean;
}

const state: GameState = {
  score: 0,
  currentTable: 2,
  currentMultiplier: 1,
  questionNumber: 1,
  totalQuestions: 10,
  frogPosition: 0,
  isJumping: false
};

// DOM Elements
const startScreen = document.getElementById('start-screen') as HTMLElement;
const gameScreen = document.getElementById('game-screen') as HTMLElement;
const completeScreen = document.getElementById('complete-screen') as HTMLElement;
const startBtn = document.getElementById('start-btn') as HTMLElement;
const restartBtn = document.getElementById('restart-btn') as HTMLElement;
const nextTableBtn = document.getElementById('next-table-btn') as HTMLElement;
const tableBtns = document.querySelectorAll('.table-btn');
const questionEl = document.getElementById('question') as HTMLElement;
const scoreEl = document.getElementById('score') as HTMLElement;
const currentTableEl = document.getElementById('current-table') as HTMLElement;
const questionNumEl = document.getElementById('question-num') as HTMLElement;
const jumpCountEl = document.getElementById('jump-count') as HTMLElement;
const jumpSizeEl = document.getElementById('jump-size') as HTMLElement;
const jumpSize2El = document.getElementById('jump-size-2') as HTMLElement;
const numberLineEl = document.getElementById('number-line') as HTMLElement;
const frog = document.getElementById('frog') as HTMLElement;
const jumpBtn = document.getElementById('jump-btn') as HTMLElement;
const resultEl = document.getElementById('result') as HTMLElement;
const resultTextEl = document.getElementById('result-text') as HTMLElement;
const finalScoreEl = document.getElementById('final-score') as HTMLElement;
const completedTableEl = document.getElementById('completed-table') as HTMLElement;

function createNumberLine(): void {
  numberLineEl.innerHTML = '';
  const maxNumber = state.currentTable * 10;

  for (let i = 0; i <= maxNumber; i += state.currentTable) {
    const lilyPad = document.createElement('div');
    lilyPad.className = 'lily-pad-number';
    lilyPad.dataset.number = i.toString();

    const leaf = document.createElement('div');
    leaf.className = 'lily-leaf';

    const number = document.createElement('span');
    number.className = 'lily-number';
    number.textContent = i.toString();

    lilyPad.appendChild(leaf);
    lilyPad.appendChild(number);
    numberLineEl.appendChild(lilyPad);
  }

  // Position frog at start
  state.frogPosition = 0;
  updateFrogPosition(false);
}

function updateFrogPosition(animate = true): void {
  const lilyPads = numberLineEl.querySelectorAll('.lily-pad-number');
  const targetIndex = state.frogPosition / state.currentTable;
  const targetPad = lilyPads[targetIndex] as HTMLElement;

  if (targetPad) {
    const padRect = targetPad.getBoundingClientRect();
    const containerRect = numberLineEl.getBoundingClientRect();
    const offsetX = padRect.left - containerRect.left + (padRect.width / 2) - 50;

    if (animate) {
      frog.style.transition = 'left 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55), bottom 0.2s ease-out';
    } else {
      frog.style.transition = 'none';
    }

    frog.style.left = `${offsetX}px`;
  }
}

function generateQuestion(): void {
  state.currentMultiplier = state.questionNumber;

  questionEl.textContent = `${state.currentTable} x ${state.currentMultiplier} = ?`;
  jumpCountEl.textContent = state.currentMultiplier.toString();
  jumpSizeEl.textContent = state.currentTable.toString();
  jumpSize2El.textContent = state.currentTable.toString();
  questionNumEl.textContent = `${state.questionNumber}/${state.totalQuestions}`;

  // Reset frog to start
  state.frogPosition = 0;
  updateFrogPosition(false);

  // Remove highlights
  const lilyPads = numberLineEl.querySelectorAll('.lily-pad-number');
  for (const pad of lilyPads) {
    pad.classList.remove('highlight', 'target');
  }

  // Scroll to start
  numberLineEl.scrollLeft = 0;
}

async function animateJumps(): Promise<void> {
  state.isJumping = true;
  jumpBtn.classList.add('disabled');

  const totalJumps = state.currentMultiplier;
  const jumpSize = state.currentTable;
  const lilyPads = numberLineEl.querySelectorAll('.lily-pad-number');

  for (let jump = 1; jump <= totalJumps; jump++) {
    // Jump animation
    frog.classList.add('jumping');

    await new Promise(resolve => setTimeout(resolve, 150));

    state.frogPosition = jump * jumpSize;
    updateFrogPosition(true);

    // Highlight current pad
    const currentIndex = jump;
    if (lilyPads[currentIndex]) {
      lilyPads[currentIndex].classList.add('highlight');

      // Scroll to keep frog visible
      const pad = lilyPads[currentIndex] as HTMLElement;
      const containerWidth = numberLineEl.clientWidth;
      const padLeft = pad.offsetLeft;
      const scrollTarget = padLeft - containerWidth / 2 + pad.clientWidth / 2;
      numberLineEl.scrollTo({ left: scrollTarget, behavior: 'smooth' });
    }

    await new Promise(resolve => setTimeout(resolve, 400));
    frog.classList.remove('jumping');
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  // Mark final position as target
  const finalIndex = totalJumps;
  if (lilyPads[finalIndex]) {
    lilyPads[finalIndex].classList.add('target');
  }

  // Show result
  const answer = state.currentTable * state.currentMultiplier;
  showResult(answer);

  state.isJumping = false;
}

function showResult(answer: number): void {
  resultEl.classList.remove('hidden');
  resultTextEl.innerHTML = `${state.currentTable} x ${state.currentMultiplier} = <strong>${answer}</strong>`;

  // Add points
  state.score += 10;
  scoreEl.textContent = state.score.toString();

  // Enable next question after delay
  setTimeout(() => {
    resultEl.classList.add('hidden');
    jumpBtn.classList.remove('disabled');

    state.questionNumber++;

    if (state.questionNumber > state.totalQuestions) {
      endGame();
    } else {
      generateQuestion();
    }
  }, 2000);
}

function showScreen(screen: HTMLElement): void {
  for (const s of [startScreen, gameScreen, completeScreen]) {
    s.classList.remove('active');
  }
  screen.classList.add('active');
}

function startGame(): void {
  state.score = 0;
  state.questionNumber = 1;
  state.frogPosition = 0;
  state.isJumping = false;

  scoreEl.textContent = '0';
  currentTableEl.textContent = state.currentTable.toString();

  createNumberLine();
  generateQuestion();
  showScreen(gameScreen);

  jumpBtn.classList.remove('disabled');
}

function endGame(): void {
  finalScoreEl.textContent = state.score.toString();
  completedTableEl.textContent = state.currentTable.toString();
  showScreen(completeScreen);
}

function nextTable(): void {
  if (state.currentTable < 10) {
    state.currentTable++;
    // Update selected button
    for (const btn of tableBtns) {
      btn.classList.remove('selected');
      if ((btn as HTMLElement).dataset.table === state.currentTable.toString()) {
        btn.classList.add('selected');
      }
    }
  }
  startGame();
}

// Event Listeners
for (const btn of tableBtns) {
  btn.addEventListener('click', () => {
    for (const b of tableBtns) b.classList.remove('selected');
    btn.classList.add('selected');
    state.currentTable = Number.parseInt((btn as HTMLElement).dataset.table || '2');
  });
}

jumpBtn.addEventListener('click', () => {
  if (!state.isJumping) {
    animateJumps();
  }
});

startBtn.addEventListener('click', startGame);

restartBtn.addEventListener('click', () => {
  showScreen(startScreen);
});

nextTableBtn.addEventListener('click', nextTable);

// Initialize
tableBtns[0]?.classList.add('selected');
