// --- ДАННЫЕ ПОЛЬЗОВАТЕЛЕЙ ---
const users = {
    parent_demo: {
        name: "Елена Смирнова",
        role: "parent",
        childName: "Артём",
        group: "A-1",
        avatar: "👪"
    },
    student_artem: {
        name: "Артём Смирнов",
        role: "student",
        age: 10,
        group: "A-1",
        avatar: "🧑‍🎓"
    },
    tutor_anna: {
        name: "Анна Васильева",
        role: "tutor",
        subject: "Python, Web-разработка",
        avatar: "👩‍🏫"
    }
};

// --- РАСПИСАНИЕ ---
const scheduleData = [
    { day: "Понедельник", time: "16:00 - 17:30", topic: "Python start: алгоритмы", group: "A-1", teacher: "Анна В." },
    { day: "Среда", time: "17:00 - 18:30", topic: "Веб-дизайн / HTML/CSS", group: "A-1", teacher: "Максим К." },
    { day: "Пятница", time: "15:00 - 16:30", topic: "Разработка игр Roblox", group: "A-1", teacher: "Дмитрий П." },
    { day: "Вторник", time: "14:00 - 15:30", topic: "3D-моделирование в Blender", group: "B-2", teacher: "Елена С." },
    { day: "Четверг", time: "17:30 - 19:00", topic: "Кибербезопасность", group: "B-2", teacher: "Игорь М." }
];

// --- ДОМАШНИЕ ЗАДАНИЯ ---
const homeworkData = [
    { id: 1, title: "Создать простую анимацию в Scratch", due: "до 25 мая", status: "на проверке", group: "A-1", description: "Использовать циклы и условия" },
    { id: 2, title: "Решить 5 задач по циклам (Python)", due: "до 28 мая", status: "не сдано", group: "A-1", description: "Файл в личном кабинете" },
    { id: 3, title: "Макет сайта (Figma)", due: "до 30 мая", status: "выполнено", group: "A-1", description: "Сдать ссылкой на макет" },
    { id: 4, title: "Создать персонажа в Blender", due: "до 2 июня", status: "не сдано", group: "B-2", description: "Базовый меш" },
    { id: 5, title: "Настройка паролей", due: "до 1 июня", status: "на проверке", group: "B-2", description: "Доклад" }
];

// --- АБОНЕМЕНТ (для родителя и ученика) ---
let subscription = {
    lessonsLeft: 8,
    totalLessonsPackage: 12,
    nextPaymentDate: "2026-06-10",
    paymentAmount: 5900
};

// --- СОСТОЯНИЕ ПРИЛОЖЕНИЯ ---
let currentUser = null;
let showPaymentWidget = false;

// --- ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ---
function getPaymentReminder() {
    const daysUntilPayment = Math.ceil((new Date(subscription.nextPaymentDate) - new Date()) / (1000 * 3600 * 24));
    if (subscription.lessonsLeft <= 2) {
        return { type: "critical", message: `⚠️ Осталось всего ${subscription.lessonsLeft} занятий! Рекомендуем продлить абонемент.`, urgent: true };
    } else if (daysUntilPayment <= 7 && daysUntilPayment > 0) {
        return { type: "reminder", message: `📅 Через ${daysUntilPayment} дня(ей) списание ${subscription.paymentAmount}₽ за следующий месяц.`, urgent: false };
    } else if (daysUntilPayment <= 0 && subscription.lessonsLeft < 4) {
        return { type: "overdue", message: `⏰ Просрочка оплаты! Пожалуйста, пополните баланс.`, urgent: true };
    }
    return null;
}

