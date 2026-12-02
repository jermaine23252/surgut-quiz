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

    const logo = new Image();
    logo.src = 'image/logo.jpg'; // Поменяй на .jpg, если файл в формате JPG

    function renderAll(hasLogo) {
        // 1. Благородный светло-голубой фон как в твоём макете
        const bgGrad = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 750);
        bgGrad.addColorStop(0, '#f4f9fd');
        bgGrad.addColorStop(0.6, '#e2eef8');
        bgGrad.addColorStop(1, '#cbe0f2');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // 2. Двойная сине-золотая рамка
        ctx.strokeStyle = '#1b365d'; // Внешняя тёмно-синяя рамка
        ctx.lineWidth = 8;
        ctx.strokeRect(32, 32, W - 64, H - 64);

        ctx.strokeStyle = '#c59b27'; // Средняя золотая линия
        ctx.lineWidth = 2;
        ctx.strokeRect(46, 46, W - 92, H - 92);

        ctx.strokeStyle = '#4a77a8'; // Внутренняя голубая тонкая рамка
        ctx.lineWidth = 2;
        ctx.strokeRect(54, 54, W - 108, H - 108);

        // 3. Аккуратные угловые акценты в сине-золотом стиле
        const corners = [,
            [W - 54, 54, -1, 1],
            [54, H - 54, 1, -1],
            [W - 54, H - 54, -1, -1]
        ];
        corners.forEach(([cx, cy, dx, dy]) => {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(dx, dy);

            ctx.strokeStyle = '#1b365d';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(0, 75);
            ctx.quadraticCurveTo(25, 25, 75, 0);
            ctx.stroke();

            ctx.fillStyle = '#c59b27';
            ctx.beginPath();
            ctx.arc(24, 24, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });

        // 4. Рисуем эмблему сверху строго по кругу (отрезая белые края по бокам картинки)
        if (hasLogo) {
            const logoRadius = 64;
            const logoX = W / 2;
            const logoY = 105;

            ctx.save();
            ctx.beginPath();
            ctx.arc(logoX, logoY, logoRadius, 0, Math.PI * 2);
            ctx.closePath();
            ctx.clip();

            // Берём квадратную центральную область с эмблемой из исходного изображения
            const side = Math.min(logo.width, logo.height) * 0.94;
            const sx = (logo.width - side) / 2;
            const sy = (logo.height - side) / 2;
            ctx.drawImage(logo, sx, sy, side, side, logoX - logoRadius, logoY - logoRadius, logoRadius * 2, logoRadius * 2);
            ctx.restore();

            // Тонкая золотая окантовка вокруг эмблемы
            ctx.strokeStyle = '#c59b27';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(logoX, logoY, logoRadius, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.textAlign = 'center';

        // 5. Заголовок ГРАМОТА
        ctx.fillStyle = '#1b365d';
        ctx.font = 'bold 64px Georgia, serif';
        ctx.fillText('ГРАМОТА', W / 2, 245);

        // 6. Подзаголовок
        ctx.fillStyle = '#2c3e50';
        ctx.font = 'italic 26px Georgia, serif';
        ctx.fillText('за успешное прохождение краеведческой интернет-викторины', W / 2, 292);
        ctx.fillText('«Историческая память Сургута»', W / 2, 328);

        // 7. Разделительная линия с золотым ромбиком по центру
        ctx.strokeStyle = '#4a6b82';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(260, 358);
        ctx.lineTo(W / 2 - 15, 358);
        ctx.moveTo(W / 2 + 15, 358);
        ctx.lineTo(940, 358);
        ctx.stroke();

        ctx.fillStyle = '#c59b27';
        ctx.beginPath();
        ctx.moveTo(W / 2, 352);
        ctx.lineTo(W / 2 + 6, 358);
        ctx.lineTo(W / 2, 364);
        ctx.lineTo(W / 2 - 6, 358);
        ctx.closePath();
        ctx.fill();

        // 8. Надпись «Выдана» и ФИО участника
        ctx.fillStyle = '#333333';
        ctx.font = '24px Georgia, serif';
        ctx.fillText('Выдана', W / 2, 408);

        ctx.fillStyle = '#1b365d';
        ctx.font = 'bold 46px Georgia, serif';
        ctx.fillText(userData.name, W / 2, 468);

        // 9. Класс и учебное заведение
        ctx.fillStyle = '#222222';
        ctx.font = '24px Georgia, serif';
        let currentY = 518;

        if (userData.className && userData.className !== '-') {
            ctx.fillText(`Класс: ${userData.className}`, W / 2, currentY);
            currentY += 38;
        }
        if (userData.school && userData.school !== '-') {
            ctx.fillText(`Учебное заведение: ${userData.school}`, W / 2, currentY);
        }

        // 10. Золотой блок результата
        ctx.fillStyle = '#b8860b';
        ctx.font = 'bold 38px Georgia, serif';
        ctx.fillText(`Результат: ${score} из ${shuffledQuestions.length}`, W / 2, 650);

        // 11. Дата внизу курсивом
        const date = new Date().toLocaleDateString('ru-RU', {
            day: 'numeric', month: 'long', year: 'numeric'
        });
        ctx.fillStyle = '#2c3e50';
        ctx.font = 'italic 22px Georgia, serif';
        ctx.fillText(date, W / 2, 745);
    }

    logo.onload = () => renderAll(true);
    logo.onerror = () => renderAll(false);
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