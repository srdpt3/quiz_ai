// 게임 상태
let score = 0;
let currentQuestion = 1;
let totalQuestions = 10;
let streak = 0;
let bestStreak = 0;
let correctAnswers = 0;
let currentAnswer = null;
let difficulty = 'easy';
let enabledTypes = ['addition', 'subtraction', 'equation', 'wordProblem'];
let currentLanguage = 'ko'; // 'ko' 또는 'en'
let currentQuestionData = null; // 현재 문제 데이터 저장

// DOM 요소
const scoreEl = document.getElementById('score');
const currentQuestionEl = document.getElementById('current-question');
const streakEl = document.getElementById('streak');
const questionEl = document.getElementById('question');
const questionTypeEl = document.getElementById('question-type');
const answerInput = document.getElementById('answer-input');
const submitBtn = document.getElementById('submit-btn');
const optionsEl = document.getElementById('options');
const feedbackEl = document.getElementById('feedback');
const quizContainer = document.getElementById('quiz-container');
const resultContainer = document.getElementById('result-container');
const progressFill = document.getElementById('progress-fill');
const restartBtn = document.getElementById('restart-btn');
const difficultyBtns = document.querySelectorAll('.difficulty-btn');
const particlesEl = document.getElementById('particles');
const languageBtn = document.getElementById('language-btn');

// 난이도 설정
const difficultyRanges = {
    easy: { min: 1, max: 20 },
    medium: { min: 1, max: 50 },
    hard: { min: 1, max: 100 }
};

// 문제 유형
const problemTypes = {
    addition: { symbol: '+', name: '덧셈', emoji: '➕' },
    subtraction: { symbol: '-', name: '뺄셈', emoji: '➖' },
    multiplication: { symbol: '×', name: '곱셈', emoji: '✖️' },
    division: { symbol: '÷', name: '나눗셈', emoji: '➗' },
    comparison: { symbol: '?', name: '크기 비교', emoji: '🔢' },
    equation: { symbol: '=', name: '방정식', emoji: '🧮' },
    wordProblem: { symbol: '📝', name: '문장제', emoji: '📝' }
};

