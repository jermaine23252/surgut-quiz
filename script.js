// ================================================================
// 1. ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ (состояние приложения)
// ================================================================
let userData = {};              // { name, className, school }
let shuffledQuestions = [];     // перемешанные вопросы
let currentIndex = 0;           // индекс текущего вопроса
let score = 0;                  // кол-во правильных ответов

// Ссылки на часто используемые DOM-элементы
const screenStart  = document.getElementById('screen-start');
const screenQuiz   = document.getElementById('screen-quiz');
const screenResult = document.getElementById('screen-result');


// ================================================================
// 2. ПЕРЕМЕШИВАНИЕ (алгоритм Фишера–Йетса)
// ================================================================
function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}


// ================================================================
// 3. ПЕРЕКЛЮЧЕНИЕ ЭКРАНОВ
// ================================================================
function showScreen(screenToShow) {
  [screenStart, screenQuiz, screenResult].forEach(s => s.classList.remove('active'));
  screenToShow.classList.add('active');
}


// ================================================================
// 4. СТАРТ ТЕСТА (сбор данных из формы)
// ================================================================
document.getElementById('btn-start').addEventListener('click', () => {
  const name   = document.getElementById('input-name').value.trim();
  const cls    = document.getElementById('input-class').value.trim();
  const school = document.getElementById('input-school').value.trim();
  const error  = document.getElementById('error-msg');

  if (name.length < 3) {
    error.textContent = 'Пожалуйста, введите ФИО (минимум 3 символа).';
    return;
  }
  error.textContent = '';

  userData = { name, className: cls || '—', school: school || '—' };

  shuffledQuestions = shuffle(questions);
  currentIndex = 0;
  score = 0;

  showScreen(screenQuiz);
  renderQuestion();
});


// ================================================================
// 5. ОТРИСОВКА ВОПРОСА
// ================================================================
function renderQuestion() {
  const q = shuffledQuestions[currentIndex];

  document.getElementById('question-counter').textContent =
    `Вопрос ${currentIndex + 1} из ${shuffledQuestions.length}`;
  document.getElementById('progress-fill').style.width =
    `${((currentIndex) / shuffledQuestions.length) * 100}%`;

  document.getElementById('question-text').textContent = q.question;

  document.getElementById('theory-block').classList.add('hidden');
  document.getElementById('btn-next').classList.add('hidden');

  const container = document.getElementById('options-container');
  container.innerHTML = '';

  q.options.forEach((optionText, index) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.textContent = optionText;
    btn.addEventListener('click', () => handleAnswer(index, btn));
    container.appendChild(btn);
  });
}


// ================================================================
// 6. ОБРАБОТКА ОТВЕТА
// ================================================================
function handleAnswer(selectedIndex, clickedBtn) {
  const q = shuffledQuestions[currentIndex];
  const allButtons = document.querySelectorAll('.option-btn');

  allButtons.forEach(b => b.disabled = true);

  if (selectedIndex === q.correctIndex) {
    score++;
    clickedBtn.classList.add('correct');
  } else {
    clickedBtn.classList.add('wrong');
    allButtons[q.correctIndex].classList.add('correct');
  }

    document.getElementById('theory-text').textContent = q.theory;

    const theoryImg = document.getElementById('theory-img');
    if (q.theoryImg) {
        theoryImg.src = q.theoryImg;
        theoryImg.classList.remove('hidden');
    } else {
        theoryImg.src = '';
        theoryImg.classList.add('hidden');
    }

    document.getElementById('theory-block').classList.remove('hidden');
    document.getElementById('btn-next').classList.remove('hidden');

}


// ================================================================
// 7. КНОПКА "СЛЕДУЮЩИЙ ВОПРОС"
// ================================================================
document.getElementById('btn-next').addEventListener('click', () => {
  currentIndex++;
  if (currentIndex < shuffledQuestions.length) {
    renderQuestion();
  } else {
    finishQuiz();
  }
});