function processPayment(amount) {
    if (amount === 5900) {
        subscription.lessonsLeft += 4;
        let nextDate = new Date(subscription.nextPaymentDate);
        nextDate.setMonth(nextDate.getMonth() + 1);
        subscription.nextPaymentDate = nextDate.toISOString().split('T')[0];
        alert(`✅ Оплата ${amount}₽ прошла успешно! Добавлено 4 урока. Осталось занятий: ${subscription.lessonsLeft}`);
        renderDashboard();
    } else if (amount === 11800) {
        subscription.lessonsLeft += 8;
        let nextDate = new Date(subscription.nextPaymentDate);
        nextDate.setMonth(nextDate.getMonth() + 2);
        subscription.nextPaymentDate = nextDate.toISOString().split('T')[0];
        alert(`✅ Оплачен полный пакет на 8 уроков! Осталось ${subscription.lessonsLeft} занятий.`);
        renderDashboard();
    } else {
        alert("Выберите сумму для оплаты");
    }
}

// --- ОТРИСОВКА ДАШБОРДА ---
function renderDashboard() {
    const container = document.getElementById("dynamicContent");
    if (!container || !currentUser) return;

    const role = currentUser.role;
    const reminder = (role !== "tutor") ? getPaymentReminder() : null;

    // Фильтрация по группе для родителя/ученика
    let filteredSchedule = [...scheduleData];
    let homeworkForRole = [...homeworkData];

    if (role === "tutor") {
        homeworkForRole = homeworkData.map(hw => ({ ...hw, editableByTutor: true }));
    } else {
        const userGroup = currentUser.group || "A-1";
        filteredSchedule = scheduleData.filter(lesson => lesson.group === userGroup);
        homeworkForRole = homeworkData.filter(hw => hw.group === userGroup);
    }

    const roleNote = (role === "tutor") ? 
        `<div class="role-specific-note">📌 Вы вошли как тьютор. Вы можете просматривать все группы и проверять домашние задания.</div>` : 
        (role === "parent" ? 
            `<div class="role-specific-note">👨‍👩‍👧 Родительский доступ: вы видите прогресс ребёнка, расписание и можете оплачивать абонемент.</div>` :
            `<div class="role-specific-note">🧑‍💻 Ученик, добро пожаловать! Следи за уроками и сдавай ДЗ вовремя.</div>`);

    // Блок оплаты
    let paymentHtml = '';
    if (showPaymentWidget && role !== "tutor") {
        paymentHtml = `
            <div class="payment-page">
                <div class="flex-between"><h3 style="font-weight:700;">💳 Оплата абонемента</h3><button class="btn-outline btn" id="closePaymentBtn" style="background:transparent;">✖ Закрыть</button></div>
                <p>Пополните количество занятий. Сейчас осталось <strong>${subscription.lessonsLeft}</strong> уроков.</p>
                <div class="payment-methods" id="paymentMethods">
                    <div class="method-card" data-amount="5900">⭐ Месячный пакет: 4 урока — 5 900 ₽</div>
                    <div class="method-card" data-amount="11800">🚀 Полный курс: 8 уроков — 11 800 ₽</div>
                </div>
                <button class="btn btn-accent" id="confirmPayBtn">Оплатить выбранный пакет</button>
                <p style="font-size:12px; margin-top:12px;">*Тестовая оплата, демонстрация работы личного кабинета.</p>
            </div>
        `;
    }

    // Напоминание об оплате
    let reminderBlock = '';
    if (reminder && role !== "tutor") {
        reminderBlock = `<div class="payment-reminder" style="background: ${reminder.urgent ? '#ffe6e6' : '#fff1e0'}">
                            <strong>💸 ${reminder.message}</strong><br/>
                            <button class="btn btn-accent" style="margin-top:8px; font-size:13px;" id="openPaymentFromReminder">Перейти к оплате</button>
                        </div>`;
    }

    // Домашние задания
    let homeworkHtml = `<ul class="homework-list">`;
    homeworkForRole.forEach(hw => {
        let statusColor = hw.status === "выполнено" ? "#2b7a4b" : (hw.status === "на проверке" ? "#e6a017" : "#e63946");
        let actions = '';
        if (role === "tutor" && hw.status !== "проверено") {
            actions = `<button class="btn-outline" style="font-size:12px; padding:4px 10px;" data-hw-id="${hw.id}" data-action="markReviewed">Отметить проверенным</button>`;
        } else if (role === "tutor" && hw.status === "проверено") {
            actions = `<span style="font-size:12px; background:#d4edc9; padding:4px 10px; border-radius:20px;">✅ Проверено</span>`;
        } else if (role !== "tutor") {
            if (hw.status !== "выполнено") {
                actions = `<button class="btn-outline" style="font-size:12px; padding:4px 10px;" data-hw-id="${hw.id}" data-action="submitHomework">Сдать задание</button>`;
            } else {
                actions = `<span style="color:green;">✓ Сдано</span>`;
            }
        }
        homeworkHtml += `
            <li class="hw-item">
                <div><strong>${hw.title}</strong><br/><span style="font-size:13px;">${hw.description} | Срок: ${hw.due}</span></div>
                <div style="display:flex; gap:8px; align-items:center;">
                    <span class="homework-status" style="background:${statusColor}20; color:${statusColor};">${hw.status}</span>
                    ${actions}
                </div>
            </li>
        `;
    });
    homeworkHtml += `</ul>`;
    if(homeworkForRole.length === 0) homeworkHtml = `<p>Нет активных домашних заданий.</p>`;

    // Расписание
    let scheduleHtml = `<ul class="schedule-list">`;
    filteredSchedule.forEach(lesson => {
        scheduleHtml += `
            <li class="schedule-item">
                <div><strong>${lesson.day}</strong> ${lesson.time}<br/><span style="font-size:13px;">${lesson.topic}</span><br/><span style="font-size:12px; color:gray;">Преподаватель: ${lesson.teacher}</span></div>
                <span class="lesson-badge">${lesson.group}</span>
            </li>
        `;
    });
    scheduleHtml += `</ul>`;

    const mainContent = `
        <div class="welcome-header">
            <div class="welcome-text">
                <h2>👋 Добро пожаловать, ${currentUser.name}!</h2>
                <p>${role === "parent" ? `Вы смотрите кабинет ребёнка: ${currentUser.childName}` : (role === "student" ? `Группа: ${currentUser.group}` : `Преподаватель: ${currentUser.subject}`)}</p>
            </div>
        </div>
        ${roleNote}
        <div class="dashboard-grid">
            <div class="card">
                <div class="card-title">📅 Расписание уроков</div>
                ${scheduleHtml}
            </div>
            ${role !== "tutor" ? `
            <div class="card">
                <div class="card-title">🎓 Мой абонемент</div>
                <div class="remaining-lessons">${subscription.lessonsLeft} / ${subscription.totalLessonsPackage} уроков</div>
                <div class="flex-between"><span>🗓 Следующий платёж:</span><strong>${subscription.nextPaymentDate}</strong></div>
                <div class="flex-between"><span>💰 Сумма:</span><strong>${subscription.paymentAmount} ₽</strong></div>
                ${reminderBlock}
                <button class="btn" id="openPaymentBtn" style="margin-top:12px; width:100%; justify-content:center;">💳 Оплатить / продлить</button>
            </div>
            ` : `
            <div class="card">
                <div class="card-title">📊 Статистика групп</div>
                <p>Группа A-1: 8 учеников</p>
                <p>Группа B-2: 6 учеников</p>
                <p>Всего активных ДЗ: ${homeworkData.filter(h => h.status !== "выполнено" && h.status !== "проверено").length}</p>
            </div>
            `}
            <div class="card">
                <div class="card-title">📚 Домашние задания</div>
                ${homeworkHtml}
            </div>
        </div>
        ${paymentHtml}
        <div style="background:white; border-radius:28px; padding:16px 24px; margin-top:20px; display:flex; flex-wrap:wrap; gap:24px; justify-content:space-between;">
            <div><span style="font-weight:700;">🏆 Ближайший курс:</span> «GameDev с нуля» старт 5 июня</div>
            <div><span style="font-weight:700;">🤖 ИИ не заменит:</span> творческое мышление в IT</div>
            <div>⭐ Сертификат UNESCO: лучший проект цифрового образования</div>
        </div>
    `;

    container.innerHTML = mainContent;
    container.style.display = "block";

    // Обработчики событий
    if (role !== "tutor") {
        const openBtn = document.getElementById("openPaymentBtn");
        if (openBtn) openBtn.onclick = () => { showPaymentWidget = true; renderDashboard(); };
        const closePayment = document.getElementById("closePaymentBtn");
        if (closePayment) closePayment.onclick = () => { showPaymentWidget = false; renderDashboard(); };
        const openFromReminder = document.getElementById("openPaymentFromReminder");
        if (openFromReminder) openFromReminder.onclick = () => { showPaymentWidget = true; renderDashboard(); };
        const confirmPayBtn = document.getElementById("confirmPayBtn");
        if (confirmPayBtn) {
            confirmPayBtn.onclick = () => {
                const selected = document.querySelector('.method-card.selected-payment');
                if (selected) {
                    const amount = parseInt(selected.getAttribute('data-amount'), 10);
                    processPayment(amount);
                    showPaymentWidget = false;
                } else {
                    alert("Пожалуйста, выберите пакет оплаты");
                }
            };
        }
        const methodCards = document.querySelectorAll('.method-card');
        methodCards.forEach(card => {
            card.onclick = () => {
                methodCards.forEach(c => c.classList.remove('selected-payment'));
                card.classList.add('selected-payment');
            };
        });
    }

    // Обработка действий с ДЗ
    document.querySelectorAll('[data-action="markReviewed"]').forEach(btn => {
        btn.onclick = () => {
            const hwId = parseInt(btn.getAttribute('data-hw-id'), 10);
            const hwIndex = homeworkData.findIndex(h => h.id === hwId);
            if (hwIndex !== -1) {
                homeworkData[hwIndex].status = "проверено";
                alert(`ДЗ "${homeworkData[hwIndex].title}" отмечено как проверенное.`);
                renderDashboard();
            }
        };
    });

    document.querySelectorAll('[data-action="submitHomework"]').forEach(btn => {
        btn.onclick = () => {
            const hwId = parseInt(btn.getAttribute('data-hw-id'), 10);
            const hwIndex = homeworkData.findIndex(h => h.id === hwId);
            if (hwIndex !== -1 && homeworkData[hwIndex].status !== "выполнено") {
                homeworkData[hwIndex].status = "выполнено";
                alert(`✔️ Задание "${homeworkData[hwIndex].title}" сдано! Преподаватель проверит.`);
                renderDashboard();
            } else {
                alert("Задание уже выполнено");
            }
        };
    });
}

// --- ВХОД В СИСТЕМУ ---
function login(userId) {
    if (!users[userId]) return;
    currentUser = users[userId];
    showPaymentWidget = false;
    
    // Показать шапку и футер, скрыть форму входа
    document.getElementById("mainHeader").style.display = "flex";
    document.getElementById("footerCredit").style.display = "block";
    document.getElementById("loginContainer").style.display = "none";
    
    renderDashboard();
}

// --- ВЫХОД ИЗ СИСТЕМЫ ---
function logout() {
    currentUser = null;
    showPaymentWidget = false;
    
    document.getElementById("mainHeader").style.display = "none";
    document.getElementById("footerCredit").style.display = "none";
    document.getElementById("dynamicContent").style.display = "none";
    document.getElementById("loginContainer").style.display = "flex";
}

// --- ИНИЦИАЛИЗАЦИЯ ---
function init() {
    // Обработчики выбора пользователя
    const userCards = document.querySelectorAll('.user-card');
    userCards.forEach(card => {
        card.addEventListener('click', () => {
            const userId = card.getAttribute('data-user');
            login(userId);
        });
    });
    
    // Кнопка выхода
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
}

init();