// 랜덤 숫자 생성
function getRandomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// 문장제 문제 생성
function generateWordProblem(range) {
    const templates = [
        {
            question: (a, b) => `철수는 사탕을 ${a}개 가지고 있었어요.\n영희가 사탕을 ${b}개 더 주었어요.\n철수는 사탕을 모두 몇 개 가지고 있나요?`,
            answer: (a, b) => a + b
        },
        {
            question: (a, b) => `바구니에 사과가 ${a}개 있었어요.\n${b}개를 먹었어요.\n남은 사과는 몇 개인가요?`,
            answer: (a, b) => a - b
        },
        {
            question: (a, b) => `한 상자에 연필이 ${a}자루씩 들어있어요.\n상자가 ${b}개 있으면 연필은 모두 몇 자루인가요?`,
            answer: (a, b) => a * b
        },
        {
            question: (a, b) => `민수는 구슬을 ${a}개 가지고 있어요.\n동생은 ${b}개 가지고 있어요.\n민수가 동생보다 몇 개 더 많이 가지고 있나요?`,
            answer: (a, b) => a - b
        },
        {
            question: (a, b) => `공원에 비둘기가 ${a}마리 있었어요.\n${b}마리가 더 날아왔어요.\n비둘기는 모두 몇 마리인가요?`,
            answer: (a, b) => a + b
        },
        {
            question: (a, b) => `책장에 책이 ${a}권 있었어요.\n친구에게 ${b}권을 빌려주었어요.\n남은 책은 몇 권인가요?`,
            answer: (a, b) => a - b
        },
        {
            question: (a, b) => `한 줄에 학생이 ${a}명씩 서 있어요.\n${b}줄이 있으면 학생은 모두 몇 명인가요?`,
            answer: (a, b) => a * b
        },
        // 더 어려운 문제들 추가
        {
            question: (a, b, c) => `과일 가게에 사과가 ${a}개, 배가 ${b}개, 귤이 ${c}개 있어요.\n과일은 모두 몇 개인가요?`,
            answer: (a, b, c) => a + b + c,
            threeNumbers: true
        },
        {
            question: (a, b, c) => `철수는 ${a}원을 가지고 있었어요.\n빵을 ${b}원에 사고, 우유를 ${c}원에 샀어요.\n남은 돈은 얼마인가요?`,
            answer: (a, b, c) => a - b - c,
            threeNumbers: true
        },
        {
            question: (a, b) => `한 봉지에 사탕이 ${a}개씩 들어있어요.\n${b}봉지를 샀다면 사탕은 모두 몇 개인가요?`,
            answer: (a, b) => a * b
        },
        {
            question: (a, b) => `학생 ${a}명이 의자에 ${b}명씩 앉으려고 해요.\n의자는 몇 개 필요한가요?`,
            answer: (a, b) => Math.ceil(a / b),
            division: true
        },
        {
            question: (a, b, c) => `상자에 공이 ${a}개 있었어요.\n${b}개를 더 넣었다가 ${c}개를 꺼냈어요.\n상자에 남은 공은 몇 개인가요?`,
            answer: (a, b, c) => a + b - c,
            threeNumbers: true
        },
        {
            question: (a, b) => `민지는 하루에 책을 ${a}쪽씩 읽어요.\n${b}일 동안 읽으면 몇 쪽을 읽나요?`,
            answer: (a, b) => a * b
        },
        {
            question: (a, b) => `초콜릿 ${a}개를 친구 ${b}명에게 똑같이 나누어 주려고 해요.\n한 명당 몇 개씩 받나요?`,
            answer: (a, b) => Math.floor(a / b),
            division: true
        }
    ];
    
    const template = templates[Math.floor(Math.random() * templates.length)];
    let num1, num2, num3;
    
    if (template.threeNumbers) {
        // 3개 숫자 사용
        num1 = getRandomNumber(Math.max(range.min, 10), range.max);
        num2 = getRandomNumber(range.min, Math.floor(range.max / 2));
        num3 = getRandomNumber(range.min, Math.floor(range.max / 2));
        return {
            question: template.question(num1, num2, num3),
            answer: template.answer(num1, num2, num3)
        };
    } else if (template.division) {
        // 나눗셈 문제
        num2 = getRandomNumber(2, 9);
        const quotient = getRandomNumber(2, 9);
        num1 = num2 * quotient;
        return {
            question: template.question(num1, num2),
            answer: template.answer(num1, num2)
        };
    } else if (template.answer(2, 3) === 6) {
        // 곱셈 문제
        num1 = getRandomNumber(2, 12);
        num2 = getRandomNumber(2, 12);
    } else if (template.answer(10, 5) === 5) {
        // 뺄셈 문제
        num1 = getRandomNumber(range.min + 5, range.max);
        num2 = getRandomNumber(range.min, num1);
    } else {
        // 덧셈 문제
        num1 = getRandomNumber(range.min, range.max);
        num2 = getRandomNumber(range.min, range.max);
    }
    
    return {
        question: template.question(num1, num2),
        answer: template.answer(num1, num2)
    };
}

