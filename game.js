/* ==========================================================================
   Antigravity 3D Peg Solitaire - Game Engine
   ========================================================================== */

// --- 1. Constant Jumps Table (36 valid moves on a 15-hole board) ---
const JUMPS = [
  // Horizontal Jumps
  { from: 3, over: 4, to: 5 }, { from: 5, over: 4, to: 3 },
  { from: 6, over: 7, to: 8 }, { from: 8, over: 7, to: 6 },
  { from: 7, over: 8, to: 9 }, { from: 9, over: 8, to: 7 },
  { from: 10, over: 11, to: 12 }, { from: 12, over: 11, to: 10 },
  { from: 11, over: 12, to: 13 }, { from: 13, over: 12, to: 11 },
  { from: 12, over: 13, to: 14 }, { from: 14, over: 13, to: 12 },
  
  // Diagonal Down-Right Jumps (Col increases by 1 each step)
  { from: 0, over: 2, to: 5 }, { from: 5, over: 2, to: 0 },
  { from: 2, over: 5, to: 9 }, { from: 9, over: 5, to: 2 },
  { from: 5, over: 9, to: 14 }, { from: 14, over: 9, to: 5 },
  { from: 1, over: 4, to: 8 }, { from: 8, over: 4, to: 1 },
  { from: 4, over: 8, to: 13 }, { from: 13, over: 8, to: 4 },
  { from: 3, over: 7, to: 12 }, { from: 12, over: 7, to: 3 },
  
  // Diagonal Down-Left Jumps (Col stays same, Row increases by 1)
  { from: 0, over: 1, to: 3 }, { from: 3, over: 1, to: 0 },
  { from: 1, over: 3, to: 6 }, { from: 6, over: 3, to: 1 },
  { from: 3, over: 6, to: 10 }, { from: 10, over: 6, to: 3 },
  { from: 2, over: 4, to: 7 }, { from: 7, over: 4, to: 2 },
  { from: 4, over: 7, to: 11 }, { from: 11, over: 7, to: 4 },
  { from: 5, over: 8, to: 12 }, { from: 12, over: 8, to: 5 }
];

// --- 2. Hole Positions (Equilateral triangle percentage math) ---
const HOLE_COORDS = [
  { x: 50, y: 18 }, // Row 0
  { x: 42.5, y: 31 }, { x: 57.5, y: 31 }, // Row 1
  { x: 35, y: 44 }, { x: 50, y: 44 }, { x: 65, y: 44 }, // Row 2
  { x: 27.5, y: 57 }, { x: 42.5, y: 57 }, { x: 57.5, y: 57 }, { x: 72.5, y: 57 }, // Row 3
  { x: 20, y: 70 }, { x: 35, y: 70 }, { x: 50, y: 70 }, { x: 65, y: 70 }, { x: 80, y: 70 } // Row 4
];

// --- 3. Audio Synth (Native Web Audio API Synthesizer) ---
const AudioSynth = {
  ctx: null,
  
  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },
  
  playClick() {
    this.init();
    if (!game.soundEnabled) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = game.activeTheme === 'wood' ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(game.activeTheme === 'wood' ? 400 : 750, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.06);
    
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.06);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.07);
  },
  
  playJump() {
    this.init();
    if (!game.soundEnabled) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(550, ctx.currentTime + 0.18);
    osc.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + 0.35);
    
    gain.gain.setValueAtTime(0.01, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.38);
  },
  
  playLand() {
    this.init();
    if (!game.soundEnabled) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    if (game.activeTheme === 'wood') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(90, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(987.77, ctx.currentTime); // High resonant B5 ring
      osc.frequency.exponentialRampToValueAtTime(329.63, ctx.currentTime + 0.45);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    }
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.48);
  },
  
  playRemove() {
    this.init();
    if (!game.soundEnabled) return;
    const ctx = this.ctx;
    
    // Short pop white noise burst
    const bufferSize = ctx.sampleRate * 0.12;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + 0.12);
    
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    noise.stop(ctx.currentTime + 0.13);
  },
  
  playWin() {
    this.init();
    if (!game.soundEnabled) return;
    const ctx = this.ctx;
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // Beautiful C Major Ascending chord
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.1);
      
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + idx * 0.1 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.1 + 0.6);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.1);
      osc.stop(ctx.currentTime + idx * 0.1 + 0.65);
    });
  },
  
  playLose() {
    this.init();
    if (!game.soundEnabled) return;
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, ctx.currentTime); // A3
    osc.frequency.linearRampToValueAtTime(146.83, ctx.currentTime + 0.6); // D3 minor sweep
    
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.65);
  }
};

