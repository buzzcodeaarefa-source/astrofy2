let currentQuestions = [];
let questionIndex = 0;
let score = 0;
let correctAnswers = 0;
let wrongAnswers = 0;
let timer;
let timeLeft = 10;
let isAnswered = false;

const subject = localStorage.getItem('selected_subject');
const level = parseInt(localStorage.getItem('current_quiz_level')) || 1;

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    initQuiz();
});

function initQuiz() {
    document.getElementById('quiz-subject').textContent = subject;
    document.getElementById('quiz-level').textContent = level;

    // Filter questions by level and subject
    currentQuestions = quizQuestions.filter(q => q.level === level && q.subject === subject);
    
    // Shuffle questions
    currentQuestions = currentQuestions.sort(() => Math.random() - 0.5).slice(0, 20);
    document.getElementById('total-q-num').textContent = currentQuestions.length;

    if (currentQuestions.length === 0) {
        alert("No questions found for this level. Expanding database...");
        window.location.href = 'levels.html';
        return;
    }

    loadQuestion();
}

function loadQuestion() {
    isAnswered = false;
    timeLeft = 10;
    document.getElementById('timer-display').textContent = timeLeft;
    document.getElementById('current-q-num').textContent = questionIndex + 1;
    document.getElementById('progress-fill').style.width = ((questionIndex) / currentQuestions.length * 100) + '%';

    const q = currentQuestions[questionIndex];
    document.getElementById('question-text').textContent = q.question;
    
    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = '';

    q.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = opt;
        btn.onclick = () => selectOption(btn, opt);
        optionsContainer.appendChild(btn);
    });

    startTimer();
}

function startTimer() {
    clearInterval(timer);
    timer = setInterval(() => {
        timeLeft--;
        document.getElementById('timer-display').textContent = timeLeft;
        
        if (timeLeft <= 3) {
            document.getElementById('timer-display').style.color = '#ff4b2b';
            SoundManager.playTick();
        } else {
            document.getElementById('timer-display').style.color = 'var(--primary-neon)';
        }

        if (timeLeft <= 0) {
            clearInterval(timer);
            autoNext();
        }
    }, 1000);
}

function selectOption(btn, choice) {
    if (isAnswered) return;
    isAnswered = true;
    clearInterval(timer);

    const q = currentQuestions[questionIndex];
    const allBtns = document.querySelectorAll('.option-btn');

    if (choice === q.answer) {
        btn.classList.add('correct');
        score += 10 + timeLeft; // Bonus for speed
        correctAnswers++;
        SoundManager.playCorrect();
    } else {
        btn.classList.add('wrong');
        wrongAnswers++;
        SoundManager.playWrong();
        allBtns.forEach(b => {
            if (b.textContent === q.answer) b.classList.add('correct');
        });
        document.getElementById('quiz-box').classList.add('shake-anim');
        setTimeout(() => document.getElementById('quiz-box').classList.remove('shake-anim'), 500);
    }

    setTimeout(() => {
        nextQuestion();
    }, 1500);
}

function autoNext() {
    wrongAnswers++;
    const q = currentQuestions[questionIndex];
    const allBtns = document.querySelectorAll('.option-btn');
    allBtns.forEach(b => {
        if (b.textContent === q.answer) b.classList.add('correct');
    });
    
    setTimeout(() => {
        nextQuestion();
    }, 1500);
}

function nextQuestion() {
    questionIndex++;
    if (questionIndex < currentQuestions.length) {
        loadQuestion();
    } else {
        finishQuiz();
    }
}

function finishQuiz() {
    const accuracy = Math.round((correctAnswers / currentQuestions.length) * 100);
    const quizResult = {
        level,
        subject,
        score,
        correctAnswers,
        wrongAnswers,
        accuracy,
        xpGained: score * 2
    };
    
    localStorage.setItem('last_quiz_result', JSON.stringify(quizResult));
    updateUserStats(quizResult);
    window.location.href = 'result.html';
}

function updateUserStats(result) {
    const user = JSON.parse(localStorage.getItem('astro_current_user'));
    user.xp += result.xpGained;
    user.quizzesPlayed += 1;
    user.coins += Math.floor(result.score / 5);
    
    // Update global accuracy (simple average)
    user.accuracy = Math.round((user.accuracy + result.accuracy) / 2);

    // Level up logic
    if (result.accuracy >= 70) {
        const nextLevel = result.level + 1;
        if (!user.unlockedLevels.includes(nextLevel) && nextLevel <= 10) {
            user.unlockedLevels.push(nextLevel);
            user.level = Math.max(user.level, nextLevel);
        }
    }

    localStorage.setItem('astro_current_user', JSON.stringify(user));
    
    // Update in users list
    const users = JSON.parse(localStorage.getItem('astro_users'));
    const index = users.findIndex(u => u.username === user.username);
    if (index !== -1) {
        users[index] = user;
        localStorage.setItem('astro_users', JSON.stringify(users));
    }
}