// 문제 생성
function generateQuestion() {
    if (enabledTypes.length === 0) {
        alert('최소 하나의 문제 유형을 선택해주세요!');
        document.getElementById('type-addition').checked = true;
        enabledTypes = ['addition'];
    }

    const type = enabledTypes[Math.floor(Math.random() * enabledTypes.length)];
    const range = difficultyRanges[difficulty];
    
    let num1, num2, answer, questionText;
    
    switch(type) {
        case 'addition':
            num1 = getRandomNumber(range.min, range.max);
            num2 = getRandomNumber(range.min, range.max);
            answer = num1 + num2;
            const additionStories = [
                {
                    ko: `철수는 사탕을 ${num1}개 가지고 있었어요.\n영희가 사탕을 ${num2}개 더 주었어요.\n철수는 사탕을 모두 몇 개 가지고 있나요?`,
                    en: `Chulsoo had ${num1} candies.\nYounghee gave him ${num2} more candies.\nHow many candies does Chulsoo have in total?`
                },
                {
                    ko: `공원에 비둘기가 ${num1}마리 있었어요.\n${num2}마리가 더 날아왔어요.\n비둘기는 모두 몇 마리인가요?`,
                    en: `There were ${num1} pigeons in the park.\n${num2} more pigeons flew in.\nHow many pigeons are there in total?`
                },
                {
                    ko: `바구니에 사과가 ${num1}개 있었어요.\n${num2}개를 더 담았어요.\n사과는 모두 몇 개인가요?`,
                    en: `There were ${num1} apples in the basket.\nWe added ${num2} more apples.\nHow many apples are there in total?`
                },
                {
                    ko: `민지는 구슬을 ${num1}개 가지고 있었어요.\n생일 선물로 ${num2}개를 더 받았어요.\n민지의 구슬은 모두 몇 개인가요?`,
                    en: `Minji had ${num1} marbles.\nShe received ${num2} more marbles as a birthday gift.\nHow many marbles does Minji have in total?`
                }
            ];
            const addStory = additionStories[Math.floor(Math.random() * additionStories.length)];
            currentQuestionData = { ko: addStory.ko, en: addStory.en, type: 'addition' };
            questionText = addStory[currentLanguage];
            questionTypeEl.textContent = currentLanguage === 'ko' ? 
                `${problemTypes.addition.emoji} ${problemTypes.addition.name} 문장제` :
                `${problemTypes.addition.emoji} Addition Word Problem`;
            break;
            
        case 'subtraction':
            num1 = getRandomNumber(range.min, range.max);
            num2 = getRandomNumber(range.min, num1);
            answer = num1 - num2;
            const subtractionStories = [
                {
                    ko: `바구니에 사과가 ${num1}개 있었어요.\n${num2}개를 먹었어요.\n남은 사과는 몇 개인가요?`,
                    en: `There were ${num1} apples in the basket.\nWe ate ${num2} apples.\nHow many apples are left?`
                },
                {
                    ko: `책장에 책이 ${num1}권 있었어요.\n친구에게 ${num2}권을 빌려주었어요.\n남은 책은 몇 권인가요?`,
                    en: `There were ${num1} books on the shelf.\nI lent ${num2} books to a friend.\nHow many books are left?`
                }
            ];
            const subStory = subtractionStories[Math.floor(Math.random() * subtractionStories.length)];
            currentQuestionData = { ko: subStory.ko, en: subStory.en, type: 'subtraction' };
            questionText = subStory[currentLanguage];
            questionTypeEl.textContent = currentLanguage === 'ko' ? 
                `${problemTypes.subtraction.emoji} ${problemTypes.subtraction.name} 문장제` :
                `${problemTypes.subtraction.emoji} Subtraction Word Problem`;
            break;
            
        case 'multiplication':
            num1 = getRandomNumber(1, 12);
            num2 = getRandomNumber(1, 12);
            answer = num1 * num2;
            const multiplicationStories = [
                {
                    ko: `한 상자에 연필이 ${num1}자루씩 들어있어요.\n상자가 ${num2}개 있으면 연필은 모두 몇 자루인가요?`,
                    en: `There are ${num1} pencils in each box.\nIf there are ${num2} boxes, how many pencils are there in total?`
                },
                {
                    ko: `한 봉지에 사탕이 ${num1}개씩 들어있어요.\n${num2}봉지를 샀다면 사탕은 모두 몇 개인가요?`,
                    en: `There are ${num1} candies in each bag.\nIf you bought ${num2} bags, how many candies are there in total?`
                }
            ];
            const multStory = multiplicationStories[Math.floor(Math.random() * multiplicationStories.length)];
            currentQuestionData = { ko: multStory.ko, en: multStory.en, type: 'multiplication' };
            questionText = multStory[currentLanguage];
            questionTypeEl.textContent = currentLanguage === 'ko' ? 
                `${problemTypes.multiplication.emoji} ${problemTypes.multiplication.name} 문장제` :
                `${problemTypes.multiplication.emoji} Multiplication Word Problem`;
            break;
            
        case 'division':
            num2 = getRandomNumber(2, 12);
            const quotient = getRandomNumber(1, 12);
            num1 = num2 * quotient;
            answer = quotient;
            const divisionStories = [
                {
                    ko: `초콜릿 ${num1}개를 친구 ${num2}명에게 똑같이 나누어 주려고 해요.\n한 명당 몇 개씩 받나요?`,
                    en: `We want to share ${num1} chocolates equally among ${num2} friends.\nHow many chocolates does each person get?`
                },
                {
                    ko: `사탕 ${num1}개를 ${num2}개씩 봉지에 담으려고 해요.\n몇 봉지가 필요한가요?`,
                    en: `We want to put ${num1} candies into bags with ${num2} candies each.\nHow many bags do we need?`
                }
            ];
            const divStory = divisionStories[Math.floor(Math.random() * divisionStories.length)];
            currentQuestionData = { ko: divStory.ko, en: divStory.en, type: 'division' };
            questionText = divStory[currentLanguage];
            questionTypeEl.textContent = currentLanguage === 'ko' ? 
                `${problemTypes.division.emoji} ${problemTypes.division.name} 문장제` :
                `${problemTypes.division.emoji} Division Word Problem`;
            break;
            
        case 'comparison':
            num1 = getRandomNumber(range.min, range.max);
            num2 = getRandomNumber(range.min, range.max);
            const comparisonStories = [
                {
                    ko: `철수는 사탕을 ${num1}개 가지고 있어요.\n영희는 사탕을 ${num2}개 가지고 있어요.\n누가 사탕을 더 많이 가지고 있나요?\n(철수 > 영희, 같음 =, 철수 < 영희)`,
                    en: `Chulsoo has ${num1} candies.\nYounghee has ${num2} candies.\nWho has more candies?\n(Chulsoo > Younghee, Equal =, Chulsoo < Younghee)`
                }
            ];
            const compStory = comparisonStories[0];
            currentQuestionData = { ko: compStory.ko, en: compStory.en, type: 'comparison' };
            questionText = compStory[currentLanguage];
            questionTypeEl.textContent = currentLanguage === 'ko' ? 
                `${problemTypes.comparison.emoji} ${problemTypes.comparison.name} 문장제` :
                `${problemTypes.comparison.emoji} Comparison Word Problem`;
            
            // 크기 비교는 선택지 방식
            generateComparisonOptions(num1, num2);
            questionEl.textContent = questionText;
            answerInput.style.display = 'none';
            submitBtn.style.display = 'none';
            return;
            
        case 'equation':
            // 방정식 문제를 문장제로
            const eqTypes = ['addition', 'subtraction', 'multiplication', 'complex'];
            const eqType = eqTypes[Math.floor(Math.random() * eqTypes.length)];
            
            if (eqType === 'addition') {
                answer = getRandomNumber(range.min, range.max);
                num2 = getRandomNumber(range.min, range.max);
                num1 = answer + num2;
                const addEqStories = [
                    `철수는 구슬을 몇 개 가지고 있었어요.\n영희가 ${num2}개를 더 주었더니 모두 ${num1}개가 되었어요.\n철수는 처음에 구슬을 몇 개 가지고 있었나요?`,
                    `상자에 사과가 몇 개 있었어요.\n${num2}개를 더 넣었더니 ${num1}개가 되었어요.\n처음에 사과는 몇 개 있었나요?`
                ];
                questionText = addEqStories[Math.floor(Math.random() * addEqStories.length)];
            } else if (eqType === 'subtraction') {
                num1 = getRandomNumber(range.min, range.max);
                answer = getRandomNumber(range.min, num1);
                num2 = num1 - answer;
                const subEqStories = [
                    `민지는 처음에 사탕을 몇 개 가지고 있었어요.\n${num2}개를 먹었더니 ${answer}개가 남았어요.\n처음에 사탕은 몇 개 있었나요?`,
                    `책장에 책이 ${num1}권 있었어요.\n몇 권을 빌려주었더니 ${answer}권이 남았어요.\n몇 권을 빌려주었나요?`
                ];
                questionText = subEqStories[Math.floor(Math.random() * subEqStories.length)];
            } else if (eqType === 'multiplication') {
                answer = getRandomNumber(2, 12);
                num2 = getRandomNumber(2, 9);
                num1 = answer * num2;
                const multEqStories = [
                    `한 상자에 연필이 몇 자루씩 들어있어요.\n상자가 ${num2}개 있는데 연필이 모두 ${num1}자루예요.\n한 상자에 연필은 몇 자루씩 들어있나요?`,
                    `한 봉지에 사탕이 ${num2}개씩 들어있어요.\n몇 봉지를 샀더니 사탕이 모두 ${num1}개예요.\n몇 봉지를 샀나요?`
                ];
                questionText = multEqStories[Math.floor(Math.random() * multEqStories.length)];
            } else {
                // 복잡한 방정식을 문장제로
                const a = getRandomNumber(5, 15);
                const b = getRandomNumber(1, 10);
                answer = getRandomNumber(range.min, range.max);
                const result = answer + a - b;
                questionText = `수민이는 구슬을 몇 개 가지고 있었어요.\n친구가 ${a}개를 주었다가 ${b}개를 다시 가져갔어요.\n그랬더니 ${result}개가 되었어요.\n수민이는 처음에 구슬을 몇 개 가지고 있었나요?`;
            }
            questionTypeEl.textContent = `${problemTypes.equation.emoji} ${problemTypes.equation.name} 문장제`;
            break;
            
        case 'wordProblem':
            // 문장제 문제
            const wordProblems = generateWordProblem(range);
            questionText = wordProblems.question;
            answer = wordProblems.answer;
            questionTypeEl.textContent = `${problemTypes.wordProblem.emoji} ${problemTypes.wordProblem.name}`;
            break;
    }
    
    currentAnswer = answer;
    questionEl.textContent = questionText;
    answerInput.style.display = 'block';
    submitBtn.style.display = 'block';
    answerInput.value = '';
    answerInput.focus();
    feedbackEl.textContent = '';
    feedbackEl.className = 'feedback';
    optionsEl.innerHTML = '';
}

