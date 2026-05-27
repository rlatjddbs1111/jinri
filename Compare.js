// 핵심 변경 지점: 아이템 소모 및 힌트 결정 로직
const HINT_CONFIG = {
  jinri:    { name: "진리", icon: "✨" },
  baekma:   { name: "백마", icon: "🐴" },
  soongsil: { name: "숭실", icon: "🏫" },
  shung:    { name: "슝슝", icon: "🔄" },
  bongsa:   { name: "봉사", icon: "🤝" },
  tulip:    { name: "목튤립",icon: "🥀" }
};

function guessWordAction() {
  let val = inputField.value().trim();
  
  // 💡 1. 글자 수 검사 -> 커스텀 팝업
  if (val.length !== 2) {
    showInGamePopup("정확히 2글자를 입력해주세요!");
    inputField.value("");
    return;
  }
  
  // 💡 2. 완성형 한글 검사 -> 커스텀 팝업
  for (let ch of val) {
    if (!(ch >= '가' && ch <= '힣')) {
      showInGamePopup("올바른 완성형 한글을 입력해주세요!\n(자음/모음 낱자는 입력할 수 없습니다.)");
      inputField.value("");
      return;
    }
  }

  // 고정된 ANSWER_WORD 대신 현재 스테이지의 정답(currentAnswer)을 적용합니다.
  determineHintsForItemSystem(val, currentAnswer);
}

function determineHintsForItemSystem(guess, answer) {
  let guess_parsed = splitHangulWord(guess);
  let answer_parsed = splitHangulWord(answer);

  if (!guess_parsed || !answer_parsed) return;

  let hint_types = [];

  for (let i = 0; i < 2; i++) {
    // 1순위: 글자가 완벽히 일치하면 진리(✨)
    if (guess[i] === answer[i]) {
      hint_types.push("jinri");
      continue;
    }

    let gc = guess_parsed[i];
    let ac = answer_parsed[i];
    let other_ac = answer_parsed[1 - i]; // 다른 자리에 있는 글자의 정답 자소

    // 🎯 [버그 수정 1] 각 자소 위치별 1:1 정확한 비교 (응기 버그 해결)
    let cnt = 0;
    let cnt_other = 0;

    // 1. 제자리에 있는 글자(ac)와 위치별 정확한 비교
    if (gc.first && gc.first === ac.first) cnt++;
    if (gc.middle && gc.middle === ac.middle) cnt++;
    if (gc.final && gc.final === ac.final) cnt++;

    // 2. 다른 자리에 있는 글자(other_ac)와 자소 포함 여부 비교 (슝슝 판정용)
    let other_ac_arr = [other_ac.first, other_ac.middle, other_ac.final];
    if (gc.first && other_ac_arr.includes(gc.first)) cnt_other++;
    if (gc.middle && other_ac_arr.includes(gc.middle)) cnt_other++;
    if (gc.final && other_ac_arr.includes(gc.final)) cnt_other++;
    
    // 🎯 [버그 수정 2] 힌트 우선순위 조정 (봉사를 슝슝보다 먼저 검사)
    if (gc.first == ac.first && cnt >= 2) hint_types.push("baekma");
    else if (gc.first != ac.first && cnt >= 2) hint_types.push("soongsil");
    else if (cnt >= 1) hint_types.push("bongsa");      // 🔥 봉사(🤝)가 이제 우선권을 가집니다!
    else if (cnt_other >= 1) hint_types.push("shung"); // 🔥 제자리 매칭이 없을 때만 슝슝(🔄) 검사
    else hint_types.push("tulip");
  }

  let final_hint_icons = [];
  
  // 승리 조건: 두 글자 모두 진리 판정
  if (hint_types[0] === "jinri" && hint_types[1] === "jinri") {
    gameState.gameWon = true;
    gameState.activeView = "gameWin";
    
    // 🔥 [연승 반영] 단어 추리 성공 시 연승 증가!
    gameState.winStreak += 1;
    
    updateDOMVisibility(); // 괄호() 누락 수정 완료
    gameState.history.push({ guess: guess, hint: ["✨", "✨"] });
    
    saveGameProgress(); // 상태 실시간 저장
    return;
  }

  // --- 아이템 소모 및 하위 단계 체크 ---
// --- 아이템 소모 및 하위 단계 체크 ---
 // --- 아이템 소모 및 하위 단계 체크 ---
  for (let type of hint_types) {
    if (type === "jinri") {
      final_hint_icons.push("✨");
    } else {
      // 1. 해당 힌트 아이템이 인벤토리에 있으면 정상 소모하고 본래 아이콘 표시
      if (gameState.inventory[type] > 0) {
        gameState.inventory[type] -= 1;
        final_hint_icons.push(HINT_CONFIG[type].icon);
      } 
      // 2. 목튤립이 아닌데 아이템이 부족하고, 봉사(쿠션) 아이템이 있을 때 
      // 🤝 본래 아이콘 대신 봉사 아이콘을 그려서 대체 소모되었음을 명확히 알립니다!
      else if (type !== "tulip" && gameState.inventory["bongsa"] > 0) {
        gameState.inventory["bongsa"] -= 1;
        final_hint_icons.push(HINT_CONFIG["bongsa"].icon); // 🤝 봉사 아이콘 표시
      } 
      // 3. 목튤립인데 없거나, 다른 아이템인데 봉사마저 부족할 때는 정직하게 '?' 표시
      else {
        final_hint_icons.push("?");
      }
    }
  }

  // 턴 차감 및 기록 추가
  gameState.turns -= 1;
  gameState.history.push({ guess: guess, hint: final_hint_icons });
  
  // 입력창 초기화
  if (inputField) inputField.value("");
  
  // 턴 소모에 따른 게임 오버 조건 체크
  checkGameOverCondition();
  saveGameProgress(); // 상태 저장
}