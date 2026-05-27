function resetGame() {
    loadGameProgress();
    currentMaxTurns = MAX_TURNS;
    gameState.turns = currentMaxTurns; 
    gameState.stage = 1;
    currentAnswer = STAGE_ANSWERS[1];
    gameState.inventory = { baekma: 0, soongsil: 0, shung: 1, bongsa: 3, tulip: 1 };
    gameState.history = [];
    gameState.gameWon = false;
    gameState.activeView = "map";
    gameState.isExploring = false;
    gameState.explorationTimer = 0;
    gameState.pendingBuildingId = null;
    gameState.winStreak = 0;
    updateDOMVisibility();
    saveGameProgress();
}

function nextStage() {
    gameState.stage += 1;
    currentMaxTurns = MAX_TURNS - (gameState.stage - 1) * 4; // 스테이지가 올라갈수록 턴 수 감소
    gameState.turns = currentMaxTurns; // 다음 스테이지 시작 시 기회 초기화
    currentAnswer = STAGE_ANSWERS[gameState.stage] || "진리";
    gameState.gameWon = false;
    gameState.history = []; // 이전 스테이지 추리 내역 초기화 (선택 사항)
    gameState.activeView = "map";
    gameState.isExploring = false;
    updateDOMVisibility();
    saveGameProgress();
}

function updateDOMVisibility() {
  if (gameState.activeView === "phone") {
    if (inputField && submitBtn) { inputField.show(); submitBtn.show(); }
  } else {
    if (inputField && submitBtn) { inputField.hide(); submitBtn.hide(); }
  }
}

// 💡 팝업 메시지를 등록하고 2초(120프레임) 타이머를 시작하는 함수
function showInGamePopup(msg) {
  gameState.popupMessage = msg;
  gameState.popupTimer = 120; 
}

// 💡 매 프레임마다 화면 최상단에 팝업을 그려주는 함수
function drawInGamePopup() {
  if (gameState.popupTimer > 0 && gameState.popupMessage) {
    push();
    rectMode(CENTER);
    
    // 화면 중앙에 반투명한 어두운 상자 배치
    fill(0, 220);
    noStroke();
    rect(width / 2, height / 2, 420, 100, 15);
    
    // 팝업 경고 텍스트
    fill(255);
    textSize(16);
    textAlign(CENTER, CENTER);
    text(gameState.popupMessage, width / 2, height / 2);
    
    pop();
    
    gameState.popupTimer--; // 프레임마다 타이머 차감
  } else {
    gameState.popupMessage = null;
  }
}