// 크기 비교 선택지 생성
function generateComparisonOptions(num1, num2) {
    const options = ['<', '=', '>'];
    let correctOption;
    
    if (num1 < num2) correctOption = '<';
    else if (num1 === num2) correctOption = '=';
    else correctOption = '>';
    
    currentAnswer = correctOption;
    
    optionsEl.innerHTML = '';
    options.forEach(option => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = option;
        btn.onclick = () => checkComparisonAnswer(option, btn);
        optionsEl.appendChild(btn);
    });
}

// 크기 비교 답 확인
function checkComparisonAnswer(selected, btn) {
    const isCorrect = selected === currentAnswer;
    
    // 모든 버튼 비활성화
    document.querySelectorAll('.option-btn').forEach(b => {
        b.style.pointerEvents = 'none';
        if (b.textContent === currentAnswer) {
            b.classList.add('correct');
        } else if (b === btn && !isCorrect) {
            b.classList.add('wrong');
        }
    });
    
    handleAnswer(isCorrect);
}

// 답 확인
function checkAnswer() {
    const userAnswer = parseInt(answerInput.value);
    
    if (isNaN(userAnswer)) {
        feedbackEl.textContent = '숫자를 입력해주세요!';
        feedbackEl.className = 'feedback wrong';
        return;
    }
    
    const isCorrect = userAnswer === currentAnswer;
    handleAnswer(isCorrect);
}

