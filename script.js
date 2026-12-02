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
    const imagesContainer = document.getElementById('theory-images');
    imagesContainer.innerHTML = '';

    if (q.theoryImg && q.theoryImg.length > 0) {
        q.theoryImg.forEach(imgSrc => {
            const img = document.createElement('img');
            img.src = imgSrc;
            img.alt = 'Иллюстрация к ответу';
            imagesContainer.appendChild(img);
        });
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

    const bg = new Image();
    bg.src = 'image/cert_ref.jpg'; // Если файл в PNG, напиши 'image/cert_ref.png'

    bg.onload = function () {
        // 1. Рисуем исходную картинку (сохраняются рамка, вензеля по углам и логотип сверху)
        ctx.drawImage(bg, 0, 0, W, H);

        // 2. Аккуратно перекрываем старый текст в центре светло-голубым фоном в тон макета
        const fillGrad = ctx.createLinearGradient(0, 140, 0, 800);
        fillGrad.addColorStop(0, '#eef5fa');
        fillGrad.addColorStop(0.5, '#e2eef7');
        fillGrad.addColorStop(1, '#dceaf5');

        ctx.fillStyle = fillGrad;
        ctx.beginPath();
        ctx.roundRect(235, 145, 730, 645, 30);
        ctx.fill();

        // Мягкое размытие краёв вставки, чтобы переход вообще не был заметен
        ctx.strokeStyle = 'rgba(226, 238, 247, 0.8)';
        ctx.lineWidth = 14;
        ctx.stroke();

        ctx.textAlign = 'center';

        // 3. Заголовок ГРАМОТА
        ctx.fillStyle = '#1b365d';
        ctx.font = 'bold 68px Georgia, serif';
        ctx.fillText('ГРАМОТА', W / 2, 215);

        // 4. Подзаголовок курсивом
        ctx.fillStyle = '#2c3e50';
        ctx.font = 'italic 28px Georgia, serif';
        ctx.fillText('за успешное прохождение теста', W / 2, 265);
        ctx.fillText('по истории города', W / 2, 302);

        // 5. Тонкая горизонтальная линия
        ctx.strokeStyle = '#4a6b82';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(280, 335);
        ctx.lineTo(920, 335);
        ctx.stroke();

        // 6. Надпись «Выдана» и ФИО участника
        ctx.fillStyle = '#222222';
        ctx.font = '24px Georgia, serif';
        ctx.fillText('Выдана', W / 2, 385);

        ctx.fillStyle = '#1b365d';
        ctx.font = 'bold 46px Georgia, serif';
        ctx.fillText(userData.name, W / 2, 445);

        // 7. Класс и учебное заведение
        ctx.fillStyle = '#222222';
        ctx.font = '24px Georgia, serif';
        let currentY = 495;

        if (userData.className && userData.className !== '-') {
            ctx.fillText(`Класс: ${userData.className}`, W / 2, currentY);
            currentY += 40;
        }
        if (userData.school && userData.school !== '-') {
            ctx.fillText(`Учебное заведение: ${userData.school}`, W / 2, currentY);
        }

        // 8. Золотой текст результата
        ctx.fillStyle = '#c59b27';
        ctx.font = 'bold 38px Georgia, serif';
        ctx.fillText(`Результат: ${score} из ${shuffledQuestions.length}`, W / 2, 645);

        // 9. Дата внизу курсивом
        const date = new Date().toLocaleDateString('ru-RU', {
            day: 'numeric', month: 'long', year: 'numeric'
        });
        ctx.fillStyle = '#222222';
        ctx.font = 'italic 22px Georgia, serif';
        ctx.fillText(date, W / 2, 770);
    };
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