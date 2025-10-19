// 게임 상태 변수
let score = 0;
let timeLeft = 30;
let isPlaying = false;
let moleTimer = null;
let countdownTimer = null;
let highScore = localStorage.getItem('moleHighScore') || 0;

// 이미지 설정
const targetImage = 'images/kpop.jpg'; // 점수를 주는 이미지
const distractorImages = [
    'images/Rumi1.jpeg',
    'images/jinu.jpeg',
    'images/mira.jpeg',
    'images/zoey.jpeg'
]; // 방해 이미지들

// DOM 요소
const startBtn = document.getElementById('start-btn');
const scoreDisplay = document.getElementById('score');
const timeDisplay = document.getElementById('time');
const highScoreDisplay = document.getElementById('high-score');
const holes = document.querySelectorAll('.hole');
const moles = document.querySelectorAll('.mole');
const bgm = document.getElementById('bgm');

// 각 두더지에 이미지 추가
moles.forEach(mole => {
    const img = document.createElement('img');
    img.draggable = false; // 드래그 방지
    mole.appendChild(img);
    
    // 드래그 시작 이벤트 방지
    img.addEventListener('dragstart', (e) => {
        e.preventDefault();
        return false;
    });
    
    // 컨텍스트 메뉴(우클릭) 방지
    img.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        return false;
    });
});

// 최고 기록 표시
highScoreDisplay.textContent = highScore;

// 게임 시작
startBtn.addEventListener('click', startGame);

function startGame() {
    if (isPlaying) return;
    
    // 게임 상태 초기화
    isPlaying = true;
    score = 0;
    timeLeft = 30;
    scoreDisplay.textContent = score;
    timeDisplay.textContent = timeLeft;
    startBtn.disabled = true;
    startBtn.textContent = '게임 중...';
    
    // 배경 음악 재생 (음악 파일이 있는 경우)
    if (bgm && bgm.src) {
        bgm.currentTime = 0;
        bgm.volume = 0.3;
        bgm.play().catch(e => console.log('음악 재생 실패:', e));
    }
    
    // 모든 두더지 숨기기
    moles.forEach(mole => {
        mole.classList.remove('up', 'whacked');
    });
    
    // 카운트다운 시작
    countdownTimer = setInterval(() => {
        timeLeft--;
        timeDisplay.textContent = timeLeft;
        
        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000);
    
    // 두더지 나타내기 시작
    popUpMole();
}

function popUpMole() {
    if (!isPlaying) return;
    
    // 랜덤한 구멍 선택
    const randomHole = Math.floor(Math.random() * holes.length);
    const mole = moles[randomHole];
    
    // 이미 나와있는 두더지는 건너뛰기
    if (mole.classList.contains('up')) {
        popUpMole();
        return;
    }
    
    // 랜덤하게 타겟 이미지 또는 방해 이미지 선택 (40% 타겟, 60% 방해)
    const isTarget = Math.random() < 0.4;
    const img = mole.querySelector('img');
    
    if (isTarget) {
        img.src = targetImage;
        mole.dataset.isTarget = 'true';
    } else {
        // 랜덤한 방해 이미지 선택
        const randomDistractor = distractorImages[Math.floor(Math.random() * distractorImages.length)];
        img.src = randomDistractor;
        mole.dataset.isTarget = 'false';
    }
    
    // 두더지 나타내기
    mole.classList.add('up');
    
    // 랜덤한 시간 후 두더지 숨기기 (400ms ~ 1100ms)
    const duration = Math.random() * 700 + 400;
    
    setTimeout(() => {
        if (mole.classList.contains('up') && !mole.classList.contains('whacked')) {
            mole.classList.remove('up');
        }
    }, duration);
    
    // 다음 두더지 나타내기 (300ms ~ 800ms 후)
    const nextPopTime = Math.random() * 500 + 300;
    moleTimer = setTimeout(popUpMole, nextPopTime);
}

// 두더지 클릭 이벤트
moles.forEach((mole, index) => {
    mole.addEventListener('click', () => {
        if (!isPlaying) return;
        if (!mole.classList.contains('up')) return;
        if (mole.classList.contains('whacked')) return;
        
        // 타겟 이미지인지 확인
        const isTarget = mole.dataset.isTarget === 'true';
        
        if (isTarget) {
            // 타겟 이미지 클릭 - 점수 증가
            score++;
            scoreDisplay.textContent = score;
            
            // 성공 효과음
            playSound(800, 0.3);
            
            // 성공 애니메이션
            holes[index].classList.add('hit');
        } else {
            // 방해 이미지 클릭 - 점수 감소 (최소 0)
            score = Math.max(0, score - 1);
            scoreDisplay.textContent = score;
            
            // 실패 효과음
            playSound(200, 0.2);
            
            // 실패 애니메이션
            holes[index].classList.add('miss');
            setTimeout(() => {
                holes[index].classList.remove('miss');
            }, 300);
        }
        
        // 두더지 숨기기 애니메이션
        mole.classList.add('whacked');
        mole.classList.remove('up');
        
        // 애니메이션 후 클래스 제거
        setTimeout(() => {
            mole.classList.remove('whacked');
            holes[index].classList.remove('hit');
        }, 300);
    });
});

function playSound(frequency = 800, volume = 0.3) {
    // 간단한 비프음 생성
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    } catch (e) {
        // 오디오 지원하지 않는 브라우저는 무시
    }
}

function endGame() {
    isPlaying = false;
    clearInterval(countdownTimer);
    clearTimeout(moleTimer);
    
    // 배경 음악 정지
    if (bgm) {
        bgm.pause();
    }
    
    // 모든 두더지 숨기기
    moles.forEach(mole => {
        mole.classList.remove('up', 'whacked');
    });
    
    // 최고 기록 업데이트
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('moleHighScore', highScore);
        highScoreDisplay.textContent = highScore;
        
        // 새 기록 축하 메시지
        setTimeout(() => {
            alert(`🎉 새로운 최고 기록! ${score}점을 달성했습니다!`);
        }, 100);
    } else {
        setTimeout(() => {
            alert(`게임 종료! 점수: ${score}점`);
        }, 100);
    }
    
    // 버튼 상태 복구
    startBtn.disabled = false;
    startBtn.textContent = '다시 시작';
}

// 키보드 단축키 (스페이스바로 게임 시작)
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !isPlaying) {
        e.preventDefault();
        startGame();
    }
});