// 답 처리
function handleAnswer(isCorrect) {
    if (isCorrect) {
        score += 10;
        correctAnswers++;
        streak++;
        bestStreak = Math.max(bestStreak, streak);
        
        feedbackEl.textContent = getCorrectMessage();
        feedbackEl.className = 'feedback correct';
        
        createParticles('🎉');
        playSound('correct');
    } else {
        streak = 0;
        feedbackEl.textContent = getWrongMessage();
        feedbackEl.className = 'feedback wrong';
        
        playSound('wrong');
    }
    
    updateStats();
    
    setTimeout(() => {
        currentQuestion++;
        
        if (currentQuestion > totalQuestions) {
            showResults();
        } else {
            generateQuestion();
        }
    }, 2000);
}

// 통계 업데이트
function updateStats() {
    scoreEl.textContent = score;
    currentQuestionEl.textContent = currentQuestion;
    streakEl.textContent = streak;
    progressFill.style.width = `${(currentQuestion / totalQuestions) * 100}%`;
}

// 정답 메시지
function getCorrectMessage() {
    const messages = [
        '🎉 정답이에요!',
        '👏 잘했어요!',
        '⭐ 훌륭해요!',
        '🌟 완벽해요!',
        '💯 최고예요!',
        '🏆 대단해요!',
        '✨ 멋져요!',
        '🎊 굉장해요!'
    ];
    return messages[Math.floor(Math.random() * messages.length)];
}