// ================================================================
// 8. ФИНАЛ ТЕСТА
// ================================================================
function finishQuiz() {
  showScreen(screenResult);

  const total = shuffledQuestions.length;
  document.getElementById('result-name').textContent =
    `${userData.name}${userData.className !== '—' ? ', ' + userData.className : ''}`;
  document.getElementById('result-score').textContent = `${score}/${total}`;

  const percent = (score / total) * 100;
  let msg = '';
  if (percent === 100)      msg = '🏆 Идеально! Вы настоящий знаток истории города!';
  else if (percent >= 80)   msg = '🎉 Отличный результат!';
  else if (percent >= 60)   msg = '👍 Хорошо, но есть куда расти.';
  else if (percent >= 40)   msg = '📚 Стоит повторить материал.';
  else                      msg = '💪 Попробуйте ещё раз — всё получится!';
  document.getElementById('result-message').textContent = msg;

  drawCertificate();

  if (typeof ym === 'function') {
      ym(114786625, 'reachGoal', 'quiz_finished');
  }
}


// ================================================================
// 9. РИСОВАНИЕ ГРАМОТЫ НА CANVAS
// ================================================================
function drawCertificate() {
  const canvas = document.getElementById('certificate-canvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  const gradient = ctx.createLinearGradient(0, 0, W, H);
  gradient.addColorStop(0, '#fdfcf7');
  gradient.addColorStop(1, '#f3ede0');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 8;
  ctx.strokeRect(30, 30, W - 60, H - 60);

  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2;
  ctx.strokeRect(50, 50, W - 100, H - 100);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#1e3c72';

  ctx.font = 'bold 64px Georgia';
  ctx.fillText('ГРАМОТА', W / 2, 180);

  ctx.font = 'italic 26px Georgia';
  ctx.fillStyle = '#7a6a4d';
  ctx.fillText('за успешное прохождение теста', W / 2, 240);
  ctx.fillText('по истории города', W / 2, 280);

  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(300, 320);
  ctx.lineTo(900, 320);
  ctx.stroke();

  ctx.fillStyle = '#444';
  ctx.font = '24px Georgia';
  ctx.fillText('Выдана', W / 2, 380);

  ctx.fillStyle = '#1e3c72';
  ctx.font = 'bold 44px Georgia';
  ctx.fillText(userData.name, W / 2, 445);

  ctx.fillStyle = '#555';
  ctx.font = '22px Georgia';
  if (userData.className !== '—') {
    ctx.fillText(`Класс: ${userData.className}`, W / 2, 500);
  }
  if (userData.school !== '—') {
    ctx.fillText(`Учебное заведение: ${userData.school}`, W / 2, 540);
  }

  ctx.fillStyle = '#b8860b';
  ctx.font = 'bold 36px Georgia';
  ctx.fillText(`Результат: ${score} из ${shuffledQuestions.length}`, W / 2, 630);

  const date = new Date().toLocaleDateString('ru-RU', {
    day: 'numeric', month: 'long', year: 'numeric'
  });
  ctx.fillStyle = '#7a6a4d';
  ctx.font = 'italic 20px Georgia';
  ctx.fillText(date, W / 2, 760);
}


// ================================================================
// 10. СКАЧИВАНИЕ ГРАМОТЫ
// ================================================================
document.getElementById('btn-download').addEventListener('click', () => {
  const canvas = document.getElementById('certificate-canvas');
  const dataURL = canvas.toDataURL('image/png');

  const link = document.createElement('a');
  link.download = `Грамота_${userData.name.replace(/\s+/g, '_')}.png`;
  link.href = dataURL;
  link.click();
});


// ================================================================
// 11. ПЕРЕЗАПУСК
// ================================================================
document.getElementById('btn-restart').addEventListener('click', () => {
  document.getElementById('input-name').value = '';
  document.getElementById('input-class').value = '';
  document.getElementById('input-school').value = '';
  document.getElementById('error-msg').textContent = '';

  showScreen(screenStart);
});