// --- 4. Main Game Object ---
const game = {
  board: Array(15).fill(null),
  selectedPegIndex: null,
  validMoves: [],
  
  // Game Stats
  pegsCount: 14,
  movesCount: 0,
  startTime: null,
  elapsedTimer: null,
  isGameOver: false,
  
  // Configuration
  startingEmptyHole: 0,
  activeTheme: 'wood',
  soundEnabled: true,
  
  // History stacks (Undo / Redo)
  history: [],
  redoStack: [],
  
  // 3D Camera Angles
  pitch: 42,
  yaw: -30,
  targetPitch: 42,
  targetYaw: -30,
  isDraggingCamera: false,
  justDragged: false,
  lastMouseX: 0,
  lastMouseY: 0,
  
  // Tutorial State
  tutorialStep: 0,
  tutorialActive: false,
  
  // Elements Cached
  elHolesContainer: null,
  elStatPegs: null,
  elStatMoves: null,
  elStatTime: null,
  elBtnUndo: null,
  elBtnRedo: null,
  
  // --- Initialization ---
  init() {
    this.cacheElements();
    this.renderHolesBase();
    this.bindEvents();
    this.setupCameraAnimationLoop();
    this.startNewGame();
  },
  
  cacheElements() {
    this.elHolesContainer = document.getElementById('holes-container');
    this.elStatPegs = document.getElementById('stat-pegs');
    this.elStatMoves = document.getElementById('stat-moves');
    this.elStatTime = document.getElementById('stat-time');
    this.elBtnUndo = document.getElementById('btn-undo');
    this.elBtnRedo = document.getElementById('btn-redo');
  },
  
  renderHolesBase() {
    this.elHolesContainer.innerHTML = '';
    HOLE_COORDS.forEach((coord, idx) => {
      const hole = document.createElement('div');
      hole.className = 'hole';
      hole.id = `hole-${idx}`;
      hole.style.left = `${coord.x}%`;
      hole.style.top = `${coord.y}%`;
      
      // Tap/click interaction handler for game moves
      hole.addEventListener('click', (e) => {
        e.stopPropagation();
        if (this.justDragged) return;
        this.handleHoleClick(idx);
      });
      
      this.elHolesContainer.appendChild(hole);
    });
  },
  
  // --- Start Game ---
  startNewGame() {
    clearInterval(this.elapsedTimer);
    this.elapsedTimer = null;
    this.startTime = null;
    this.isGameOver = false;
    this.selectedPegIndex = null;
    this.validMoves = [];
    this.movesCount = 0;
    this.history = [];
    this.redoStack = [];
    
    // Choose starting empty hole
    let emptyIndex = this.startingEmptyHole;
    if (emptyIndex === 'random') {
      emptyIndex = Math.floor(Math.random() * 15);
    }
    emptyIndex = parseInt(emptyIndex, 10);
    
    // Set board state: placing 14 pegs and 1 empty hole
    this.board = Array(15).fill(null).map((_, idx) => {
      if (idx === emptyIndex) return null;
      // Peg object
      return {
        id: idx,
        type: Math.random() > 0.5 ? 1 : 2 // 1 or 2 represents visual color variant
      };
    });
    
    this.pegsCount = 14;
    this.updateStatsUI();
    this.renderPegs();
    
    // Clear selection classes
    document.querySelectorAll('.hole').forEach(h => {
      h.classList.remove('valid-target');
    });
  },
  
  // --- Render Pegs on the Board ---
  renderPegs() {
    HOLE_COORDS.forEach((_, idx) => {
      const hole = document.getElementById(`hole-${idx}`);
      // Remove any existing peg elements
      const existingPeg = hole.querySelector('.peg');
      if (existingPeg) existingPeg.remove();
      
      const pegData = this.board[idx];
      if (pegData) {
        // Create 3D cylindrical peg assembly
        const peg = document.createElement('div');
        peg.className = 'peg';
        peg.id = `peg-${pegData.id}`;
        
        // Dynamic properties based on theme
        if (this.activeTheme === 'wood') {
          peg.style.setProperty('--peg-color', pegData.type === 1 ? 'var(--peg-color-1)' : 'var(--peg-color-2)');
          peg.style.setProperty('--peg-glow', pegData.type === 1 ? 'var(--peg-glow-1)' : 'var(--peg-glow-2)');
        } else if (this.activeTheme === 'neon') {
          peg.style.setProperty('--peg-color', pegData.type === 1 ? 'var(--peg-color-1)' : 'var(--peg-color-2)');
          peg.style.setProperty('--peg-glow', pegData.type === 1 ? 'var(--peg-glow-1)' : 'var(--peg-glow-2)');
        } else {
          // Glass Aurora Theme
          peg.style.setProperty('--peg-color', pegData.type === 1 ? 'var(--peg-color-1)' : 'var(--peg-color-2)');
          peg.style.setProperty('--peg-glow', pegData.type === 1 ? 'var(--peg-glow-1)' : 'var(--peg-glow-2)');
        }
        
        // 3D Shadow overlay
        const shadow = document.createElement('div');
        shadow.className = 'peg-shadow';
        peg.appendChild(shadow);
        
        // 3D Cylinder Shaft Column
        const cylinder = document.createElement('div');
        cylinder.className = 'peg-cylinder';
        
        for (let i = 1; i <= 6; i++) {
          const face = document.createElement('div');
          face.className = `peg-face peg-face-${i}`;
          cylinder.appendChild(face);
        }
        peg.appendChild(cylinder);
        
        // 3D Head Sphere cap
        const head = document.createElement('div');
        head.className = 'peg-head';
        peg.appendChild(head);
        
        hole.appendChild(peg);
      }
    });
  },
  
  // --- Game Interaction Handlers ---
  
  handleHoleClick(index) {
    if (this.isGameOver || this.tutorialActive) return;
    
    AudioSynth.init();
    
    const hasPeg = this.board[index] !== null;
    
    if (hasPeg) {
      // Clicked a peg: Toggle selection or select it
      if (!this.startTime) {
        this.startTimer();
      }
      AudioSynth.playClick();
      
      if (this.selectedPegIndex === index) {
        this.selectedPegIndex = null;
        this.validMoves = [];
      } else {
        this.selectedPegIndex = index;
        this.validMoves = this.getValidTargetsFor(index);
      }
      this.updateVisualHighlights();
    } else {
      // Clicked an empty hole: Try to jump
      if (this.selectedPegIndex !== null) {
        if (this.validMoves.includes(index)) {
          const jump = JUMPS.find(j => j.from === this.selectedPegIndex && j.to === index);
          if (jump) {
            this.executeMove(jump.from, jump.over, jump.to);
          }
        } else {
          // Clicked invalid empty space: clear selection
          this.selectedPegIndex = null;
          this.validMoves = [];
          this.updateVisualHighlights();
        }
      }
    }
  },
  
  // --- Game Move Mechanics ---
  
  getValidTargetsFor(fromIdx) {
    // A target is valid if:
    // 1. Target hole is empty
    // 2. Middle hole has a peg
    return JUMPS
      .filter(j => j.from === fromIdx && this.board[j.to] === null && this.board[j.over] !== null)
      .map(j => j.to);
  },
  
  executeMove(from, over, to, isSilent = false) {
    // Save state to History for Undo
    this.history.push(this.getBoardSnapshot());
    this.redoStack = []; // Clear redo stack on new moves
    
    // Update local variables
    const movingPeg = this.board[from];
    this.board[from] = null;
    
    // Remove middle jumped peg with nice visual collapse
    const overHole = document.getElementById(`hole-${over}`);
    const overPeg = overHole.querySelector('.peg');
    
    if (overPeg) {
      overPeg.classList.add('removing');
      if (!isSilent) AudioSynth.playRemove();
      // Remove element from DOM after transition
      setTimeout(() => {
        overPeg.remove();
      }, 350);
    }
    this.board[over] = null;
    
    // Animate moving peg in an arc through 3D space!
    const fromHole = document.getElementById(`hole-${from}`);
    const targetHole = document.getElementById(`hole-${to}`);
    
    this.animatePegJump(from, to, () => {
      // Position is updated in board model and rendered inside target hole
      this.board[to] = movingPeg;
      this.selectedPegIndex = null;
      this.validMoves = [];
      
      this.pegsCount--;
      this.movesCount++;
      
      this.updateStatsUI();
      this.renderPegs();
      this.updateVisualHighlights();
      
      // Check for Game Over condition (no valid moves left)
      if (this.checkGameOver()) {
        this.triggerGameOver();
      }
    });
  },
  
  // Dynamic 3D trajectory calculation
  animatePegJump(fromIdx, toIdx, onComplete) {
    const fromHole = document.getElementById(`hole-${fromIdx}`);
    const toHole = document.getElementById(`hole-${toIdx}`);
    const pegEl = fromHole.querySelector('.peg');
    
    if (!pegEl) return onComplete();
    
    AudioSynth.playJump();
    
    // Get locations of holes relative to their container viewport
    const fromRect = fromHole.getBoundingClientRect();
    const toRect = toHole.getBoundingClientRect();
    const dx = toRect.left - fromRect.left;
    const dy = toRect.top - fromRect.top;
    
    pegEl.classList.add('jumping');
    
    const startTime = performance.now();
    const duration = 400; // ms transition duration
    
    function frame(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Beautiful easeOutQuad style trajectory curves
      const t = progress;
      const x = dx * t;
      const y = dy * t;
      // Parabolic vertical arc (height peaks in the middle)
      const z = Math.sin(Math.PI * t) * 60 + 4;
      
      pegEl.style.transform = `translate3d(${x}px, ${y}px, ${z}px) scale(1.05)`;
      
      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        pegEl.classList.remove('jumping');
        pegEl.style.transform = '';
        AudioSynth.playLand();
        onComplete();
      }
    }
    
    requestAnimationFrame(frame);
  },
  
  // --- Undo & Redo Mechanics ---
  
  getBoardSnapshot() {
    return {
      board: JSON.parse(JSON.stringify(this.board)),
      pegsCount: this.pegsCount,
      movesCount: this.movesCount
    };
  },
  
  restoreBoardSnapshot(snapshot) {
    this.board = JSON.parse(JSON.stringify(snapshot.board));
    this.pegsCount = snapshot.pegsCount;
    this.movesCount = snapshot.movesCount;
    
    this.selectedPegIndex = null;
    this.validMoves = [];
    
    this.updateStatsUI();
    this.renderPegs();
    this.updateVisualHighlights();
  },
  
  undo() {
    if (this.history.length === 0 || this.isGameOver) return;
    
    // Save current to redo stack
    this.redoStack.push(this.getBoardSnapshot());
    
    // Load last state
    const previousState = this.history.pop();
    this.restoreBoardSnapshot(previousState);
    
    AudioSynth.playClick();
  },
  
  redo() {
    if (this.redoStack.length === 0 || this.isGameOver) return;
    
    // Save current to history
    this.history.push(this.getBoardSnapshot());
    
    // Load next state
    const nextState = this.redoStack.pop();
    this.restoreBoardSnapshot(nextState);
    
    AudioSynth.playClick();
  },
  
  // --- Game State Checks & Game Over ---
  
  checkGameOver() {
    // Check if any peg on the board can perform a valid jump
    for (let i = 0; i < 15; i++) {
      if (this.board[i] !== null) {
        const targets = this.getValidTargetsFor(i);
        if (targets.length > 0) return false;
      }
    }
    return true;
  },
  
  triggerGameOver() {
    this.isGameOver = true;
    clearInterval(this.elapsedTimer);
    this.elapsedTimer = null;
    
    // Determine evaluation ranking
    let rank = '';
    let desc = '';
    let medalClass = '';
    
    if (this.pegsCount === 1) {
      rank = "You're a Genius!";
      desc = "Incredible play! You mastered the puzzle and left exactly 1 peg on the board.";
      medalClass = 'gold';
      AudioSynth.playWin();
      // Confetti effect!
      this.triggerConfetti();
    } else if (this.pegsCount === 2) {
      rank = "You're Purty Smart";
      desc = "Outstanding performance! Just 2 pegs left. You are very close to genius status.";
      medalClass = 'silver';
      AudioSynth.playWin();
    } else if (this.pegsCount === 3) {
      rank = "Just Plain Average";
      desc = "Good effort! Leaving 3 pegs means you are average, but you can definitely do better.";
      medalClass = 'bronze';
      AudioSynth.playLose();
    } else {
      rank = "Eg-no-ra-mus!";
      desc = "Ouch! Leaving 4 or more pegs means you got thoroughly stuck. Give it another shot!";
      medalClass = 'bad';
      AudioSynth.playLose();
    }
    
    // Display Game Over Dialog Modal
    setTimeout(() => {
      const dialog = document.getElementById('dialog-gameover');
      
      document.getElementById('victory-rank').innerText = rank;
      document.getElementById('victory-message').innerText = desc;
      document.getElementById('v-pegs').innerText = this.pegsCount;
      document.getElementById('v-moves').innerText = this.movesCount;
      document.getElementById('v-time').innerText = this.elStatTime.innerText;
      
      const medal = document.getElementById('victory-medal');
      medal.className = `victory-medal ${medalClass}`;
      
      dialog.showModal();
    }, 800);
  },
  
  // --- Visual & Statistics Refreshes ---
  
  updateStatsUI() {
    this.elStatPegs.innerText = this.pegsCount;
    this.elStatMoves.innerText = this.movesCount;
    
    // Enable/disable history controls (desktop)
    this.elBtnUndo.disabled = this.history.length === 0;
    this.elBtnRedo.disabled = this.redoStack.length === 0;

    // Sync mobile bottom bar buttons
    const mUndo = document.getElementById('btn-undo-mobile');
    const mRedo = document.getElementById('btn-redo-mobile');
    if (mUndo) mUndo.disabled = this.history.length === 0;
    if (mRedo) mRedo.disabled = this.redoStack.length === 0;
  },
  
  updateVisualHighlights() {
    HOLE_COORDS.forEach((_, idx) => {
      const hole = document.getElementById(`hole-${idx}`);
      const peg = hole.querySelector('.peg');
      
      // Selected peg state class
      if (peg) {
        if (this.selectedPegIndex === idx) {
          peg.classList.add('selected');
        } else {
          peg.classList.remove('selected');
        }
      }
      
      // Highlight valid target holes
      if (this.validMoves.includes(idx)) {
        hole.classList.add('valid-target');
      } else {
        hole.classList.remove('valid-target');
      }
    });
  },
  
  // Game clock stopwatch timer
  startTimer() {
    this.startTime = Date.now();
    this.elapsedTimer = setInterval(() => {
      const elapsedMs = Date.now() - this.startTime;
      const totalSec = Math.floor(elapsedMs / 1000);
      const min = Math.floor(totalSec / 60).toString().padStart(2, '0');
      const sec = (totalSec % 60).toString().padStart(2, '0');
      this.elStatTime.innerText = `${min}:${sec}`;
    }, 1000);
  },
  
  // --- Theme Swapping Mechanics ---
  
  setTheme(themeName) {
    document.body.className = `theme-${themeName}`;
    this.activeTheme = themeName;
    
    // Update theme selector buttons active highlights
    document.querySelectorAll('.theme-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    
    const activeBtn = document.getElementById(`btn-theme-${themeName}`);
    if (activeBtn) activeBtn.classList.add('active');
    
    // Re-render pegs to apply theme textures/cylinders
    this.renderPegs();
    this.updateVisualHighlights();
  },
  
  // --- Dynamic 3D Camera Controls ---
  
  setupCameraAnimationLoop() {
    const boardContainer = document.getElementById('board-container');
    
    const loop = () => {
      if (!this.isDraggingCamera) {
        // Butter smooth inertia damping drift
        this.yaw += (this.targetYaw - this.yaw) * 0.15;
        this.pitch += (this.targetPitch - this.pitch) * 0.15;
      } else {
        // Fast tracking during drag
        this.yaw += (this.targetYaw - this.yaw) * 0.4;
        this.pitch += (this.targetPitch - this.pitch) * 0.4;
      }
      
      // Apply CSS 3D Rotations on board pedestal container
      boardContainer.style.transform = `rotateX(${this.pitch}deg) rotateY(0deg) rotateZ(${this.yaw}deg)`;
      requestAnimationFrame(loop);
    };
    
    requestAnimationFrame(loop);
  },
  
  resetCamera() {
    this.targetPitch = 42;
    this.targetYaw = -30;
    AudioSynth.playClick();
  },

  // --- Dynamic Board Scaling for Mobile ---
  updateBoardScale() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isLandscape = vw > vh;
    const isShortLandscape = vh <= 500 && isLandscape;

    let scale;
    if (isShortLandscape) {
      scale = Math.min(0.5, vh / 500 * 0.5);
    } else if (vw <= 430) {
      // Small phone portrait: scale relative to available width minus padding
      scale = Math.min(0.6, (vw - 40) / 400);
    } else if (vw <= 768) {
      // Normal phone portrait
      scale = Math.min(0.7, (vw - 60) / 400);
    } else {
      scale = 1;
    }

    document.documentElement.style.setProperty('--mobile-board-scale', scale);
  },
  
  // --- Binding UI Events ---
  
  bindEvents() {
    // Sound muter toggle
    document.getElementById('btn-mute').addEventListener('click', () => {
      this.soundEnabled = !this.soundEnabled;
      const icon = document.getElementById('mute-icon');
      if (this.soundEnabled) {
        icon.className = 'fa-solid fa-volume-high';
        AudioSynth.playClick();
      } else {
        icon.className = 'fa-solid fa-volume-xmark';
      }
    });
    
    // Reset Empty Hole Preset Selector
    document.getElementById('select-empty-hole').addEventListener('change', (e) => {
      this.startingEmptyHole = e.target.value;
      this.startNewGame();
      AudioSynth.playClick();
    });
    
    // Restart Button
    document.getElementById('btn-restart').addEventListener('click', () => {
      this.startNewGame();
      AudioSynth.playClick();
    });
    
    // Undo / Redo Click actions
    this.elBtnUndo.addEventListener('click', () => this.undo());
    this.elBtnRedo.addEventListener('click', () => this.redo());
    
    // Reset Camera button click
    document.getElementById('btn-reset-camera').addEventListener('click', () => this.resetCamera());
    
    // Theme Switchers
    document.getElementById('btn-theme-wood').addEventListener('click', () => this.setTheme('wood'));
    document.getElementById('btn-theme-neon').addEventListener('click', () => this.setTheme('neon'));
    document.getElementById('btn-theme-glass').addEventListener('click', () => this.setTheme('glass'));
    
    // Modal controls - Dialog tutorial
    const tutorialDialog = document.getElementById('dialog-tutorial');
    document.getElementById('btn-tutorial').addEventListener('click', () => {
      this.startTutorial();
      tutorialDialog.showModal();
      AudioSynth.playClick();
    });
    
    document.getElementById('btn-tutorial-prev').addEventListener('click', () => this.prevTutorialStep());
    document.getElementById('btn-tutorial-next').addEventListener('click', () => this.nextTutorialStep());
    
    // Bind all close buttons on modals
    document.querySelectorAll('.close-modal-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const dialog = e.target.closest('dialog');
        if (dialog) {
          dialog.close();
          this.tutorialActive = false;
          AudioSynth.playClick();
        }
      });
    });
    
    // Restart action on Game Over screen
    document.getElementById('btn-gameover-restart').addEventListener('click', () => {
      document.getElementById('dialog-gameover').close();
      this.startNewGame();
      AudioSynth.playClick();
    });
    
    // --- Setup 3D Orbiting Drag Rotations ---
    const viewport = document.querySelector('.scene-viewport');
    let draggedDistance = 0;
    let dragStartTime = 0;
    
    const handleDragStart = (clientX, clientY) => {
      this.isDraggingCamera = true;
      this.lastMouseX = clientX;
      this.lastMouseY = clientY;
      draggedDistance = 0;
      dragStartTime = Date.now();
      AudioSynth.init();
    };
    
    const handleDragMove = (clientX, clientY) => {
      if (!this.isDraggingCamera) return;
      
      const deltaX = clientX - this.lastMouseX;
      const deltaY = clientY - this.lastMouseY;
      
      draggedDistance += Math.abs(deltaX) + Math.abs(deltaY);
      
      this.targetYaw = this.yaw + deltaX * 0.45;
      this.targetPitch = Math.max(15, Math.min(75, this.pitch - deltaY * 0.4));
      
      this.lastMouseX = clientX;
      this.lastMouseY = clientY;
    };
    
    const handleDragEnd = () => {
      if (this.isDraggingCamera) {
        this.isDraggingCamera = false;
        const dragDuration = Date.now() - dragStartTime;
        // If they dragged more than 8 pixels or for more than 180ms, treat it as a drag, not a tap
        if (draggedDistance > 8 || dragDuration > 180) {
          this.justDragged = true;
          setTimeout(() => {
            this.justDragged = false;
          }, 80);
        }
      }
    };
    
    // Mouse Event Listeners
    viewport.addEventListener('mousedown', (e) => {
      handleDragStart(e.clientX, e.clientY);
    });
    
    window.addEventListener('mousemove', (e) => {
      handleDragMove(e.clientX, e.clientY);
    });
    
    window.addEventListener('mouseup', () => {
      handleDragEnd();
    });
    
    // Touch Event Listeners for Mobile devices
    viewport.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        handleDragStart(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    
    // NOTE: NOT passive — we need preventDefault() to stop page scrolling
    // while the user drags to rotate the board on mobile.
    window.addEventListener('touchmove', (e) => {
      if (this.isDraggingCamera && e.touches.length === 1) {
        e.preventDefault();
        handleDragMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: false });
    
    window.addEventListener('touchend', () => {
      handleDragEnd();
    });

    // --- Mobile Bottom Action Bar ---
    const btnUndoMobile = document.getElementById('btn-undo-mobile');
    const btnRedoMobile = document.getElementById('btn-redo-mobile');
    const btnRestartMobile = document.getElementById('btn-restart-mobile');

    if (btnUndoMobile) {
      btnUndoMobile.addEventListener('click', () => this.undo());
    }
    if (btnRedoMobile) {
      btnRedoMobile.addEventListener('click', () => this.redo());
    }
    if (btnRestartMobile) {
      btnRestartMobile.addEventListener('click', () => {
        this.startNewGame();
        AudioSynth.playClick();
      });
    }

    // --- Dynamic Board Scaling on Resize ---
    this.updateBoardScale();
    window.addEventListener('resize', () => this.updateBoardScale());
    window.addEventListener('orientationchange', () => {
      // Small delay to let the browser finish the orientation animation
      setTimeout(() => this.updateBoardScale(), 150);
    });
  },
  
  // --- 3D Confetti Particle Spawns (Victory reward) ---
  triggerConfetti() {
    const colors = ['#f59e0b', '#ef4444', '#10b981', '#3b82f6', '#ec4899', '#ffffff'];
    const container = document.body;
    
    for (let i = 0; i < 120; i++) {
      const piece = document.createElement('div');
      piece.style.position = 'fixed';
      piece.style.width = `${Math.random() * 10 + 6}px`;
      piece.style.height = `${Math.random() * 12 + 6}px`;
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.top = `-20px`;
      piece.style.borderRadius = '3px';
      piece.style.opacity = Math.random();
      piece.style.zIndex = '9999';
      piece.style.pointerEvents = 'none';
      
      const speed = Math.random() * 5 + 3;
      const angle = Math.random() * 360;
      const drift = Math.random() * 4 - 2;
      
      piece.animate([
        { transform: `translateY(0) rotate(0deg) translateX(0)` },
        { transform: `translateY(105vh) rotate(${angle + 360}deg) translateX(${drift * 100}px)` }
      ], {
        duration: speed * 1000,
        easing: 'cubic-bezier(0.1, 0.8, 0.25, 1)',
        iterations: 1,
        fill: 'forwards'
      });
      
      container.appendChild(piece);
      // Clean up element after animation finishes
      setTimeout(() => {
        piece.remove();
      }, speed * 1000);
    }
  },
  
  // --- 16. Step-by-Step Interactive Tutorial Overlay ---
  
  tutorialSteps: [
    {
      title: "Welcome to Peg Solitaire!",
      text: "This classic triangle board game has 15 holes. Today, 14 holes are filled with colorful 3D pegs, and exactly 1 hole is empty at the very top.",
      icon: "fa-solid fa-graduation-cap",
      setup: [0], // empty indices
      highlightPegs: [],
      highlightHoles: []
    },
    {
      title: "How Jumps Work",
      text: "A legal move consists of jumping a peg over an adjacent peg into an empty hole, removing the jumped peg. Let's make our first move! Select the peg in **Hole 3** or **Hole 5**.",
      icon: "fa-solid fa-angles-right",
      setup: [0],
      highlightPegs: [3, 5],
      highlightHoles: [0]
    },
    {
      title: "Taking a Jump",
      text: "If you select **Hole 3**, you can jump it over **Hole 1** into the empty **Hole 0**. Tap your target highlighted hole to initiate the jump!",
      icon: "fa-solid fa-arrows-to-dot",
      setup: [0],
      highlightPegs: [3],
      highlightHoles: [0]
    },
    {
      title: "Winning the Game",
      text: "Continue making jumps, removing pegs, and clearing the board. When no legal jumps remain, the game ends. Leave **exactly 1 peg** to prove you are a true GENIUS!",
      icon: "fa-solid fa-trophy",
      setup: [0],
      highlightPegs: [],
      highlightHoles: []
    }
  ],
  
  startTutorial() {
    this.tutorialStep = 0;
    this.tutorialActive = true;
    this.loadTutorialStep();
  },
  
  loadTutorialStep() {
    const step = this.tutorialSteps[this.tutorialStep];
    const prevBtn = document.getElementById('btn-tutorial-prev');
    const nextBtn = document.getElementById('btn-tutorial-next');
    
    prevBtn.disabled = this.tutorialStep === 0;
    nextBtn.innerText = this.tutorialStep === this.tutorialSteps.length - 1 ? "Finish" : "Next";
    
    // Set up step text content
    const content = document.getElementById('tutorial-step-content');
    content.innerHTML = `
      <div class="tutorial-graphic">
        <i class="${step.icon}"></i>
      </div>
      <h3 style="margin-top: 10px; font-weight: 700; color: var(--accent-color);">${step.title}</h3>
      <p class="tutorial-step-text" style="margin-top: 8px;">${step.text}</p>
    `;
    
    // Configure board state to match tutorial step demonstration
    this.board = Array(15).fill(null).map((_, idx) => {
      if (step.setup.includes(idx)) return null;
      return { id: idx, type: idx % 2 === 0 ? 1 : 2 };
    });
    this.renderPegs();
    
    // Apply highlight filters to board UI elements
    document.querySelectorAll('.hole').forEach(h => {
      h.classList.remove('highlight-node');
      h.classList.remove('valid-target');
    });
    
    step.highlightPegs.forEach(idx => {
      const hole = document.getElementById(`hole-${idx}`);
      hole.classList.add('highlight-node');
    });
    
    step.highlightHoles.forEach(idx => {
      const hole = document.getElementById(`hole-${idx}`);
      hole.classList.add('valid-target');
    });
  },
  
  nextTutorialStep() {
    AudioSynth.playClick();
    if (this.tutorialStep < this.tutorialSteps.length - 1) {
      this.tutorialStep++;
      this.loadTutorialStep();
    } else {
      document.getElementById('dialog-tutorial').close();
      this.tutorialActive = false;
      this.startNewGame();
    }
  },
  
  prevTutorialStep() {
    AudioSynth.playClick();
    if (this.tutorialStep > 0) {
      this.tutorialStep--;
      this.loadTutorialStep();
    }
  }
};

// Start the game system when loaded
window.addEventListener('DOMContentLoaded', () => {
  game.init();
});