// 오답 메시지
function getWrongMessage() {
    const messages = [
        `😅 아쉬워요! 정답은 ${currentAnswer}이에요.`,
        `💪 다음엔 할 수 있어요! 정답: ${currentAnswer}`,
        `🤔 조금 아쉬워요. 정답: ${currentAnswer}`,
        `📚 다시 한번! 정답은 ${currentAnswer}이에요.`
    ];
    return messages[Math.floor(Math.random() * messages.length)];
}

// 파티클 효과
function createParticles(emoji) {
    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.textContent = emoji;
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.top = `${Math.random() * 100}%`;
        particle.style.animationDelay = `${Math.random() * 0.5}s`;
        particlesEl.appendChild(particle);
        
        setTimeout(() => particle.remove(), 3000);
    }
}

// 소리 효과 (간단한 비프음)
function playSound(type) {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    if (type === 'correct') {
        oscillator.frequency.value = 800;
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
    } else {
        oscillator.frequency.value = 200;
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.2);
    }
}

// 결과 표시
function showResults() {
    quizContainer.classList.add('hidden');
    resultContainer.classList.remove('hidden');
    
    const accuracy = Math.round((correctAnswers / totalQuestions) * 100);
    
    document.getElementById('final-score').textContent = score;
    document.getElementById('accuracy').textContent = accuracy;
    document.getElementById('best-streak').textContent = bestStreak;
    
    let emoji, title, message;
    
    if (accuracy === 100) {
        emoji = '🏆';
        title = '완벽해요!';
        message = '모든 문제를 맞혔어요! 정말 대단해요! 🎉';
    } else if (accuracy >= 80) {
        emoji = '🌟';
        title = '훌륭해요!';
        message = '정말 잘했어요! 조금만 더 노력하면 완벽해질 거예요! 💪';
    } else if (accuracy >= 60) {
        emoji = '👍';
        title = '잘했어요!';
        message = '좋은 결과예요! 계속 연습하면 더 잘할 수 있어요! 📚';
    } else {
        emoji = '💪';
        title = '힘내세요!';
        message = '괜찮아요! 다시 도전해보세요! 연습하면 실력이 늘어요! 🌈';
    }
    
    document.getElementById('result-emoji').textContent = emoji;
    document.getElementById('result-title').textContent = title;
    document.getElementById('result-message').textContent = message;
    
    createParticles('🎊');
}

// 게임 재시작
function restartGame() {
    score = 0;
    currentQuestion = 1;
    streak = 0;
    bestStreak = 0;
    correctAnswers = 0;
    
    updateStats();
    
    resultContainer.classList.add('hidden');
    quizContainer.classList.remove('hidden');
    
    generateQuestion();
}

// 난이도 변경
difficultyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        difficultyBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        difficulty = btn.dataset.level;
        
        // 현재 문제가 1번이면 새로운 문제 생성
        if (currentQuestion === 1) {
            generateQuestion();
        }
    });
});

// 문제 유형 체크박스
document.querySelectorAll('.type-checkboxes input[type="checkbox"]').forEach(checkbox => {
    checkbox.addEventListener('change', () => {
        enabledTypes = [];
        
        if (document.getElementById('type-addition').checked) {
            enabledTypes.push('addition');
        }
        if (document.getElementById('type-subtraction').checked) {
            enabledTypes.push('subtraction');
        }
        if (document.getElementById('type-multiplication').checked) {
            enabledTypes.push('multiplication');
        }
        if (document.getElementById('type-division').checked) {
            enabledTypes.push('division');
        }
        if (document.getElementById('type-comparison').checked) {
            enabledTypes.push('comparison');
        }
        if (document.getElementById('type-equation').checked) {
            enabledTypes.push('equation');
        }
        if (document.getElementById('type-wordProblem').checked) {
            enabledTypes.push('wordProblem');
        }
        
        // 현재 문제가 1번이면 새로운 문제 생성
        if (currentQuestion === 1) {
            generateQuestion();
        }
    });
});

// 이벤트 리스너
submitBtn.addEventListener('click', checkAnswer);
answerInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        checkAnswer();
    }
});
restartBtn.addEventListener('click', restartGame);

// 언어 전환 기능
languageBtn.addEventListener('click', () => {
    currentLanguage = currentLanguage === 'ko' ? 'en' : 'ko';
    
    // 버튼 텍스트 변경
    languageBtn.textContent = currentLanguage === 'ko' ? '🇺🇸 English' : '🇰🇷 한국어';
    
    // UI 텍스트 업데이트
    updateUILanguage();
    
    // 현재 문제를 다른 언어로 표시
    if (currentQuestionData) {
        questionEl.textContent = currentQuestionData[currentLanguage];
        // 문제 유형도 업데이트
        const typeText = currentQuestionData.type;
        if (typeText === 'addition') {
            questionTypeEl.textContent = currentLanguage === 'ko' ? 
                `${problemTypes.addition.emoji} ${problemTypes.addition.name} 문장제` :
                `${problemTypes.addition.emoji} Addition Word Problem`;
        }
        // 다른 유형들도 필요시 추가
    }
});

// UI 언어 업데이트 함수
function updateUILanguage() {
    const translations = {
        ko: {
            title: '🎓 초등 2학년 수학 퀴즈',
            score: '점수',
            question: '문제',
            streak: '연속 정답',
            submit: '확인',
            placeholder: '답을 입력하세요'
        },
        en: {
            title: '🎓 2nd Grade Math Quiz',
            score: 'Score',
            question: 'Question',
            streak: 'Streak',
            submit: 'Submit',
            placeholder: 'Enter your answer'
        }
    };
    
    const t = translations[currentLanguage];
    document.getElementById('main-title').textContent = t.title;
    document.getElementById('label-score').textContent = t.score;
    document.getElementById('label-question').textContent = t.question;
    document.getElementById('label-streak').textContent = t.streak;
    submitBtn.textContent = t.submit;
    answerInput.placeholder = t.placeholder;
}

// 초기 문제 생성
generateQuestion();
