/* ==========================================================================
   Quanta — SPA
   Hash-based router, JWT auth (in-memory/sessionStorage token), all pages.
   ========================================================================== */
(function () {
    "use strict";

    /* ------------------------------------------------------------- store */
    var TOKEN_KEY = "hc.token";
    var ME_KEY = "hc.me";

    var state = {
        token: sessionStorage.getItem(TOKEN_KEY) || null,
        me: safeParse(sessionStorage.getItem(ME_KEY)),
        profile: safeParse(localStorage.getItem("hc.profile")) || { displayName: "" },
        notifications: [],
        locale: localStorage.getItem("hc.locale") === "en" ? "en" : "ru"
    };

    function safeParse(s) { try { return s ? JSON.parse(s) : null; } catch (e) { return null; } }

    var translations = {
        "Основное": "Main",
        "Дашборд": "Dashboard",
        "Курсы": "Courses",
        "Задания": "Assignments",
        "Преподавание": "Teaching",
        "Проверка работ": "Assignment review",
        "Журнал оценок": "Gradebook",
        "Аккаунт": "Account",
        "Уведомления": "Notifications",
        "Профиль": "Profile",
        "Настройки": "Settings",
        "Администрирование": "Administration",
        "Панель админа": "Admin panel",
        "Администратор": "Administrator",
        "Преподаватель": "Teacher",
        "Студент": "Student",
        "Выйти": "Log out",
        "Вход": "Sign in",
        "Регистрация": "Sign up",
        "Страница не найдена": "Page not found",
        "Возможно, ссылка устарела или вы ввели неверный адрес.": "The link may be outdated or the address may be incorrect.",
        "На главную": "Home",
        "Ко входу": "To sign in",
        "Доступ запрещён": "Access denied",
        "У вас нет прав для просмотра этой страницы.": "You do not have permission to view this page.",
        "Ошибка при отрисовке страницы.": "Error rendering the page.",
        "Назначено": "Assigned",
        "Сдано": "Submitted",
        "Проверено": "Reviewed",
        "Принято": "Approved",
        "Обзор": "Overview",
        "Привет": "Hello",
        "Здесь ваши курсы, задания и последние уведомления.": "Here are your courses, assignments, and latest notifications.",
        "Управляйте курсами, заданиями и проверкой работ.": "Manage courses, assignments, and assignment review.",
        "Полный контроль над платформой Quanta.": "Full control over the Quanta platform.",
        "Параметры приложения": "Application settings",
        "Управление сессией и параметрами интерфейса.": "Manage your session and interface settings.",
        "Сессия": "Session",
        "Текущий пользователь": "Current user",
        "Выйти из аккаунта": "Log out",
        "Обновить данные": "Refresh data",
        "Токен хранится в рамках вкладки (sessionStorage). После закрытия вкладки потребуется повторный вход.": "The token is stored for this browser tab (sessionStorage). Signing in again is required after closing the tab.",
        "Внешний вид": "Appearance",
        "Тема": "Theme",
        "Тёмно-фиолетовая (фиксирована)": "Dark violet (fixed)",
        "Сайт использует тёмно-фиолетовую палитру с полупрозрачными кнопками.": "The site uses a dark-violet palette with translucent controls.",
        "Язык интерфейса": "Interface language",
        "Русский": "Russian",
        "Английский": "English",
        "Выбор языка сохраняется в этом браузере.": "The language choice is saved in this browser.",
        "Сохранить": "Save",
        "Сохранено": "Saved",
        "Язык интерфейса изменён.": "The interface language has been changed.",
        "Отмена": "Cancel",
        "Удалить": "Delete",
        "Редактировать": "Edit",
        "Создать": "Create",
        "Добавить": "Add",
        "Добавить пользователя": "Add user",
        "Пользователь создан": "User created",
        "Создать пользователя": "Create user",
        "Добавить курс": "Add course",
        "Создать курс": "Create course",
        "Нет назначенных курсов": "No assigned courses",
        "Назначьте курс этому преподавателю в админ-панели.": "Assign a course to this teacher in the admin panel.",
        "Описание задания": "Assignment description",
        "Создавайте и редактируйте задания, привязывайте их к курсам.": "Create and edit assignments for your assigned courses.",
        "Не назначен": "Unassigned",
        "Назначить преподавателя": "Assign teacher",
        "Сменить преподавателя": "Change teacher",
        "Преподаватель назначен": "Teacher assigned",
        "Преподаватель снят": "Teacher unassigned",
        "Сначала создайте пользователя с ролью TEACHER.": "Create a user with the TEACHER role first.",
        "Закрыть": "Close",
        "Поиск": "Search",
        "Фильтр": "Filter",
        "Все": "All",
        "Статус": "Status",
        "Название": "Title",
        "Описание": "Description",
        "Срок сдачи": "Deadline",
        "Действия": "Actions",
        "Сессия истекла": "Session expired",
        "Войдите снова": "Please sign in again",
        "Подтверждение": "Confirmation",
        "Подтвердить": "Confirm",
        "Нет данных": "No data",
        "Загрузить": "Upload",
        "Загрузка": "Loading",
        "Обновлено": "Refreshed",
        "Не удалось": "Failed",
        "гость": "guest",
        "да": "yes",
        "нет": "no",
        "С возвращением": "Welcome back",
        "Войдите, чтобы продолжить работу": "Sign in to continue",
        "Имя пользователя": "Username",
        "например, student": "for example, student",
        "например, teacher": "for example, teacher",
        "Пароль": "Password",
        "Войти": "Sign in",
        "Нет аккаунта?": "No account?",
        "Зарегистрироваться": "Register",
        "Вход…": "Signing in...",
        "Вход не удался": "Sign-in failed",
        "Токен не получен": "Token was not received",
        "Профиль недоступен": "Profile unavailable",
        "Добро пожаловать": "Welcome",
        "Сетевая ошибка": "Network error",
        "Создать аккаунт": "Create account",
        "Регистрация студента": "Student registration",
        "от 3 до 60 символов": "3 to 60 characters",
        "минимум 6 символов": "minimum 6 characters",
        "Повторите пароль *": "Repeat password *",
        "Уже есть аккаунт?": "Already have an account?",
        "Пароли не совпадают": "Passwords do not match",
        "Создание…": "Creating...",
        "Аккаунт создан": "Account created",
        "Теперь можно войти": "You can now sign in",
        "Регистрация не удалась": "Registration failed",
        "Обзор вашей активности": "Overview of your activity",
        "Обучение": "Learning",
        "Работа": "Work",
        "В работе": "In progress",
        "Ближайшие дедлайны": "Upcoming deadlines",
        "Мои курсы": "My courses",
        "Без описания": "No description",
        "Последние уведомления": "Recent notifications",
        "Пока нет курсов": "No courses yet",
        "Новых уведомлений нет.": "No new notifications.",
        "Нет дедлайнов": "No deadlines",
        "Задания с ограничением по времени появятся здесь.": "Time-limited assignments will appear here.",
        "Присоединяйтесь по коду приглашения.": "Join using an invitation code.",
        "Перейти к курсам": "Go to courses",
        "Тишина": "No activity",
        "Пользователи": "Users",
        "Статистика": "Statistics",
        "Логи": "Logs",
        "Сдачи": "Submissions",
        "Пользователи, курсы, статистика и логи.": "Users, courses, statistics, and logs.",
        "Сдано работ": "Submitted work",
        "Студенты": "Students",
        "Админы": "Admins",
        "Заблокированы": "Blocked",
        "Быстрые действия": "Quick actions",
        "Управление пользователями": "Manage users",
        "Курсы платформы": "Platform courses",
        "Системные логи": "System logs",
        "Статистика недоступна": "Statistics unavailable",
        "Ошибка загрузки": "Loading error",
        "Управление курсами": "Manage courses",
        "Ваши курсы": "Your courses",
        "Создавайте курсы и делитесь кодом приглашения со студентами.": "Create courses and share invitation codes with students.",
        "Присоединяйтесь к курсам по коду приглашения.": "Join courses using an invitation code.",
        "Новый курс": "New course",
        "Кратко о курсе": "Brief course description",
        "Курс создан": "Course created",
        "Код: ": "Code: ",
        "Курсы недоступны": "Courses unavailable",
        "Код приглашения": "Invitation code",
        "например, DEMO-2026": "for example, DEMO-2026",
        "Присоединиться": "Join",
        "Вы записаны": "Enrolled",
        "Не записаны": "Not enrolled",
        "Открыть": "Open",
        "Курсов пока нет": "No courses yet",
        "Создайте первый курс кнопкой выше.": "Create the first course using the button above.",
        "Введите код приглашения, чтобы присоединиться.": "Enter an invitation code to join.",
        "Курс не найден": "Course not found",
        "Курсы": "Courses",
        "Код:": "Code:",
        "Записаны": "Enrolled",
        "Все задания": "All assignments",
        "Редактировать": "Edit",
        "Загрузить материал": "Upload material",
        "Журнал": "Gradebook",
        "Задания курса": "Course assignments",
        "Материалы": "Materials",
        "Материалов нет": "No materials",
        "Преподаватель может загрузить файлы курса.": "The teacher can upload course files.",
        "Редактировать курс": "Edit course",
        "Курс обновлён": "Course updated",
        "Материал загружен": "Material uploaded",
        "Не удалось загрузить": "Upload failed",
        "Новое задание": "New assignment",
        "Бизнес-ключ": "Business key",
        "Дедлайн": "Deadline",
        "Необязательно": "Optional",
        "Максимум баллов": "Maximum points",
        "Задание создано": "Assignment created",
        "Не удалось создать": "Creation failed",
        "Заданий нет": "No assignments",
        "Создайте первое задание.": "Create the first assignment.",
        "Пока заданий нет.": "There are no assignments yet.",
        "Назначены": "Assigned",
        "Сданы": "Submitted",
        "Проверены": "Reviewed",
        "Приняты": "Approved",
        "Баллы": "Points",
        "Сдать": "Submit",
        "Проверить": "Review",
        "Задание не найдено": "Assignment not found",
        "Без курса": "No course",
        "Макс:": "Max:",
        "Дедлайн:": "Deadline:",
        "Сдать работу": "Submit work",
        "Проверить работы": "Review submissions",
        "Мои сдачи": "My submissions",
        "Дата": "Date",
        "Текст": "Text",
        "Файл": "File",
        "Вы ещё не сдавали": "You have not submitted yet",
        "Отправьте решение до дедлайна.": "Submit your solution before the deadline.",
        "Хеш": "Hash",
        "Оценить": "Grade",
        "Работ пока нет": "No submissions yet",
        "Студенты ещё не сдали это задание.": "Students have not submitted this assignment yet.",
        "Все сдачи": "All submissions",
        "К проверке": "To review",
        "Задание проверено": "Assignment reviewed",
        "Можно финально принять.": "It can now be accepted.",
        "Принять задание": "Accept assignment",
        "Задание принято": "Assignment accepted",
        "Не удалось принять": "Acceptance failed",
        "История сдач": "Submission history",
        "История недоступна": "History unavailable",
        "Ответ": "Response",
        "Оценка": "Grade",
        "Сдач нет": "No submissions",
        "Вы ещё не отправляли решение.": "You have not submitted a solution yet.",
        "Новая сдача": "New submission",
        "Попытки": "Attempts",
        "Все ваши попытки по заданию.": "All your attempts for this assignment.",
        "На доработку": "Needs revision",
        "Сдача работы": "Submit work",
        "Отправка решения": "Submit solution",
        "Отправить решение": "Submit solution",
        "Задание:": "Assignment:",
        "Назад к заданию": "Back to assignment",
        "Ваш ответ": "Your response",
        "Дедлайн истёк.": "The deadline has passed.",
        "Отправка новой сдачи недоступна, но вы можете редактировать существующую до блокировки.": "New submissions are unavailable, but you can edit an existing submission until it is locked.",
        "Текстовый ответ": "Text response",
        "Напишите ответ здесь…": "Write your response here...",
        "Отправить текст": "Submit text",
        "Загрузить файл": "Upload file",
        "Можно отправить и текст, и файл.": "You can submit both text and a file.",
        "Пустой ответ": "Empty response",
        "Введите текст": "Enter text",
        "Ответ отправлен": "Response submitted",
        "Не удалось отправить": "Submission failed",
        "Файл не выбран": "No file selected",
        "Файл загружен": "File uploaded",
        "Оценка и возврат на доработку": "Grading and return for revision",
        "Выберите задание, изучите сдачи студентов и выставьте оценки.": "Select an assignment, review student submissions, and assign grades.",
        "Проверять работы могут только преподаватели.": "Only teachers can review submissions.",
        "Пока никто не сдал это задание.": "Nobody has submitted this assignment yet.",
        "Студент": "Student",
        "Без текстового ответа": "No text response",
        "Комментарий": "Comment",
        "Комментарий…": "Comment...",
        "Выставить": "Assign",
        "Вернуть": "Return",
        "Возвращено": "Returned",
        "Текущая оценка:": "Current grade:",
        "Оценка не выставлена": "No grade assigned",
        "Оценка сохранена": "Grade saved",
        "Не удалось оценить": "Grading failed",
        "Вернуть на доработку?": "Return for revision?",
        "Работа будет возвращена студенту с комментарием.": "The work will be returned to the student with a comment.",
        "Работа возвращена": "Work returned",
        "Не удалось вернуть": "Return failed",
        "Журнал оценок доступен преподавателям.": "The gradebook is available to teachers.",
        "Успеваемость по курсу": "Course performance",
        "Сводная таблица оценок студентов по заданиям курса. Экспорт в CSV.": "Summary of student grades for course assignments. Export to CSV.",
        "Экспорт CSV": "Export CSV",
        "Экспорт готов": "Export ready",
        "Не удалось экспортировать": "Export failed",
        "Журнал недоступен": "Gradebook unavailable",
        "В курсе нет студентов": "No students in the course",
        "Добавьте студентов на странице курса.": "Add students on the course page.",
        "Среднее": "Average",
        "Доработка": "Revision",
        "Журнал": "Gradebook",
        "События по вашим заданиям и работам.": "Events related to your assignments and work.",
        "Отметить все прочитанными": "Mark all as read",
        "Все прочитаны": "All marked as read",
        "новое": "new",
        "Ваш аккаунт": "Your account",
        "Информация о вашем аккаунте.": "Information about your account.",
        "Роль": "Role",
        "Отображаемое имя": "Display name",
        "Отображаемое имя (локально)": "Display name (local)",
        "Как к вам обращаться": "What should we call you",
        "Например, Анна": "For example, Anna",
        "Хранится локально в браузере и влияет только на подписи в интерфейсе.": "Stored locally in your browser and used only for interface labels.",
        "Выйти?": "Log out?",
        "Вы завершите текущую сессию.": "You will end your current session.",
        "Панель админа": "Admin panel",
        "Панель администратора": "Admin panel",
        "Управление платформой": "Platform management",
        "Пользователи, курсы, статистика и логи.": "Users, courses, statistics, and logs.",
        "Панель управления": "Management panel",
        "Пользователь": "User",
        "Создан": "Created",
        "Заблокирован": "Blocked",
        "Активен": "Active",
        "Разблокировать": "Unblock",
        "Блокировать": "Block",
        "Пользователь заблокирован": "User blocked",
        "Пользователь разблокирован": "User unblocked",
        "Назначить роль": "Assign role",
        "Применить": "Apply",
        "Роль назначена": "Role assigned",
        "Описание": "Description",
        "Код": "Code",
        "Удалить курс?": "Delete course?",
        "Действие необратимо.": "This action is irreversible.",
        "Курс удалён": "Course deleted",
        "Все курсы": "All courses",
        "Всего пользователей": "Total users",
        "Администраторы": "Administrators",
        "Записи на курсы": "Course enrollments",
        "Логов нет": "No logs",
        "Нет записей.": "No records.",
        "Обновить": "Refresh",
        "Недоступно": "Unavailable",
        "Ошибка": "Error",
        "Меню": "Menu",
        "Открыть меню": "Open menu",
        "Закрыть меню": "Close menu",
        "Закрыть": "Close",
        "Действия": "Actions"
    };

    function translatedText(text) {
        if (!text || typeof text !== "string") return text;
        var replacements = [];
        for (var ru in translations) {
            if (!Object.prototype.hasOwnProperty.call(translations, ru)) continue;
            replacements.push({
                source: state.locale === "en" ? ru : translations[ru],
                target: state.locale === "en" ? translations[ru] : ru
            });
        }
        replacements.sort(function (a, b) { return b.source.length - a.source.length; });
        replacements.forEach(function (r) {
            if (!r.source) return;
            text = text.split(r.source).join(r.target);
        });
        return text;
    }

    function applyLocale(root) {
        root = root || document.body;
        document.documentElement.lang = state.locale;
        var description = document.querySelector('meta[name="description"]');
        if (description) {
            description.setAttribute("content", state.locale === "en"
                ? "A platform for managing courses, assignments, grading, and results."
                : "Платформа для управления домашними заданиями: курсы, задания, проверка и оценки.");
        }
        var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
        var nodes = [];
        var node;
        while ((node = walker.nextNode())) nodes.push(node);
        nodes.forEach(function (item) {
            if (item.nodeType === 3) {
                item.nodeValue = translatedText(item.nodeValue);
            } else {
                ["placeholder", "title", "aria-label"].forEach(function (attribute) {
                    if (item.hasAttribute(attribute)) {
                        item.setAttribute(attribute, translatedText(item.getAttribute(attribute)));
                    }
                });
            }
        });
    }

    /* --------------------------------------------------------- utilities */
    function $(sel, root) { return (root || document).querySelector(sel); }
    function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

    function esc(v) {
        if (v === null || v === undefined) return "";
        return String(v)
            .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }

    function el(html) {
        var t = document.createElement("template");
        t.innerHTML = html.trim();
        return t.content.firstElementChild;
    }

    function uuid() {
        return (window.crypto && crypto.randomUUID)
            ? crypto.randomUUID()
            : "web-" + Date.now() + "-" + Math.random().toString(16).slice(2);
    }

    function icon(name) {
        var icons = {
            star: '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>',
            dashboard: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
            courses: '<path d="M3 6.5A2.5 2.5 0 0 1 5.5 4H11v15H5.5A2.5 2.5 0 0 0 3 21Z"/><path d="M21 6.5A2.5 2.5 0 0 0 18.5 4H13v15h5.5A2.5 2.5 0 0 1 21 21Z"/>',
            assignments: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
            review: '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/>',
            gradebook: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 7v10M16 7v10M3 12h18"/>',
            notifications: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
            profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
            settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 1.72l-.15 1.1a7.7 7.7 0 0 0-1.73.99l-1.05-.45a2 2 0 0 0-2.5.9l-.22.38a2 2 0 0 0 .5 2.6l.9.7a7.7 7.7 0 0 0 0 1.98l-.9.7a2 2 0 0 0-.5 2.6l.22.38a2 2 0 0 0 2.5.9l1.05-.45a7.7 7.7 0 0 0 1.73.99l.15 1.1a2 2 0 0 0 2 1.72h.44a2 2 0 0 0 2-1.72l.15-1.1a7.7 7.7 0 0 0 1.73-.99l1.05.45a2 2 0 0 0 2.5-.9l.22-.38a2 2 0 0 0-.5-2.6l-.9-.7a7.7 7.7 0 0 0 0-1.98l.9-.7a2 2 0 0 0 .5-2.6l-.22-.38a2 2 0 0 0-2.5-.9l-1.05.45a7.7 7.7 0 0 0-1.73-.99l-.15-1.1a2 2 0 0 0-2-1.72z"/><circle cx="12" cy="12" r="3"/>',
            admin: '<path d="M12 3 5 6v5c0 4.7 2.9 8.2 7 10 4.1-1.8 7-5.3 7-10V6Z"/><path d="m9 12 2 2 4-4"/>',
            document: '<path d="M6 2h8l4 4v16H6Z"/><path d="M14 2v5h5M9 13h6M9 17h6"/>',
            menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
            blocked: '<circle cx="12" cy="12" r="9"/><path d="m6 18 12-12"/>',
            teacher: '<circle cx="12" cy="7" r="3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/><path d="M4 4 2 5l2 1M20 4l2 1-2 1"/>',
            submissions: '<path d="M4 5h16v14H4Z"/><path d="m8 12 2.5 2.5L16 9"/>',
            logs: '<path d="M5 3h14v18H5Z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
            calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
            folder: '<path d="M3 7h7l2 2h9v10H3Z"/><path d="M3 7V5h7l2 2"/>',
            search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
            inbox: '<path d="M4 4h16v16H4Z"/><path d="M4 13h5l2 3h2l2-3h5"/>'
        };
        return '<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (icons[name] || icons.star) + "</svg>";
    }

    function initials(name) {
        if (!name) return "?";
        var p = name.trim().split(/\s+/);
        return (p.length > 1 ? p[0][0] + p[1][0] : name.slice(0, 2)).toUpperCase();
    }

    function fmtDate(iso) {
        if (!iso) return "—";
        var d = new Date(iso);
        if (isNaN(d)) return esc(iso);
        return d.toLocaleDateString(state.locale === "en" ? "en-US" : "ru-RU", { day: "2-digit", month: "short", year: "numeric" });
    }
    function fmtDateTime(iso) {
        if (!iso) return "—";
        var d = new Date(iso);
        if (isNaN(d)) return esc(iso);
        return d.toLocaleString(state.locale === "en" ? "en-US" : "ru-RU", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
    }
    function relative(iso) {
        if (!iso) return "";
        var d = new Date(iso); if (isNaN(d)) return "";
        var diff = d - Date.now();
        var abs = Math.abs(diff);
        var day = 86400000;
        if (state.locale === "en") {
            if (abs < 3600000) return Math.round(abs / 60000) + " min " + (diff < 0 ? "ago" : "ahead");
            if (abs < day) return Math.round(abs / 3600000) + " h " + (diff < 0 ? "ago" : "ahead");
            return Math.round(abs / day) + " d " + (diff < 0 ? "ago" : "ahead");
        }
        if (abs < 3600000) return Math.round(abs / 60000) + " мин " + (diff < 0 ? "назад" : "вперёд");
        if (abs < day) return Math.round(abs / 3600000) + " ч " + (diff < 0 ? "назад" : "вперёд");
        return Math.round(abs / day) + " дн " + (diff < 0 ? "назад" : "вперёд");
    }
    function toLocalInput(dt) {
        if (!dt) return "";
        var d = new Date(dt); if (isNaN(d)) return "";
        var off = d.getTimezoneOffset();
        return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
    }

    function roleOf() {
        var roles = (state.me && state.me.authorities) || [];
        if (roles.indexOf("ROLE_ADMIN") !== -1) return "ADMIN";
        if (roles.indexOf("ROLE_TEACHER") !== -1) return "TEACHER";
        return "STUDENT";
    }
    function isAdmin() { return roleOf() === "ADMIN"; }
    function isTeacher() { var r = roleOf(); return r === "TEACHER" || r === "ADMIN"; }
    function isStudent() { return roleOf() === "STUDENT"; }
    function meName() { return state.profile.displayName || (state.me && state.me.username) || (state.locale === "en" ? "guest" : "гость"); }

    /* ------------------------------------------------------------- toasts */
    function toast(title, msg, kind) {
        var stack = $("#toast-stack");
        if (!stack) return;
        title = translatedText(title);
        msg = translatedText(msg);
        var t = el(
            '<div class="toast ' + (kind || "info") + '">' +
            '<div class="t-bar"></div>' +
            '<div class="t-body"><div class="t-title">' + esc(title) + '</div>' +
            (msg ? '<div class="t-msg">' + esc(msg) + '</div>' : "") + '</div>' +
            '<button class="t-close" aria-label="Закрыть">&times;</button>' +
            "</div>"
        );
        var close = function () {
            t.classList.add("out");
            setTimeout(function () { t.remove(); }, 300);
        };
        $(".t-close", t).addEventListener("click", close);
        stack.appendChild(t);
        setTimeout(close, 4800);
    }
    function toastOk(title, msg) { toast(title, msg, "ok"); }
    function toastErr(title, msg) { toast(title, msg, "err"); }

    /* --------------------------------------------------------- API client */
    function api(method, path, body) {
        var headers = { "X-Correlation-Id": uuid() };
        if (body !== undefined && !(body instanceof FormData)) {
            headers["Content-Type"] = "application/json";
        }
        if (state.token) headers.Authorization = "Bearer " + state.token;

        return fetch(path, {
            method: method,
            headers: headers,
            body: body === undefined ? undefined : (body instanceof FormData ? body : JSON.stringify(body))
        }).then(function (res) {
            var ct = res.headers.get("content-type") || "";
            if (ct.indexOf("text/csv") !== -1) {
                return res.text().then(function (t) { return { ok: res.ok, status: res.status, csv: t }; });
            }
            return res.text().then(function (text) {
                var data = null;
                try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
                return { ok: res.ok, status: res.status, data: data };
            });
        });
    }

    function handleError(res, ctx) {
        if (res.status === 401) {
            logout(false);
            navigate("/login");
            toastErr("Сессия истекла", "Войдите снова");
            return;
        }
        var msg = (res.data && res.data.message) ? res.data.message : ("HTTP " + res.status);
        var code = (res.data && res.data.code) ? " (" + res.data.code + ")" : "";
        toastErr(ctx || "Ошибка", msg + code);
    }

    function bindSubmissionFileDownloads(host, assignmentId) {
        $$("[data-submission-file]", host).forEach(function (button) {
            button.addEventListener("click", function () {
                var submissionId = button.getAttribute("data-submission-file");
                fetch("/api/v1/assignments/" + assignmentId + "/submissions/" + submissionId + "/file", {
                    headers: state.token ? { Authorization: "Bearer " + state.token } : {}
                }).then(function (response) {
                    if (!response.ok) {
                        return response.text().then(function (text) {
                            var data = null;
                            try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
                            handleError({ ok: false, status: response.status, data: data }, "Не удалось скачать файл");
                            return null;
                        });
                    }
                    return response.blob().then(function (blob) {
                        saveBlob(button.getAttribute("data-file-name") || "submission", blob);
                    });
                }).catch(function () {
                    toastErr("Не удалось скачать файл", "Проверьте соединение и попробуйте ещё раз.");
                });
            });
        });
    }

    /* Saves an already authenticated response blob under the given file name. */
    function saveBlob(fileName, blob) {
        var url = URL.createObjectURL(blob);
        var link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }

    /* Downloads a course material through the authenticated API; same pattern as submissions. */
    function bindMaterialFileDownloads(host, courseId) {
        $$("[data-material-file]", host).forEach(function (button) {
            button.addEventListener("click", function () {
                var materialId = button.getAttribute("data-material-file");
                fetch("/api/v1/courses/" + courseId + "/materials/" + materialId + "/file", {
                    headers: state.token ? { Authorization: "Bearer " + state.token } : {}
                }).then(function (response) {
                    if (!response.ok) {
                        return response.text().then(function (text) {
                            var data = null;
                            try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
                            handleError({ ok: false, status: response.status, data: data }, "Не удалось скачать файл");
                            return null;
                        });
                    }
                    return response.blob().then(function (blob) {
                        saveBlob(button.getAttribute("data-file-name") || "material", blob);
                    });
                }).catch(function () {
                    toastErr("Не удалось скачать файл",
                        "Проверьте подключение и попробуйте снова.");
                });
            });
        });
    }

    /* --------------------------------------------------------- auth flow */
    function saveSession(token, me) {
        state.token = token;
        state.me = me;
        sessionStorage.setItem(TOKEN_KEY, token);
        sessionStorage.setItem(ME_KEY, JSON.stringify(me));
    }

    function logout(redirect) {
        state.token = null;
        state.me = null;
        state.notifications = [];
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(ME_KEY);
        navigate("/login", redirect === false);
    }

    function loadNotifications() {
        if (!state.token) return Promise.resolve([]);
        return api("GET", "/api/v1/notifications").then(function (res) {
            if (res.ok && Array.isArray(res.data)) {
                state.notifications = res.data;
                return res.data;
            }
            return [];
        }).catch(function () { return []; });
    }

    /* ------------------------------------------------------------- router */
    var routes = [];
    function route(pattern, handler, opts) { routes.push({ pattern: pattern, handler: handler, opts: opts || {} }); }

    function safeDecode(s) {
        try { return decodeURIComponent(s); } catch (e) { return s; }
    }

    function parseLocation() {
        var routeUrl = location.pathname + location.search;
        if (location.hash.indexOf("#/") === 0) {
            routeUrl = location.hash.slice(1);
            history.replaceState(null, "", routeUrl);
        }
        if (!routeUrl || routeUrl === "/") return { path: "/", query: {} };
        var qIndex = routeUrl.indexOf("?");
        var path = qIndex === -1 ? routeUrl : routeUrl.slice(0, qIndex);
        var query = {};
        if (qIndex !== -1) {
            routeUrl.slice(qIndex + 1).split("&").forEach(function (kv) {
                if (!kv) return;
                var eq = kv.indexOf("=");
                var k = eq === -1 ? kv : kv.slice(0, eq);
                var v = eq === -1 ? "" : kv.slice(eq + 1);
                query[safeDecode(k)] = safeDecode(v);
            });
        }
        return { path: path, query: query };
    }

    function matchRoute(path) {
        for (var i = 0; i < routes.length; i++) {
            var r = routes[i];
            var keys = [];
            // Split the pattern on ":param" tokens, then escape only the static
            // literal parts so regex metacharacters in them can't break matching.
            var parts = r.pattern.split(/(:[^/]+)/);
            var escaped = parts.map(function (part) {
                if (part.charAt(0) === ":") {
                    keys.push(part.slice(1));
                    return "([^/]+)";
                }
                return part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            }).join("");
            var re;
            try { re = new RegExp("^" + escaped + "/?$"); } catch (e) { continue; }
            var m = path.match(re);
            if (m) {
                var params = {};
                keys.forEach(function (k, idx) { params[k] = safeDecode(m[idx + 1]); });
                return { route: r, params: params };
            }
        }
        return null;
    }

    function navigate(path, replace) {
        var current = location.pathname + location.search;
        if (current === path) { render(); return; }
        if (replace) history.replaceState(null, "", path);
        else history.pushState(null, "", path);
        render();
    }

    function isPublic(path) { return path === "/login" || path === "/register" || path === "/verify-email"; }

    function render() {
        closeMobileNav();
        var parsed = parseLocation();
        var path = parsed.path;
        if (path === "/" && state.token) { navigate("/dashboard", true); return; }
        if (path === "/" && !state.token) { navigate("/login", true); return; }
        var match = matchRoute(path);

        if (!isPublic(path) && !state.token) { navigate("/login", true); return; }
        if (isPublic(path) && state.token) { navigate("/dashboard", true); return; }

        var view = $("#view");
        view.innerHTML = "";

        if (!match) { renderShell(); renderNotFound(); return; }

        if (match.route.opts && match.route.opts.role) {
            var need = match.route.opts.role;
            var ok = need === "teacher" ? isTeacher() : need === "admin" ? isAdmin() : true;
            if (!ok) { renderShell(); renderNotFound("Доступ запрещён", "У вас нет прав для просмотра этой страницы."); return; }
        }

        if (isPublic(path)) {
            $("#sidebar").hidden = true;
            $("#topbar").hidden = true;
            document.body.classList.add("auth-mode");
        } else {
            document.body.classList.remove("auth-mode");
            renderShell();
        }

        try {
            match.route.handler(view, match.params, parsed.query || {});
        } catch (e) {
            console.error(e);
            view.innerHTML = '<div class="card"><p>Ошибка при отрисовке страницы.</p></div>';
        }
        applyLocale(document.body);
        window.scrollTo(0, 0);
    }

    function renderNotFound(title, msg) {
        var view = $("#view");
        if (state.token) { $("#sidebar").hidden = false; $("#topbar").hidden = false; document.body.classList.remove("auth-mode"); }
        else { $("#sidebar").hidden = true; $("#topbar").hidden = true; document.body.classList.add("auth-mode"); }
        document.title = (state.locale === "en" ? "404 — Quanta" : "404 — Quanta");
        view.innerHTML =
            '<div class="notfound"><div>' +
            '<div class="code">404</div>' +
            '<h2>' + esc(title || "Страница не найдена") + '</h2>' +
            '<p>' + esc(msg || "Возможно, ссылка устарела или вы ввели неверный адрес.") + '</p>' +
            '<a class="btn btn-primary" href="/' + (state.token ? "dashboard" : "login") + '">' +
            (state.token ? "На главную" : "Ко входу") + '</a>' +
            '</div></div>';
        applyLocale(document.body);
    }

    /* -------------------------------------------------------- app shell */
    function renderShell() {
        if (!state.token) { $("#sidebar").hidden = true; $("#topbar").hidden = true; return; }
        $("#sidebar").hidden = false;
        $("#topbar").hidden = false;

        var role = roleOf();
        var roleLabel = role === "ADMIN" ? "Администратор" : role === "TEACHER" ? "Преподаватель" : "Студент";
        var active = parseLocation().path;

        var links = [
            { section: "Основное" },
            { href: "/dashboard", label: "Дашборд", ico: "dashboard" },
            { href: "/courses", label: "Курсы", ico: "courses" },
            { href: "/assignments", label: "Задания", ico: "assignments" }
        ];
        if (isTeacher()) {
            links.push({ section: "Преподавание" });
            links.push({ href: "/grading", label: "Проверка работ", ico: "review" });
            links.push({ href: "/gradebook", label: "Журнал оценок", ico: "gradebook" });
        }
        links.push({ section: "Аккаунт" });
        links.push({ href: "/notifications", label: "Уведомления", ico: "notifications" });
        links.push({ href: "/profile", label: "Профиль", ico: "profile" });
        links.push({ href: "/settings", label: "Настройки", ico: "settings" });
        if (isAdmin()) {
            links.push({ section: "Администрирование" });
            links.push({ href: "/admin", label: "Панель админа", ico: "admin" });
        }

        var navHtml = links.map(function (l) {
            if (l.section) return '<div class="nav-section">' + esc(l.section) + "</div>";
            var isActive = l.href === "/dashboard"
                ? active === l.href
                : active === l.href || active.indexOf(l.href + "/") === 0 || (l.href === "/assignments" && active.indexOf("/submissions") === 0);
            return '<a class="nav-link' + (isActive ? " active" : "") + '" href="' + l.href + '">' +
                '<span class="ico">' + icon(l.ico) + '</span>' + esc(l.label) +
                "</a>";
        }).join("");

        $("#sidebar").innerHTML =
            '<div class="brand">' +
            '<div class="brand-logo brand-logo-q"><span class="brand-logo-animation" aria-hidden="true"></span></div>' +
            '<div class="brand-text"><b>Quanta</b></div>' +
            "</div>" +
            navHtml +
            '<div class="sidebar-footer">' +
            '<div class="sidebar-user">' +
            '<div class="avatar">' + esc(initials(meName())) + "</div>" +
            '<div style="min-width:0">' +
            '<div style="font-weight:600;font-size:13.5px;overflow:hidden;text-overflow:ellipsis">' + esc(meName()) + "</div>" +
            '<div class="small muted">' + esc(roleLabel) + "</div>" +
            "</div></div>" +
            '<button class="btn btn-ghost btn-block mt-2" id="sb-logout">Выйти</button>' +
            "</div>";
        $("#sidebar").setAttribute("aria-hidden", "true");
        $("#sidebar").setAttribute("inert", "");

        $("#sb-logout").addEventListener("click", function () { logout(); });

        $("#topbar").innerHTML =
            '<button class="brand-toggle" id="brand-toggle" type="button" aria-label="Открыть меню" aria-expanded="false" title="Открыть меню">' +
            '<span class="brand-logo brand-logo-q"><span class="brand-logo-animation" aria-hidden="true"></span></span><span class="brand-text">Quanta</span></button>' +
            '<div class="topbar-actions">' +
            '<a class="btn btn-ghost btn-icon" href="/notifications" aria-label="Уведомления">' + icon("notifications") + "</a>" +
            '<div class="avatar sm" title="' + esc(meName()) + '">' + esc(initials(meName())) + "</div>" +
            "</div>";

        $("#brand-toggle").addEventListener("click", toggleMobileNav);
        applyLocale($("#sidebar"));
        applyLocale($("#topbar"));
    }

    function setTopbar(title, sub) {
        var t = $("#tb-title"), s = $("#tb-sub");
        if (t) t.textContent = title || "";
        if (s) s.textContent = sub || "";
        document.title = (title ? translatedText(title) + " — " : "") + "Quanta";
    }

    function openMobileNav() {
        var sb = $("#sidebar");
        if (!sb) return;
        sb.classList.add("open");
        sb.removeAttribute("inert");
        sb.setAttribute("aria-hidden", "false");
        var toggle = $("#brand-toggle");
        if (toggle) {
            toggle.setAttribute("aria-expanded", "true");
            toggle.setAttribute("aria-label", "Закрыть меню");
            toggle.setAttribute("title", "Закрыть меню");
            applyLocale(toggle);
        }
        var backdrop = el('<div class="sidebar-backdrop"></div>');
        backdrop.addEventListener("click", closeMobileNav);
        document.body.appendChild(backdrop);
    }
    function closeMobileNav() {
        var sb = $("#sidebar");
        if (sb) {
            sb.classList.remove("open");
            sb.setAttribute("aria-hidden", "true");
            sb.setAttribute("inert", "");
        }
        var toggle = $("#brand-toggle");
        if (toggle) {
            toggle.setAttribute("aria-expanded", "false");
            toggle.setAttribute("aria-label", "Открыть меню");
            toggle.setAttribute("title", "Открыть меню");
            applyLocale(toggle);
        }
        var b = $(".sidebar-backdrop");
        if (b) b.remove();
        }
    function toggleMobileNav() {
        var sb = $("#sidebar");
        if (sb && sb.classList.contains("open")) closeMobileNav();
        else openMobileNav();
    }

        /* --- hover-меню: выезжает при наведении на левый край экрана --- */
    function initHoverNav() {
        var sb = $("#sidebar");
        if (!sb) return;

        var hideTimer = null;
        // Ширина зоны захвата у левого края экрана, при наведении на которую
        // выезжает меню (px). Соответствует ~30vw, но ограничено сверху.
        var TRIGGER_WIDTH = Math.min(Math.round(window.innerWidth * 0.30), 420);

        function reveal() {
            if (sb.hidden) return;
            if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
            sb.classList.add("hover-reveal");
            sb.removeAttribute("inert");
            sb.setAttribute("aria-hidden", "false");
        }

        function conceal() {
            if (hideTimer) clearTimeout(hideTimer);
            hideTimer = setTimeout(function () {
                if (sb.classList.contains("open")) return;
                sb.classList.remove("hover-reveal");
                sb.setAttribute("aria-hidden", "true");
                sb.setAttribute("inert", "");
            }, 180);
        }

        // Определяем «горячую» зону по координате курсора, а НЕ по прозрачному
        // оверлею-перехватчику. Раньше зона захвата была отдельным элементов
        // поверх страницы и перехватывала клики по ссылкам меню и контенту.
        // Теперь оверлея нет — клики всегда доходят до элементов под курсором.
        function onMove(e) {
            if (sb.classList.contains("open")) return; // на мобиле открыто вручную
            var x = e.clientX;
            var sbRect = sb.getBoundingClientRect();
            // Пока курсор над самим меню (когда оно видно) — держим открытым.
            var overSidebar = sb.classList.contains("hover-reveal") &&
                x <= sbRect.right;
            if (x <= TRIGGER_WIDTH || overSidebar) {
                reveal();
            } else {
                conceal();
            }
        }

        function onResize() {
            TRIGGER_WIDTH = Math.min(Math.round(window.innerWidth * 0.30), 420);
        }

        document.addEventListener("mousemove", onMove);
        window.addEventListener("resize", onResize);
        // Клик по ссылке меню — закрываем выдвинутое по наведению меню.
        sb.addEventListener("click", function (e) {
            if (e.target.closest("a")) conceal();
        });
    }

    /* ---------------------------------------------------- shared helpers */
    function statusBadge(status) {
        var map = {
            ASSIGNED: ["badge-assigned", "Назначено"],
            SUBMITTED: ["badge-submitted", "Сдано"],
            CHECKED: ["badge-checked", "Проверено"],
            APPROVED: ["badge-approved", "Принято"]
        };
        var m = map[status] || ["badge-muted", status];
        return '<span class="badge ' + m[0] + '"><span class="dot"></span>' + esc(m[1]) + "</span>";
    }

    function pageHead(eyebrow, title, subtitle, actions) {
        return '<div class="page-head row between wrap" style="align-items:flex-start">' +
            "<div>" +
            (eyebrow ? '<div class="eyebrow">' + esc(eyebrow) + "</div>" : "") +
            "<h1>" + esc(title) + "</h1>" +
            (subtitle ? "<p>" + esc(subtitle) + "</p>" : "") +
            "</div>" +
            (actions ? '<div class="row wrap gap-sm">' + actions + "</div>" : "") +
            "</div>";
    }

    function statCard(label, value, iconName) {
        return '<div class="stat"><span class="icon">' + icon(iconName) + "</span>" +
            '<div class="label">' + esc(label) + "</div>" +
            '<div class="value">' + esc(value) + "</div></div>";
    }

    function card(title, contentHtml, actionsHtml) {
        return '<div class="card"><div class="card-head"><h2>' + esc(title) + "</h2>" +
            (actionsHtml ? '<div class="spacer"></div>' + actionsHtml : "") +
            "</div>" + contentHtml + "</div>";
    }

    function loading(host) {
        host.innerHTML = '<div class="card"><div class="skeleton" style="height:20px;width:40%;margin-bottom:16px"></div>' +
            '<div class="skeleton" style="height:14px;width:80%;margin-bottom:10px"></div>' +
            '<div class="skeleton" style="height:14px;width:65%"></div></div>';
    }

    function emptyState(iconName, title, sub, actionHtml) {
        return '<div class="empty"><div class="big">' + icon(iconName) + "</div>" +
            "<h3>" + esc(title) + "</h3>" +
            '<p class="muted mt-1">' + esc(sub || "") + "</p>" +
            (actionHtml ? '<div class="mt-2">' + actionHtml + "</div>" : "") +
            "</div>";
    }

    function confirmDialog(opts) {
        return new Promise(function (resolve) {
            var root = $("#modal-root");
            var backdrop = el('<div class="modal-backdrop">' +
                '<div class="modal" role="dialog" aria-modal="true">' +
                '<div class="modal-head"><h3>' + esc(opts.title || "Подтверждение") + "</h3></div>" +
                '<div class="modal-body"><p class="soft">' + esc(opts.message || "") + "</p></div>" +
                '<div class="modal-foot">' +
                '<button class="btn btn-ghost" data-x="cancel">' + esc(opts.cancel || "Отмена") + "</button>" +
                '<button class="btn ' + (opts.danger ? "btn-danger" : "btn-primary") + '" data-x="ok">' + esc(opts.ok || "Подтвердить") + "</button>" +
                "</div></div></div>");
            function cleanup() { backdrop.remove(); }
            $('[data-x="cancel"]', backdrop).addEventListener("click", function () { cleanup(); resolve(false); });
            $('[data-x="ok"]', backdrop).addEventListener("click", function () { cleanup(); resolve(true); });
            backdrop.addEventListener("click", function (e) { if (e.target === backdrop) { cleanup(); resolve(false); } });
            root.appendChild(backdrop);
            applyLocale(backdrop);
        });
    }

    function formDialog(opts) {
        return new Promise(function (resolve) {
            var root = $("#modal-root");
            var fieldsHtml = (opts.fields || []).map(function (f) {
                var id = "f_" + f.name;
                var control;
                if (f.type === "select") {
                    control = '<select id="' + id + '" name="' + f.name + '"' +
                        (f.required ? " required" : "") + ">" +
                        (f.options || []).map(function (o) {
                            var ov = o.value !== undefined ? o.value : o;
                            var ol = o.label !== undefined ? o.label : o;
                            return '<option value="' + esc(ov) + '"' + (String(f.value) === String(ov) ? " selected" : "") + ">" + esc(ol) + "</option>";
                        }).join("") + "</select>";
                } else if (f.type === "textarea") {
                    control = '<textarea id="' + id + '" name="' + f.name + '" placeholder="' + esc(f.placeholder || "") + '"' +
                        (f.maxLength !== undefined ? ' maxlength="' + esc(f.maxLength) + '"' : "") + ">" +
                        esc(f.value || "") + "</textarea>";
                } else {
                    control = '<input id="' + id + '" name="' + f.name + '" type="' + (f.type || "text") + '"' +
                        (f.value !== undefined ? ' value="' + esc(f.value) + '"' : "") +
                        (f.min !== undefined ? ' min="' + esc(f.min) + '"' : "") +
                        (f.max !== undefined ? ' max="' + esc(f.max) + '"' : "") +
                        (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : "") +
                        (f.required ? " required" : "") + ">";
                }
                return '<div class="field"><label for="' + id + '">' + esc(f.label) + (f.required ? " *" : "") + "</label>" +
                    control + (f.hint ? '<span class="hint">' + esc(f.hint) + "</span>" : "") + "</div>";
            }).join("");

            var backdrop = el('<div class="modal-backdrop">' +
                '<div class="modal" role="dialog" aria-modal="true">' +
                '<div class="modal-head"><h3>' + esc(opts.title || "") + "</h3></div>" +
                '<form>' +
                '<div class="modal-body">' + (opts.intro ? '<p class="soft small mb-2">' + esc(opts.intro) + "</p>" : "") + fieldsHtml + "</div>" +
                '<div class="modal-foot">' +
                '<button type="button" class="btn btn-ghost" data-x="cancel">' + esc(opts.cancel || "Отмена") + "</button>" +
                '<button type="submit" class="btn btn-primary">' + esc(opts.ok || "Сохранить") + "</button>" +
                "</div></form></div></div>");
            function cleanup() { backdrop.remove(); }
            $('[data-x="cancel"]', backdrop).addEventListener("click", function () { cleanup(); resolve(null); });
            backdrop.addEventListener("click", function (e) { if (e.target === backdrop) { cleanup(); resolve(null); } });
            $("form", backdrop).addEventListener("submit", function (e) {
                e.preventDefault();
                var result = {};
                (opts.fields || []).forEach(function (f) {
                    var input = $('[name="' + f.name + '"]', backdrop);
                    var v = input.value.trim();
                    result[f.name] = (f.type === "number" && v !== "") ? Number(v) : v;
                });
                cleanup();
                resolve(result);
            });
            root.appendChild(backdrop);
            applyLocale(backdrop);
            var first = $("input,textarea,select", backdrop);
            if (first) setTimeout(function () { first.focus(); }, 60);
        });
    }

    function downloadBlob(filename, content, type) {
        var blob = new Blob([content], { type: type || "text/csv;charset=utf-8" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url; a.download = filename;
        document.body.appendChild(a); a.click(); a.remove();
        URL.revokeObjectURL(url);
    }

    /* =====================================================================
       PAGES
       ===================================================================== */

    /* ------------------------------------------------------ Login / Register */
    route("/login", function (view) {
        document.title = (state.locale === "en" ? "Sign in" : "Вход") + " — Quanta";
        view.innerHTML =
            '<div class="auth-wrap"><div class="auth-card">' +
            '<div class="auth-brand"><div class="brand-logo brand-logo-q"><span class="brand-logo-animation" aria-hidden="true"></span></div>' +
            "<h1>С возвращением</h1><p>Войдите, чтобы продолжить работу</p></div>" +
            '<form id="login-form">' +
            '<div class="field"><label for="l-user">Username or email</label>' +
            '<input id="l-user" type="text" autocomplete="username" placeholder="student@example.com or username" required></div>' +
            '<div class="field"><label for="l-pass">Пароль</label>' +
            '<input id="l-pass" type="password" autocomplete="current-password" placeholder="••••••••" required></div>' +
            '<button class="btn btn-primary btn-block" type="submit" id="l-btn">Войти</button>' +
            "</form>" +
            '<div class="auth-alt">Нет аккаунта? <a href="/register">Зарегистрироваться</a></div>' +
            "</div></div>";

        $("#login-form", view).addEventListener("submit", function (e) {
            e.preventDefault();
            var btn = $("#l-btn");
            btn.disabled = true; btn.textContent = translatedText("Вход…");
            var username = $("#l-user").value.trim();
            api("POST", "/api/v1/auth/login", { username: username, password: $("#l-pass").value })
                .then(function (res) {
                    btn.disabled = false; btn.textContent = translatedText("Войти");
                    if (!res.ok) { handleError(res, "Вход не удался"); return; }
                    var token = res.data && res.data.accessToken;
                    if (!token) { toastErr("Вход не удался", "Токен не получен"); return; }
                    state.token = token;
                    sessionStorage.setItem(TOKEN_KEY, token);
                    return api("GET", "/api/me").then(function (me) {
                        if (!me.ok) { handleError(me, "Профиль недоступен"); return; }
                        saveSession(token, me.data);
                        toastOk("Добро пожаловать", username);
                        return loadNotifications().then(function () { navigate("/dashboard"); });
                    });
                })
                .catch(function () { btn.disabled = false; btn.textContent = translatedText("Войти"); toastErr("Сетевая ошибка"); });
        });
    });

    route("/register", function (view) {
        document.title = (state.locale === "en" ? "Sign up" : "Регистрация") + " — Quanta";
        view.innerHTML =
            '<div class="auth-wrap"><div class="auth-card">' +
            '<div class="auth-brand"><div class="brand-logo brand-logo-q"><span class="brand-logo-animation" aria-hidden="true"></span></div>' +
            "<h1>Создать аккаунт</h1><p>Регистрация студента</p></div>" +
            '<form id="reg-form">' +
            '<div class="field"><label for="r-user">Email *</label>' +
            '<input id="r-user" type="email" autocomplete="email" maxlength="60" placeholder="student@example.com" required></div>' +
            '<div class="field"><label for="r-pass">Пароль *</label>' +
            '<input id="r-pass" type="password" autocomplete="new-password" minlength="6" maxlength="100" placeholder="минимум 6 символов" required></div>' +
            '<div class="field"><label for="r-pass2">Повторите пароль *</label>' +
            '<input id="r-pass2" type="password" autocomplete="new-password" minlength="6" required></div>' +
            '<button class="btn btn-primary btn-block" type="submit" id="r-btn">Создать аккаунт</button>' +
            "</form>" +
            '<div class="auth-alt">Уже есть аккаунт? <a href="/login">Войти</a></div>' +
            "</div></div>";

        $("#reg-form", view).addEventListener("submit", function (e) {
            e.preventDefault();
            var u = $("#r-user").value.trim(), p = $("#r-pass").value, p2 = $("#r-pass2").value;
            if (p !== p2) { toastErr("Пароли не совпадают"); return; }
            var btn = $("#r-btn");
            btn.disabled = true; btn.textContent = translatedText("Создание…");
            api("POST", "/api/v1/auth/register", { username: u, password: p }).then(function (res) {
                btn.disabled = false; btn.textContent = translatedText("Создать аккаунт");
                if (res.ok) {
                    sessionStorage.setItem("pendingVerificationEmail", u);
                    toastOk("Код отправлен", "Введите код из письма");
                    navigate("/verify-email");
                }
                else { handleError(res, "Регистрация не удалась"); }
            }).catch(function () { btn.disabled = false; btn.textContent = translatedText("Создать аккаунт"); toastErr("Сетевая ошибка"); });
        });
    });

    route("/verify-email", function (view) {
        document.title = "Подтверждение email — Quanta";
        var email = sessionStorage.getItem("pendingVerificationEmail") || "";
        view.innerHTML =
            '<div class="auth-wrap"><div class="auth-card">' +
            '<div class="auth-brand"><div class="brand-logo brand-logo-q"><span class="brand-logo-animation" aria-hidden="true"></span></div>' +
            "<h1>Подтвердите email</h1><p>Введите код из письма</p></div>" +
            '<form id="verify-form">' +
            '<div class="field"><label for="v-email">Email *</label>' +
            '<input id="v-email" type="email" autocomplete="email" required></div>' +
            '<div class="field"><label for="v-code">Шестизначный код *</label>' +
            '<input id="v-code" type="text" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="000000" required></div>' +
            '<button class="btn btn-primary btn-block" type="submit" id="v-btn">Подтвердить</button>' +
            "</form>" +
            '<button class="btn btn-secondary btn-block" type="button" id="v-resend" style="margin-top:12px">Отправить код ещё раз</button>' +
            '<div class="auth-alt"><a href="/login">Вернуться ко входу</a></div>' +
            "</div></div>";
        $("#v-email", view).value = email;

        $("#verify-form", view).addEventListener("submit", function (e) {
            e.preventDefault();
            var btn = $("#v-btn");
            btn.disabled = true;
            var emailValue = $("#v-email").value.trim();
            api("POST", "/api/v1/auth/verify-email", { email: emailValue, code: $("#v-code").value.trim() })
                .then(function (res) {
                    btn.disabled = false;
                    if (!res.ok) { handleError(res, "Не удалось подтвердить email"); return; }
                    sessionStorage.removeItem("pendingVerificationEmail");
                    toastOk("Email подтверждён", "Теперь можно войти");
                    navigate("/login");
                })
                .catch(function () { btn.disabled = false; toastErr("Сетевая ошибка"); });
        });

        $("#v-resend", view).addEventListener("click", function () {
            var emailValue = $("#v-email").value.trim();
            api("POST", "/api/v1/auth/resend-verification", { email: emailValue })
                .then(function (res) {
                    if (res.ok) toastOk("Код отправлен");
                    else handleError(res, "Не удалось отправить код");
                });
        });
    });

    /* --------------------------------------------------------- Dashboard */
    route("/dashboard", function (view) {
        setTopbar("Дашборд", "");
        view.innerHTML = pageHead("Обзор", state.locale === "en" ? "Courses" : "Курсы");
        var body = el('<div id="dash-body"></div>');
        view.appendChild(body);
        loading(body);
        if (isAdmin()) return renderAdminDashboard(body);
        return renderUserDashboard(body);
    });

    function renderUserDashboard(host) {
        var coursesUrl = isTeacher() ? "/api/v1/courses/teaching" : "/api/v1/courses/mine";
        Promise.all([
            api("GET", coursesUrl),
            api("GET", "/api/v1/assignments"),
            loadNotifications()
        ]).then(function (results) {
            var courses = (results[0].ok && results[0].data) || [];
            var assignments = (results[1].ok && results[1].data) || [];
            var notifs = results[2] || [];
            var myCourseIds = courses.map(function (c) { return c.id; });
            var relevant = assignments.filter(function (a) {
                return !a.courseId || myCourseIds.indexOf(a.courseId) !== -1 || isTeacher();
            });
            var courseGrid = courses.length
                ? '<div class="course-grid">' + courses.map(function (c) {
                    return '<a class="course-card" href="/courses/' + c.id + '">' +
                        '<div class="course-card-cover"><div class="course-card-mark">' + esc(initials(c.title)) + "</div></div>" +
                        '<div class="course-card-body"><h3>' + esc(c.title) + "</h3>" +
                        '<p>' + esc((c.description || "Без описания").slice(0, 90)) + "</p>" +
                        '<div class="course-card-meta"><span class="chip mono">' + esc(c.inviteCode) + "</span></div></div>" +
                        "</a>";
                }).join("") + "</div>"
                : '<div class="card">' + emptyState("courses", "Пока нет курсов", "Присоединяйтесь по коду приглашения.", '<a class="btn btn-sm btn-primary" href="/courses">Перейти к курсам</a>') + "</div>";

            var recent = notifs.length
                ? notifs.slice(0, 5).map(function (n) {
                    return '<div class="list-row">' + (n.read ? "" : '<span class="dot-new"></span>') +
                        '<div class="grow"><div class="small">' + esc(n.message) + "</div>" +
                        '<div class="small muted">' + fmtDateTime(n.createdAt) + "</div></div></div>";
                }).join("")
                : emptyState("notifications", "Тишина", "Новых уведомлений нет.");

            host.innerHTML =
                '<div class="dashboard-layout">' +
                '<div class="dashboard-courses">' + courseGrid + "</div>" +
                '<aside class="dashboard-notifications">' +
                '<div class="notification-panel-head"><h2>' + (state.locale === "en" ? "Notifications" : "Уведомления") + "</h2>" +
                '<a class="btn btn-sm btn-ghost" href="/notifications">' + (state.locale === "en" ? "View all" : "Все") + "</a></div>" +
                recent +
                "</aside></div>";
            applyLocale(host);
        });
    }

    function renderAdminDashboard(host) {
        api("GET", "/api/v1/admin/stats").then(function (res) {
            if (!res.ok) { handleError(res, "Статистика недоступна"); return; }
            var s = res.data || {};
            host.innerHTML =
                '<div class="grid cols-4 mt-2">' +
                statCard("Пользователи", s.totalUsers || 0, "profile") +
                statCard("Курсы", s.totalCourses || 0, "courses") +
                statCard("Задания", s.totalAssignments || 0, "assignments") +
                statCard("Сдано работ", s.totalSubmissions || 0, "submissions") +
                "</div>" +
                '<div class="grid cols-4 mt-3">' +
                statCard("Студенты", s.students || 0, "profile") +
                statCard("Преподаватели", s.teachers || 0, "teacher") +
                statCard("Админы", s.admins || 0, "admin") +
                statCard("Заблокированы", s.blockedUsers || 0, "blocked") +
                "</div>" +
                '<div class="mt-3">' + card("Быстрые действия",
                    '<div class="row wrap gap-sm">' +
                    '<a class="btn btn-primary" href="/admin">Управление пользователями</a>' +
                    '<a class="btn btn-ghost" href="/admin?tab=courses">Курсы платформы</a>' +
                    '<a class="btn btn-ghost" href="/admin?tab=logs">Системные логи</a>' +
                    '<a class="btn btn-ghost" href="/notifications">Уведомления</a>' +
                    "</div>") + "</div>";
            applyLocale(host);
        }).catch(function () { handleError({ status: 0, data: null }, "Ошибка загрузки"); });
    }

    /* ------------------------------------------------------------ Courses */
    route("/courses", function (view) {
        setTopbar("Курсы", isTeacher() ? "Управление курсами" : "Ваши курсы");
        var actions = isTeacher()
            ? '<button class="btn btn-primary" id="new-course">＋ Новый курс</button>'
            : "";
        view.innerHTML = pageHead("Обучение", "Курсы",
            isTeacher() ? "Создавайте курсы и делитесь кодом приглашения со студентами." : "Присоединяйтесь к курсам по коду приглашения.", actions);
        var host = el('<div id="courses-body"></div>');
        view.appendChild(host);
        loading(host);

        if (isTeacher()) {
            $("#new-course").addEventListener("click", function () {
                formDialog({
                    title: "Новый курс",
                    ok: "Создать",
                    fields: [
                        { name: "title", label: "Название", required: true, placeholder: "Algebra 101" },
                        { name: "description", label: "Описание", type: "textarea", placeholder: "Кратко о курсе" }
                    ]
                }).then(function (data) {
                    if (!data) return;
                    api("POST", "/api/v1/courses", { title: data.title, description: data.description || null })
                        .then(function (res) {
                            if (res.ok) { toastOk("Курс создан", "Код: " + res.data.inviteCode); loadCourses(host); }
                            else handleError(res, "Не удалось создать");
                        });
                });
            });
        }

        loadCourses(host);
    });

    function loadCourses(host, filterMine) {
        var url = filterMine ? "/api/v1/courses/mine" : "/api/v1/courses";
        api("GET", url).then(function (res) {
            if (!res.ok) { handleError(res, "Курсы недоступны"); host.innerHTML = ""; return; }
            var courses = res.data || [];

            var joinBar = !isTeacher()
                ? '<div class="card mb-2"><form id="enroll-form" class="row wrap" style="align-items:flex-end">' +
                  '<div class="field grow mb-0"><label for="invite">Код приглашения</label>' +
                  '<input id="invite" placeholder="например, DEMO-2026" required></div>' +
                  '<button class="btn btn-primary" type="submit">Присоединиться</button></form></div>'
                : "";

            host.innerHTML = joinBar + (courses.length
                ? '<div class="grid cols-3">' + courses.map(function (c) {
                    return '<div class="card" style="display:flex;flex-direction:column">' +
                        '<div class="row" style="gap:12px;align-items:flex-start">' +
                        '<div class="avatar">' + esc(initials(c.title)) + "</div>" +
                        '<div class="grow"><div style="font-weight:700;font-size:16px">' + esc(c.title) + "</div>" +
                        (c.enrolled ? '<span class="badge badge-approved mt-1"><span class="dot"></span>Вы записаны</span>' : '<span class="badge badge-muted mt-1">Не записаны</span>') +
                        "</div></div>" +
                        '<p class="soft small mt-2 grow">' + esc(c.description || "Без описания") + "</p>" +
                        '<div class="row between mt-2" style="border-top:1px solid var(--glass-border);padding-top:12px">' +
                        '<span class="chip mono">' + esc(c.inviteCode) + "</span>" +
                        '<a class="btn btn-sm btn-ghost" href="/courses/' + c.id + '">Открыть →</a>' +
                        "</div></div>";
                }).join("") + "</div>"
                : '<div class="card">' + emptyState("courses", "Курсов пока нет",
                    isTeacher() ? "Создайте первый курс кнопкой выше." : "Введите код приглашения, чтобы присоединиться.") + "</div>");

            var ef = $("#enroll-form");
            if (ef) ef.addEventListener("submit", function (e) {
                e.preventDefault();
                api("POST", "/api/v1/courses/enroll", { inviteCode: $("#invite").value.trim() }).then(function (r) {
                    if (r.ok) { toastOk("Вы записаны", r.data.title); loadCourses(host); }
                    else handleError(r, "Не удалось присоединиться");
                });
            });
        });
    }

    /* ------------------------------------------------------ Course Details */
    route("/courses/:id", function (view, params, query) {
        setTopbar("Курс", "Детали курса");
        var host = el('<div id="course-detail"></div>');
        view.appendChild(host);
        loading(host);

        Promise.all([
            api("GET", "/api/v1/courses/" + params.id),
            api("GET", "/api/v1/assignments"),
            api("GET", "/api/v1/courses/" + params.id + "/materials")
        ]).then(function (results) {
            var course = results[0].ok ? results[0].data : null;
            if (!course) { renderNotFoundInline(host, "Курс не найден"); return; }
            var allAssignments = (results[1].ok && results[1].data) || [];
            var materials = (results[2].ok && results[2].data) || [];
            var courseAssignments = allAssignments.filter(function (a) { return a.courseId === params.id; });

            var tab = query.tab || "files";
            var header =
                '<div class="breadcrumbs crumbs"><a href="/courses">Курсы</a><span class="sep">/</span><span>' + esc(course.title) + "</span></div>" +
                '<div class="hero mb-2">' +
                '<div class="row wrap between">' +
                "<div><h1>" + esc(course.title) + "</h1>" +
                '<p>' + esc(course.description || "Без описания") + "</p></div>" +
                '<div class="row gap-sm">' +
                '<span class="chip mono">Код: ' + esc(course.inviteCode) + "</span>" +
                (course.enrolled ? '<span class="badge badge-approved"><span class="dot"></span>Записаны</span>' : "") +
                "</div></div>";

            var tabs = [
                { id: "files", label: state.locale === "en" ? "Files" : "Файлы" },
                { id: "assignments", label: state.locale === "en" ? "Assignments" : "Задания" },
                { id: "grades", label: state.locale === "en" ? "Grades" : "Оценки" }
            ];
            if (tabs.every(function (t) { return t.id !== tab; })) tab = "files";

            var tabBar = '<div class="course-tabs" role="tablist">' + tabs.map(function (t) {
                return '<button class="course-tab' + (tab === t.id ? " active" : "") + '" role="tab" data-course-tab="' + t.id + '">' + t.label + "</button>";
            }).join("") + "</div>";

            host.innerHTML = header + tabBar + '<div id="course-tab-body"></div>';
            var tabBody = $("#course-tab-body");

            $$("[data-course-tab]", host).forEach(function (b) {
                b.addEventListener("click", function () { navigate("/courses/" + params.id + "?tab=" + b.dataset.courseTab); });
            });

            if (tab === "files") {
                var fileActions = isTeacher()
                    ? '<button class="btn btn-sm btn-primary" id="upload-material">' + (state.locale === "en" ? "Upload file" : "Загрузить файл") + "</button>" +
                      '<button class="btn btn-sm btn-ghost" id="manage-course">' + (state.locale === "en" ? "Edit course" : "Редактировать") + "</button>"
                    : "";
                tabBody.innerHTML = card(state.locale === "en" ? "Course files" : "Файлы курса", materials.length
                    ? materials.map(function (m) {
                        return '<div class="list-row"><span class="ico">' + icon("document") + '</span>' +
                            '<div class="grow"><div style="font-weight:600">' + esc(m.fileName) + "</div>" +
                            '<div class="small muted">' + (m.sizeBytes ? Math.round(m.sizeBytes / 1024) + " KB · " : "") + fmtDateTime(m.uploadedAt) + "</div>" +
                            '<button class="btn btn-sm btn-ghost" data-material-file="' + esc(m.id) + '" data-file-name="' + '"' + esc(m.fileName) + '"' +
                            '">' +
                            (state.locale === "en" ? "Download" : "Скачать") + "</button></div>";
                    }).join("")
                    : emptyState("folder", state.locale === "en" ? "No files" : "Материалов нет", state.locale === "en" ? "No course files have been uploaded." : "Преподаватель может загрузить файлы курса."),
                    fileActions);
                bindMaterialFileDownloads(tabBody, params.id);

                if (isTeacher()) {
                    $("#manage-course").addEventListener("click", function () {
                        formDialog({
                            title: state.locale === "en" ? "Edit course" : "Редактировать курс",
                            ok: state.locale === "en" ? "Save" : "Сохранить",
                            fields: [
                                { name: "title", label: state.locale === "en" ? "Title" : "Название", value: course.title },
                                { name: "description", label: state.locale === "en" ? "Description" : "Описание", type: "textarea", value: course.description || "" }
                            ]
                        }).then(function (d) {
                            if (!d) return;
                            api("PUT", "/api/v1/courses/" + params.id, { title: d.title, description: d.description || null })
                                .then(function (r) { if (r.ok) { toastOk("Курс обновлён"); render(); } else handleError(r, "Ошибка"); });
                        });
                    });
                    $("#upload-material").addEventListener("click", function () {
                        var inp = document.createElement("input");
                        inp.type = "file";
                        inp.addEventListener("change", function () {
                            if (!inp.files.length) return;
                            var fd = new FormData(); fd.append("file", inp.files[0]);
                            api("POST", "/api/v1/courses/" + params.id + "/materials", fd).then(function (r) {
                                if (r.ok) { toastOk("Материал загружен", inp.files[0].name); render(); }
                                else handleError(r, "Не удалось загрузить");
                            });
                        });
                        inp.click();
                    });
                }
            } else if (tab === "assignments") {
                var assignmentContent = courseAssignments.length
                    ? '<div class="table-wrap"><table><thead><tr><th>' + (state.locale === "en" ? "Assignment" : "Задание") + "</th><th>" + (state.locale === "en" ? "Status" : "Статус") + "</th><th>" + (state.locale === "en" ? "Deadline" : "Дедлайн") + "</th><th>" + (state.locale === "en" ? "Points" : "Баллы") + "</th></tr></thead><tbody>" +
                      courseAssignments.map(function (a) {
                          return "<tr><td><a href=\"/assignments/" + a.id + '"><b>' + esc(a.title) + "</b></a>" +
                              '<div class="small muted mono">' + esc(a.businessKey) + "</div></td>" +
                              "<td>" + statusBadge(a.status) + "</td><td>" + fmtDate(a.deadline) + "</td><td>" + (a.maxPoints || "—") + "</td></tr>";
                      }).join("") + "</tbody></table></div>"
                    : emptyState("assignments", state.locale === "en" ? "No assignments" : "Нет заданий", state.locale === "en" ? "There are no assignments in this course." : "В этом курсе пока нет заданий.");
                var assignmentActions = isTeacher()
                    ? '<button class="btn btn-primary" id="new-course-assignment">＋ Новое задание</button>'
                    : "";
                tabBody.innerHTML = card(
                    state.locale === "en" ? "Course assignments" : "Задания курса",
                    assignmentContent,
                    assignmentActions);
                if (isTeacher()) {
                    bindNewAssignment(tabBody, params.id, "new-course-assignment", function () { render(); });
                }
            } else {
                if (isTeacher()) {
                    loadGradebook(params.id, tabBody);
                } else {
                    tabBody.innerHTML = card(state.locale === "en" ? "Grades" : "Оценки", courseAssignments.length
                        ? '<div class="table-wrap"><table><thead><tr><th>' + (state.locale === "en" ? "Assignment" : "Задание") + "</th><th>" + (state.locale === "en" ? "Status" : "Статус") + "</th></tr></thead><tbody>" +
                          courseAssignments.map(function (a) {
                              return "<tr><td><a href=\"/submissions/" + a.id + '"><b>' + esc(a.title) + "</b></a></td><td>" + statusBadge(a.status) + "</td></tr>";
                          }).join("") + "</tbody></table></div>"
                        : emptyState("gradebook", state.locale === "en" ? "No grades" : "Оценок нет", state.locale === "en" ? "Grades will appear after review." : "Оценки появятся после проверки."));
                }
            }
        });
    });

    function renderNotFoundInline(host, msg) {
        host.innerHTML = '<div class="card">' + emptyState("search", msg || "Не найдено", "",
            '<a class="btn btn-primary" href="/dashboard">На главную</a>') + "</div>";
    }

    /* --------------------------------------------------- Assignments list */
    route("/assignments", function (view) {
        setTopbar("Задания", "Все задания");
        var actions = isTeacher() ? '<button class="btn btn-primary" id="new-assignment">＋ Новое задание</button>' : "";
        view.innerHTML = pageHead("Работа", "Задания",
            isTeacher() ? "Создавайте и редактируйте задания, привязывайте их к курсам." : "Задания ваших курсов и открытые работы.", actions);
        var host = el('<div id="assignments-body"></div>');
        view.appendChild(host);
        loading(host);

        if (isTeacher()) bindNewAssignment(host);
        loadAssignments(host);
    });

    function bindNewAssignment(host, selectedCourseId, buttonId, onCreated) {
        $("#" + (buttonId || "new-assignment")).addEventListener("click", function () {
            var coursesPath = isAdmin() ? "/api/v1/admin/courses" : "/api/v1/courses/teaching";
            api("GET", coursesPath).then(function (cr) {
                if (!cr.ok) { handleError(cr, "Курсы недоступны"); return; }
                var courses = cr.data || [];
                if (!isAdmin() && !courses.length) {
                    toastErr("Нет назначенных курсов", "Назначьте курс этому преподавателю в админ-панели.");
                    return;
                }
                var courseOptions = courses.map(function (c) { return { value: c.id, label: c.title }; });
                if (isAdmin()) courseOptions.unshift({ value: "", label: "— без курса —" });
                formDialog({
                    title: "Новое задание", ok: "Создать",
                    fields: [
                        { name: "businessKey", label: "Бизнес-ключ", placeholder: "HW-1001", hint: "Необязательно — ключ будет создан автоматически" },
                        { name: "title", label: "Название", required: true, placeholder: "Эссе по теме…" },
                        { name: "description", label: "Описание задания", type: "textarea", maxLength: 2000, placeholder: "Что нужно выполнить" },
                        { name: "courseId", label: "Курс", type: "select", required: !isAdmin(), value: selectedCourseId, options: courseOptions },
                        { name: "deadline", label: "Дедлайн", type: "datetime-local", hint: "Необязательно" },
                        { name: "maxPoints", label: "Максимум баллов", type: "number", min: 1, max: 10000, hint: "Необязательно" }
                    ]
                }).then(function (d) {
                    if (!d) return;
                    var body = {
                        businessKey: d.businessKey || ("HW-" + uuid().replace(/-/g, "").slice(0, 12).toUpperCase()),
                        title: d.title,
                        description: d.description || null
                    };
                    if (d.courseId) body.courseId = d.courseId;
                    if (d.deadline) body.deadline = new Date(d.deadline).toISOString();
                    if (d.maxPoints) body.maxPoints = d.maxPoints;
                    api("POST", "/api/v1/assignments", body).then(function (r) {
                        if (r.ok) {
                            toastOk("Задание создано", d.title);
                            if (onCreated) onCreated();
                            else loadAssignments(host);
                        }
                        else handleError(r, "Не удалось создать");
                    });
                });
            });
        });
    }

    function loadAssignments(host) {
        Promise.all([api("GET", "/api/v1/assignments"), api("GET", "/api/v1/courses")]).then(function (results) {
            var list = (results[0].ok && results[0].data) || [];
            var courses = (results[1].ok && results[1].data) || [];
            var cMap = {}; courses.forEach(function (c) { cMap[c.id] = c.title; });
            state.__courses = cMap;

            if (!list.length) {
                host.innerHTML = '<div class="card">' + emptyState("assignments", "Заданий нет",
                    isTeacher() ? "Создайте первое задание." : "Пока заданий нет.", isTeacher() ? "" : "") + "</div>";
                return;
            }

            var statusFilter = state.__assignFilter || "ALL";
            var filtered = list.filter(function (a) { return statusFilter === "ALL" || a.status === statusFilter; });

            var bar = '<div class="row wrap gap-sm mb-2">' +
                ["ALL", "ASSIGNED", "SUBMITTED", "CHECKED", "APPROVED"].map(function (s) {
                    var label = s === "ALL" ? "Все" : ({ ASSIGNED: "Назначены", SUBMITTED: "Сданы", CHECKED: "Проверены", APPROVED: "Приняты" })[s];
                    return '<button class="btn btn-sm ' + (statusFilter === s ? "btn-primary" : "btn-ghost") + '" data-filter="' + s + '">' + label + "</button>";
                }).join("") + "</div>";

            var table =
                '<div class="table-wrap"><table><thead><tr><th>Задание</th><th>Курс</th><th>Статус</th><th>Дедлайн</th><th>Баллы</th><th></th></tr></thead><tbody>' +
                filtered.map(function (a) {
                    return "<tr><td><a href=\"/assignments/" + a.id + '"><b>' + esc(a.title) + "</b></a>" +
                        '<div class="small muted mono">' + esc(a.businessKey) + "</div>" +
                        (a.description ? '<div class="small muted">' + esc(a.description.slice(0, 100)) + "</div>" : "") + "</td>" +
                        "<td>" + esc(cMap[a.courseId] || "—") + "</td>" +
                        "<td>" + statusBadge(a.status) + "</td>" +
                        "<td>" + fmtDate(a.deadline) + (a.deadline ? '<div class="small muted">' + relative(a.deadline) + "</div>" : "") + "</td>" +
                        "<td>" + (a.maxPoints || "—") + "</td>" +
                        '<td><div class="td-actions">' +
                        '<a class="btn btn-sm btn-ghost" href="/assignments/' + a.id + '">Открыть</a>' +
                        (isStudent() ? '<a class="btn btn-sm btn-accent" href="/assignments/' + a.id + '/submit">Сдать</a>' : "") +
                        (isTeacher() ? '<a class="btn btn-sm btn-ghost" href="/grading?assignment=' + a.id + '">Проверить</a>' : "") +
                        "</div></td></tr>";
                }).join("") + "</tbody></table></div>";

            host.innerHTML = bar + '<div class="card">' + table + "</div>";
            $$("[data-filter]", host).forEach(function (b) {
                b.addEventListener("click", function () { state.__assignFilter = b.dataset.filter; loadAssignments(host); });
            });
        });
    }

    /* ------------------------------------------------- Assignment Details */
    route("/assignments/:id", function (view, params) {
        setTopbar("Задание", "Детали задания");
        var host = el('<div id="assign-detail"></div>');
        view.appendChild(host);
        loading(host);

        Promise.all([api("GET", "/api/v1/assignments/" + params.id), api("GET", "/api/v1/courses")]).then(function (results) {
            if (!results[0].ok) { renderNotFoundInline(host, "Задание не найдено"); return; }
            var a = results[0].data;
            var courses = (results[1].ok && results[1].data) || [];
            var cMap = {}; courses.forEach(function (c) { cMap[c.id] = c.title; });

            var overdue = a.deadline && new Date(a.deadline) < new Date();
            var header =
                '<div class="crumbs"><a href="/assignments">Задания</a><span class="sep">/</span><span>' + esc(a.businessKey) + "</span></div>" +
                '<div class="hero mb-2"><div class="row wrap between">' +
                "<div><div class=\"small muted mono\">" + esc(a.businessKey) + "</div>" +
                "<h1>" + esc(a.title) + "</h1>" +
                '<div class="row wrap gap-sm mt-1">' + statusBadge(a.status) +
                '<span class="chip">' + esc(cMap[a.courseId] || "Без курса") + "</span>" +
                (a.maxPoints ? '<span class="chip">Макс: ' + a.maxPoints + "</span>" : "") +
                (a.deadline ? '<span class="chip' + (overdue ? " badge-danger" : "") + '">Дедлайн: ' + fmtDateTime(a.deadline) + "</span>" : "") +
                "</div></div>" +
                '<div class="row gap-sm">' +
                (isStudent() && !overdue && a.status !== "APPROVED" ? '<a class="btn btn-primary" href="/assignments/' + a.id + '/submit">Сдать работу</a>' : "") +
                (isTeacher() ? '<a class="btn btn-ghost" href="/grading?assignment=' + a.id + '">Проверить работы</a>' : "") +
                '<a class="btn btn-ghost" href="/submissions/' + a.id + '">Мои сдачи</a>' +
                "</div></div></div>";

            var description = a.description
                ? card("Описание задания", '<p class="soft" style="white-space:pre-wrap">' + esc(a.description) + "</p>")
                : "";
            host.innerHTML = header + description + '<div id="assign-extra"></div>';
            var extra = $("#assign-extra");

            if (isStudent()) {
                api("GET", "/api/v1/assignments/" + a.id + "/submissions").then(function (sr) {
                    var subs = (sr.ok && sr.data) || [];
                    var mine = subs.length
                        ? '<div class="table-wrap"><table><thead><tr><th>Дата</th><th>Текст</th><th>Файл</th></tr></thead><tbody>' +
                          subs.map(function (s) {
                              return "<tr><td>" + fmtDateTime(s.submittedAt) + "</td><td>" + esc((s.textAnswer || "").slice(0, 100)) + "</td><td>" +
                                  (s.fileName ? '<button class="btn btn-sm btn-ghost" data-submission-file="' + s.id + '" data-file-name="' + esc(s.fileName) + '">' + esc(s.fileName) + "</button>" : "—") +
                                  "</td></tr>";
                          }).join("") + "</tbody></table></div>"
                        : emptyState("submissions", "Вы ещё не сдавали", "Отправьте решение до дедлайна.");
                    extra.innerHTML = card("Мои сдачи", mine);
                    bindSubmissionFileDownloads(extra, a.id);
                });
            } else if (isTeacher()) {
                api("GET", "/api/v1/assignments/" + a.id + "/submissions/all").then(function (sr) {
                    var subs = (sr.ok && sr.data) || [];
                    var body = subs.length
                        ? '<div class="table-wrap"><table><thead><tr><th>Студент</th><th>Дата</th><th>Текст</th><th>Файл</th><th></th></tr></thead><tbody>' +
                          subs.map(function (s) {
                              return "<tr><td>" + esc(s.studentUsername || (s.studentId || "").slice(0, 8)) + "</td><td>" + fmtDateTime(s.submittedAt) + "</td>" +
                                  "<td>" + esc((s.textAnswer || "").slice(0, 80)) + "</td><td>" +
                                  (s.fileName ? '<button class="btn btn-sm btn-ghost" data-submission-file="' + s.id + '" data-file-name="' + esc(s.fileName) + '">' + esc(s.fileName) + "</button>" : "—") +
                                  "</td>" +
                                  '<td><a class="btn btn-sm btn-accent" href="/grading?assignment=' + a.id + '&submission=' + s.id + '">Оценить</a></td></tr>';
                          }).join("") + "</tbody></table></div>"
                        : emptyState("inbox", "Работ пока нет", "Студенты ещё не сдали это задание.");
                    extra.innerHTML = card("Все сдачи (" + subs.length + ")", body,
                        '<a class="btn btn-sm btn-primary" href="/grading?assignment=' + a.id + '">К проверке</a>');
                    bindSubmissionFileDownloads(extra, a.id);

                    var approveBtn = a.status === "CHECKED"
                        ? '<div class="card mt-2"><div class="row between wrap"><div><b>Задание проверено</b><div class="small muted">Можно финально принять.</div></div>' +
                          '<button class="btn btn-ok" id="approve-btn">' + icon("review") + ' Принять задание</button></div></div>' : "";
                    if (approveBtn) {
                        extra.innerHTML += approveBtn;
                        $("#approve-btn").addEventListener("click", function () {
                            api("POST", "/api/v1/assignments/" + a.id + "/approve").then(function (r) {
                                if (r.ok) { toastOk("Задание принято"); render(); } else handleError(r, "Не удалось принять");
                            });
                        });
                    }
                });
            }
        });
    });

    /* ------------------------------------------------ Submissions history */
    route("/submissions/:assignmentId", function (view, params) {
        setTopbar("Сдачи", "История сдач");
        var host = el('<div id="subs-history"></div>');
        view.appendChild(host);
        loading(host);
        api("GET", "/api/v1/assignments/" + params.assignmentId + "/submissions").then(function (res) {
            if (!res.ok) { handleError(res, "История недоступна"); host.innerHTML = ""; return; }
            var subs = res.data || [];
            var content = subs.length
                ? '<div class="table-wrap"><table><thead><tr><th>Дата</th><th>Ответ</th><th>Файл</th><th>Оценка</th></tr></thead><tbody>' +
                  subs.map(function (s) {
                      return "<tr><td>" + fmtDateTime(s.submittedAt) + "</td><td>" + esc(s.textAnswer || "—") + "</td><td>" +
                          (s.fileName ? '<button class="btn btn-sm btn-ghost" data-submission-file="' + s.id + '" data-file-name="' + esc(s.fileName) + '">' + esc(s.fileName) + "</button>" : "—") +
                          "</td>" +
                          "<td>" + feedbackCell(params.assignmentId, s.id) + "</td></tr>";
                  }).join("") + "</tbody></table></div>"
                : emptyState("inbox", "Сдач нет", "Вы ещё не отправляли решение.");
            host.innerHTML =
                '<div class="crumbs"><a href="/assignments/' + params.assignmentId + '">Задание</a><span class="sep">/</span><span>Сдачи</span></div>' +
                '<div class="hero mb-2"><h1>История сдач</h1><p class="small">Все ваши попытки по заданию.</p></div>' +
                card("Попытки", content,
                    '<a class="btn btn-sm btn-primary" href="/assignments/' + params.assignmentId + '/submit">Новая сдача</a>');
            hydrateFeedback(params.assignmentId);
            bindSubmissionFileDownloads(host, params.assignmentId);
        });
    });

    function feedbackCell(assignmentId, submissionId) {
        return '<span class="muted small" data-fb="' + submissionId + '">…</span>';
    }
    // hydrate feedback spans async
    function hydrateFeedback(assignmentId) {
        $$("[data-fb]").forEach(function (span) {
            var sid = span.getAttribute("data-fb");
            api("GET", "/api/v1/assignments/" + assignmentId + "/submissions/" + sid + "/feedback").then(function (r) {
                if (r.ok && r.data) {
                    var fb = r.data;
                    span.innerHTML = (fb.grade !== null && fb.grade !== undefined ? '<span class="badge badge-approved">' + fb.grade + "</span> " : "") +
                        (fb.returned ? '<span class="badge badge-danger">На доработку</span>' : "") +
                        (fb.comment ? '<div class="small muted">' + esc(fb.comment) + "</div>" : "");
                } else { span.textContent = "—"; }
            }).catch(function () { span.textContent = "—"; });
        });
    }

    /* ------------------------------------------------------ Submission page */
    route("/assignments/:id/submit", function (view, params) {
        setTopbar("Сдача работы", "Отправка решения");
        var host = el('<div id="submit-page"></div>');
        view.appendChild(host);
        loading(host);

        api("GET", "/api/v1/assignments/" + params.id).then(function (res) {
            if (!res.ok) { renderNotFoundInline(host, "Задание не найдено"); return; }
            var a = res.data;
            var overdue = a.deadline && new Date(a.deadline) < new Date();

            host.innerHTML = pageHead("Сдача", "Отправить решение",
                "Задание: " + a.title) +
                '<div class="crumbs"><a href="/assignments/' + a.id + '">← Назад к заданию</a></div>' +
                card("Ваш ответ",
                    (overdue ? '<div class="card mb-2" style="border-color:var(--bad);background:rgba(255,111,145,.08)"><b style="color:var(--bad)">Дедлайн истёк.</b> <span class="soft small">Отправка новой сдачи недоступна, но вы можете редактировать существующую до блокировки.</span></div>' : "") +
                    '<div class="grid cols-2">' +
                    '<form id="text-form">' +
                    '<div class="field"><label for="answer">Текстовый ответ</label>' +
                    '<textarea id="answer" placeholder="Напишите ответ здесь…" maxlength="20000"></textarea></div>' +
                    '<button class="btn btn-primary" type="submit">Отправить текст</button>' +
                    "</form>" +
                    "<div>" +
                    '<div class="field"><label>Файл</label>' +
                    '<input type="file" id="file-input"></div>' +
                    '<button class="btn btn-accent btn-block" id="upload-btn">Загрузить файл</button>' +
                    '<p class="small muted mt-2">Можно отправить и текст, и файл.</p>' +
                    "</div></div>") +
                '<div class="mt-2"><a class="btn btn-ghost" href="/submissions/' + a.id + '">Мои сдачи</a></div>';

            $("#text-form").addEventListener("submit", function (e) {
                e.preventDefault();
                var text = $("#answer").value.trim();
                if (!text) { toastErr("Пустой ответ", "Введите текст"); return; }
                api("POST", "/api/v1/assignments/" + a.id + "/submissions", { textAnswer: text }).then(function (r) {
                    if (r.ok) { toastOk("Ответ отправлен"); navigate("/submissions/" + a.id); }
                    else handleError(r, "Не удалось отправить");
                });
            });

            $("#upload-btn").addEventListener("click", function () {
                var inp = $("#file-input");
                if (!inp.files.length) { toastErr("Файл не выбран"); return; }
                var fd = new FormData(); fd.append("file", inp.files[0]);
                api("POST", "/api/v1/assignments/" + a.id + "/submissions/file", fd).then(function (r) {
                    if (r.ok) { toastOk("Файл загружен", inp.files[0].name); navigate("/submissions/" + a.id); }
                    else handleError(r, "Не удалось загрузить");
                });
            });
        });
    });

    /* -------------------------------------------------------- Grading page */
    route("/grading", function (view, params, query) {
        if (!isTeacher()) { renderNotFound("Доступ запрещён", "Проверять работы могут только преподаватели."); return; }
        setTopbar("Проверка работ", "Оценка и возврат на доработку");
        view.innerHTML = pageHead("Преподавание", "Проверка работ",
            "Выберите задание, изучите сдачи студентов и выставьте оценки.");
        var host = el('<div id="grading-body"></div>');
        view.appendChild(host);
        loading(host);

        api("GET", "/api/v1/assignments").then(function (res) {
            var assignments = (res.ok && res.data) || [];
            if (!assignments.length) {
                host.innerHTML = '<div class="card">' + emptyState("assignments", "Нет заданий", "Сначала создайте задание.") + "</div>";
                return;
            }
            var selected = query.assignment || (assignments[0] && assignments[0].id);

            var selector = '<div class="card mb-2"><div class="row wrap" style="align-items:flex-end">' +
                '<div class="field grow mb-0"><label for="pick-assign">Задание</label><select id="pick-assign">' +
                assignments.map(function (a) {
                    return '<option value="' + a.id + '"' + (a.id === selected ? " selected" : "") + ">" + esc(a.businessKey + " — " + a.title) + "</option>";
                }).join("") + "</select></div></div></div>";

            host.innerHTML = selector + '<div id="grading-list"></div>';

            $("#pick-assign").addEventListener("change", function () {
                loadSubmissionsForGrading($("#pick-assign").value, $("#grading-list"));
            });
            loadSubmissionsForGrading(selected, $("#grading-list"));
        }).catch(function () { handleError({ status: 0 }, "Ошибка"); });
    });

    function loadSubmissionsForGrading(assignmentId, host) {
        loading(host);
        Promise.all([
            api("GET", "/api/v1/assignments/" + assignmentId + "/submissions/all"),
            api("GET", "/api/v1/assignments/" + assignmentId)
        ]).then(function (results) {
            var subs = (results[0].ok && results[0].data) || [];
            var assignment = results[1].ok ? results[1].data : null;

            if (!subs.length) {
                host.innerHTML = '<div class="card">' + emptyState("inbox", "Сдач нет", "Пока никто не сдал это задание.") + "</div>";
                return;
            }

            var cardsHtml = subs.map(function (s) {
                return '<div class="card mb-2" data-sub="' + s.id + '">' +
                    '<div class="row between wrap" style="align-items:flex-start">' +
                    '<div class="row gap-sm">' +
                    '<div class="avatar sm">' + esc(initials(s.studentUsername || "??")) + "</div>" +
                    '<div><div style="font-weight:600">' + esc(s.studentUsername || ("Студент " + (s.studentId || "").slice(0, 8))) + "</div>" +
                    '<div class="small muted">' + fmtDateTime(s.submittedAt) + "</div></div></div>" +
                    '<span class="badge badge-muted mono">' + esc((s.id || "").slice(0, 8)) + "</span>" +
                    "</div>" +
                    (s.textAnswer ? '<div class="mt-2" style="background:rgba(12,6,24,.5);border:1px solid var(--glass-border);border-radius:12px;padding:14px;white-space:pre-wrap">' + esc(s.textAnswer) + "</div>" : '<p class="small muted mt-2">Без текстового ответа</p>') +
                    (s.fileName ? '<button class="btn btn-sm btn-ghost mt-2" data-submission-file="' + s.id + '" data-file-name="' + esc(s.fileName) + '">📎 ' + esc(s.fileName) + "</button>" : "") +
                    '<div class="row wrap gap-sm mt-2" style="border-top:1px solid var(--glass-border);padding-top:12px">' +
                    '<div class="field mb-0" style="width:120px"><label>Оценка</label>' +
                    '<input type="number" min="0" max="' + (assignment && assignment.maxPoints ? assignment.maxPoints : 100) + '" id="grade-' + s.id + '" placeholder="0"></div>' +
                    '<div class="field mb-0 grow"><label>Комментарий</label>' +
                    '<input type="text" maxlength="4000" id="comment-' + s.id + '" placeholder="Комментарий…"></div>' +
                    '<button class="btn btn-ok" data-grade="' + s.id + '">Выставить</button>' +
                    '<button class="btn btn-danger" data-return="' + s.id + '">Вернуть</button>' +
                    "</div>" +
                    '<div class="mt-1 small muted" data-cur="' + s.id + '"></div>' +
                    "</div>";
            }).join("");

            host.innerHTML = '<div class="card-head"><h2>Сдачи (' + subs.length + ")</h2></div>" + cardsHtml;
            bindSubmissionFileDownloads(host, assignmentId);

            subs.forEach(function (s) {
                api("GET", "/api/v1/assignments/" + assignmentId + "/submissions/" + s.id + "/feedback").then(function (r) {
                    var cur = $('[data-cur="' + s.id + '"]');
                    if (cur && r.ok && r.data) {
                        var fb = r.data;
                        if (fb.grade !== null && fb.grade !== undefined) {
                            $("#grade-" + s.id).value = fb.grade;
                        }
                        if (fb.comment) $("#comment-" + s.id).value = fb.comment;
                        cur.innerHTML = (fb.returned ? '<span class="badge badge-danger">Возвращено</span> ' : "") +
                            (fb.grade !== null ? "Текущая оценка: <b>" + fb.grade + "</b>" : "Оценка не выставлена");
                    }
                });
            });

            $$("[data-grade]", host).forEach(function (b) {
                b.addEventListener("click", function () {
                    var sid = b.dataset.grade;
                    var gradeVal = $("#grade-" + sid).value.trim();
                    var comment = $("#comment-" + sid).value.trim();
                    var body = {};
                    if (gradeVal !== "") body.grade = Number(gradeVal);
                    if (comment) body.comment = comment;
                    api("POST", "/api/v1/assignments/" + assignmentId + "/submissions/" + sid + "/feedback", body).then(function (r) {
                        if (r.ok) { toastOk("Оценка сохранена"); loadSubmissionsForGrading(assignmentId, host); }
                        else handleError(r, "Не удалось оценить");
                    });
                });
            });

            $$("[data-return]", host).forEach(function (b) {
                b.addEventListener("click", function () {
                    var sid = b.dataset.return;
                    var comment = $("#comment-" + sid).value.trim();
                    confirmDialog({ title: "Вернуть на доработку?", message: "Работа будет возвращена студенту с комментарием.", ok: "Вернуть", danger: true }).then(function (ok) {
                        if (!ok) return;
                        api("POST", "/api/v1/assignments/" + assignmentId + "/submissions/" + sid + "/return", comment ? { comment: comment } : {}).then(function (r) {
                            if (r.ok) { toastOk("Работа возвращена"); loadSubmissionsForGrading(assignmentId, host); }
                            else handleError(r, "Не удалось вернуть");
                        });
                    });
                });
            });
        });
    }

    /* --------------------------------------------------------- Gradebook */
    route("/gradebook", function (view, params, query) {
        if (!isTeacher()) { renderNotFound("Доступ запрещён", "Журнал оценок доступен преподавателям."); return; }
        setTopbar("Журнал оценок", "Успеваемость по курсу");
        view.innerHTML = pageHead("Преподавание", "Журнал оценок",
            "Сводная таблица оценок студентов по заданиям курса. Экспорт в CSV.",
            '<button class="btn btn-ghost" id="export-csv">⤓ Экспорт CSV</button>');
        var host = el('<div id="gradebook-body"></div>');
        view.appendChild(host);
        loading(host);

        api("GET", "/api/v1/courses").then(function (res) {
            var courses = (res.ok && res.data) || [];
            if (!courses.length) {
                host.innerHTML = '<div class="card">' + emptyState("gradebook", "Нет курсов", "Создайте курс, чтобы вести журнал.") + "</div>";
                return;
            }
            var selected = query.course || (courses[0] && courses[0].id);
            var selector = '<div class="card mb-2"><div class="field mb-0"><label for="pick-course">Курс</label>' +
                '<select id="pick-course">' + courses.map(function (c) {
                    return '<option value="' + c.id + '"' + (c.id === selected ? " selected" : "") + ">" + esc(c.title) + "</option>";
                }).join("") + "</select></div></div>";
            host.innerHTML = selector + '<div id="gb-table"></div>';

            var current = selected;
            $("#pick-course").addEventListener("change", function () {
                current = $("#pick-course").value;
                loadGradebook(current, $("#gb-table"));
            });
            $("#export-csv").addEventListener("click", function () {
                api("GET", "/api/v1/courses/" + current + "/gradebook/export").then(function (r) {
                    if (r.csv !== undefined && r.ok) { downloadBlob("gradebook-" + current + ".csv", r.csv); toastOk("Экспорт готов"); }
                    else handleError(r, "Не удалось экспортировать");
                });
            });
            loadGradebook(selected, $("#gb-table"));
        });
    });

    function loadGradebook(courseId, host) {
        loading(host);
        api("GET", "/api/v1/courses/" + courseId + "/gradebook").then(function (res) {
            if (!res.ok) { handleError(res, "Журнал недоступен"); host.innerHTML = ""; return; }
            var gb = res.data || { rows: [] };
            var rows = gb.rows || [];
            if (!rows.length) {
                host.innerHTML = '<div class="card">' + emptyState("gradebook", "В курсе нет студентов", "Добавьте студентов на странице курса.") + "</div>";
                return;
            }
            // collect assignment columns
            var cols = [];
            var seen = {};
            rows.forEach(function (r) { (r.entries || []).forEach(function (e) { if (!seen[e.assignmentId]) { seen[e.assignmentId] = true; cols.push({ id: e.assignmentId, title: e.assignmentTitle, key: e.businessKey, max: e.maxPoints }); } }); });

            var thead = "<tr><th>Студент</th>" + cols.map(function (c) { return "<th>" + esc(c.key) + '<div class="small muted">' + esc(c.title || "") + "</div></th>"; }).join("") + "<th>Среднее</th></tr>";
            var tbody = rows.map(function (r) {
                var map = {}; (r.entries || []).forEach(function (e) { map[e.assignmentId] = e; });
                var sum = 0, cnt = 0;
                var cells = cols.map(function (c) {
                    var e = map[c.id];
                    if (!e) return "<td>—</td>";
                    var val;
                    if (e.grade !== null && e.grade !== undefined) {
                        val = '<span class="badge badge-approved">' + e.grade + (e.maxPoints ? "/" + e.maxPoints : "") + "</span>";
                        sum += (e.maxPoints ? (e.grade / e.maxPoints) * 100 : e.grade); cnt++;
                    } else if (e.returned) val = '<span class="badge badge-danger">Доработка</span>';
                    else if (e.submitted) val = '<span class="badge badge-submitted">Сдано</span>';
                    else val = '<span class="muted">—</span>';
                    return "<td>" + val + "</td>";
                }).join("");
                var avg = cnt ? Math.round(sum / cnt) + "%" : "—";
                return "<tr><td><b>" + esc(r.username) + "</b></td>" + cells + "<td>" + avg + "</td></tr>";
            }).join("");

            host.innerHTML = '<div class="card"><div class="card-head"><h2>' + esc(gb.courseTitle || "Журнал") + "</h2></div>" +
                '<div class="table-wrap"><table><thead>' + thead + "</thead><tbody>" + tbody + "</tbody></table></div></div>";
        });
    }

    /* ------------------------------------------------------ Notifications */
    route("/notifications", function (view) {
        setTopbar("Уведомления", "Все события");
        view.innerHTML = pageHead("Аккаунт", "Уведомления", "События по вашим заданиям и работам.",
            '<button class="btn btn-ghost" id="mark-read">Отметить все прочитанными</button>');
        var host = el('<div id="notif-body"></div>');
        view.appendChild(host);
        loading(host);

        function load() {
            api("GET", "/api/v1/notifications").then(function (res) {
                if (!res.ok) { handleError(res, "Недоступно"); host.innerHTML = ""; return; }
                var list = res.data || [];
                state.notifications = list;
                renderShell();
                if (!list.length) { host.innerHTML = '<div class="card">' + emptyState("notifications", "Уведомлений нет", "Вы в курсе всех событий.") + "</div>"; return; }
                host.innerHTML = '<div class="card">' + list.map(function (n) {
                    return '<div class="list-row">' + (n.read ? '<span style="width:9px"></span>' : '<span class="dot-new"></span>') +
                        '<div class="grow"><div style="font-weight:' + (n.read ? "400" : "600") + '">' + esc(n.message) + "</div>" +
                        '<div class="small muted">' + fmtDateTime(n.createdAt) + " · " + relative(n.createdAt) + "</div></div>" +
                        (n.read ? "" : '<span class="badge badge-violet">новое</span>') + "</div>";
                }).join("") + "</div>";
            });
        }
        load();
        $("#mark-read").addEventListener("click", function () {
            api("POST", "/api/v1/notifications/read").then(function (r) {
                if (r.ok) { toastOk("Все прочитаны"); load(); } else handleError(r, "Ошибка");
            });
        });
    });

    /* ------------------------------------------------------------- Profile */
    route("/profile", function (view) {
        setTopbar("Профиль", "Ваш аккаунт");
        var role = roleOf();
        var roleLabel = role === "ADMIN" ? "Администратор" : role === "TEACHER" ? "Преподаватель" : "Студент";
        var display = state.profile.displayName || "";

        view.innerHTML = pageHead("Аккаунт", "Профиль", "Информация о вашем аккаунте.") +
            '<div class="grid cols-2">' +
            '<div class="card"><div class="row" style="gap:16px">' +
            '<div class="avatar lg">' + esc(initials(meName())) + "</div>" +
            '<div><h2>' + esc(meName()) + "</h2>" +
            '<span class="badge badge-violet mt-1">' + esc(roleLabel) + "</span></div></div>" +
            '<hr class="divider">' +
            '<div class="row between"><span class="muted">Имя пользователя</span><b>' + esc(state.me && state.me.username) + "</b></div>" +
            '<div class="row between mt-1"><span class="muted">Роль</span><b>' + esc(role) + "</b></div>" +
            '<div class="row between mt-1"><span class="muted">Отображаемое имя</span><b>' + esc(display || "—") + "</b></div>" +
            "</div>" +
            card("Отображаемое имя (локально)",
                '<div class="field"><label for="disp">Как к вам обращаться</label>' +
                '<input id="disp" value="' + esc(display) + '" placeholder="Например, Анна" maxlength="60"></div>' +
                '<button class="btn btn-primary" id="save-disp">Сохранить</button>' +
                '<p class="small muted mt-2">Хранится локально в браузере и влияет только на подписи в интерфейсе.</p>') +
            "</div>";

        $("#save-disp").addEventListener("click", function () {
            state.profile.displayName = $("#disp").value.trim();
            localStorage.setItem("hc.profile", JSON.stringify(state.profile));
            toastOk("Сохранено"); renderShell(); render();
        });
    });

    /* ------------------------------------------------------------ Settings */
    route("/settings", function (view) {
        setTopbar("Настройки", "Параметры приложения");
        view.innerHTML = pageHead("Аккаунт", "Настройки", "Управление сессией и параметрами интерфейса.") +
            '<div class="grid cols-2">' +
            card("Сессия",
                '<div class="field"><label>Текущий пользователь</label>' +
                '<input value="' + esc(meName()) + '" disabled></div>' +
                '<div class="row gap-sm">' +
                '<button class="btn btn-danger" id="logout-btn">Выйти из аккаунта</button>' +
                '<button class="btn btn-ghost" id="refresh-btn">Обновить данные</button>' +
                "</div>" +
                '<p class="small muted mt-2">Токен хранится в рамках вкладки (sessionStorage). После закрытия вкладки потребуется повторный вход.</p>') +
            card("Внешний вид",
                '<div class="field"><label>Тема</label>' +
                '<select disabled><option>Тёмно-фиолетовая (фиксирована)</option></select></div>' +
                '<p class="small muted">Сайт использует тёмно-фиолетовую палитру с полупрозрачными кнопками.</p>' +
                '<div class="row gap-sm mt-2">' +
                '<span class="chip" style="background:rgba(139,61,255,.3)">violet</span>' +
                '<span class="chip" style="background:rgba(226,86,224,.3)">magenta</span>' +
                '<span class="chip" style="background:rgba(93,227,255,.25)">cyan</span>' +
                "</div>") +
            card("Язык интерфейса",
                '<div class="field"><label>Язык интерфейса</label>' +
                '<select id="locale-select">' +
                '<option value="ru"' + (state.locale === "ru" ? " selected" : "") + '>Русский</option>' +
                '<option value="en"' + (state.locale === "en" ? " selected" : "") + '>Английский</option>' +
                "</select></div>" +
                '<p class="small muted">Выбор языка сохраняется в этом браузере.</p>' +
                '<button class="btn btn-primary mt-2" id="save-locale">Сохранить</button>') +
            "</div>";

        $("#logout-btn").addEventListener("click", function () {
            confirmDialog({ title: "Выйти?", message: "Вы завершите текущую сессию.", ok: "Выйти", danger: true }).then(function (ok) { if (ok) logout(); });
        });
        $("#refresh-btn").addEventListener("click", function () {
            api("GET", "/api/me").then(function (r) {
                if (r.ok) { state.me = r.data; sessionStorage.setItem(ME_KEY, JSON.stringify(r.data)); loadNotifications().then(function () { toastOk("Обновлено"); renderShell(); render(); }); }
                else handleError(r, "Не удалось");
            });
        });
        $("#save-locale").addEventListener("click", function () {
            state.locale = $("#locale-select").value === "en" ? "en" : "ru";
            localStorage.setItem("hc.locale", state.locale);
            renderShell();
            render();
            toastOk(state.locale === "en" ? "Saved" : "Сохранено", state.locale === "en" ? "The interface language has been changed." : "Язык интерфейса изменён.");
        });
    });

    /* --------------------------------------------------------------- Admin */
    route("/admin", function (view, params, query) {
        if (!isAdmin()) { renderNotFound("Доступ запрещён", "Этот раздел доступен только администраторам."); return; }
        setTopbar("Панель администратора", "Управление платформой");
        var tab = query.tab || "users";
        view.innerHTML = pageHead("Администрирование", "Панель управления", "Пользователи, курсы, статистика и логи.") +
            '<div class="row wrap gap-sm mb-2">' +
            tabBtn("users", "Пользователи", tab) +
            tabBtn("courses", "Курсы", tab) +
            tabBtn("stats", "Статистика", tab) +
            tabBtn("logs", "Логи", tab) +
            "</div>" +
            '<div id="admin-body"></div>';

        $$("[data-tab]").forEach(function (b) {
            b.addEventListener("click", function () { navigate("/admin?tab=" + b.dataset.tab); });
        });

        var body = $("#admin-body");
        if (tab === "users") renderAdminUsers(body);
        else if (tab === "courses") renderAdminCourses(body);
        else if (tab === "stats") renderAdminStats(body);
        else renderAdminLogs(body);
    });

    function tabBtn(id, label, active) {
        return '<button class="btn btn-sm ' + (active === id ? "btn-primary" : "btn-ghost") + '" data-tab="' + id + '">' + label + "</button>";
    }

    function renderAdminUsers(host) {
        loading(host);
        api("GET", "/api/v1/admin/users").then(function (res) {
            if (!res.ok) { handleError(res, "Недоступно"); host.innerHTML = ""; return; }
            var users = res.data || [];
            var table = '<div class="table-wrap"><table><thead><tr><th>Пользователь</th><th>Роль</th><th>Статус</th><th>Создан</th><th>Действия</th></tr></thead><tbody>' +
                users.map(function (u) {
                    return "<tr><td><div class=\"row gap-sm\"><div class=\"avatar sm\">" + esc(initials(u.username)) + "</div><b>" + esc(u.username) + "</b></div></td>" +
                        "<td>" + roleBadge(u.role) + "</td>" +
                        "<td>" + (u.blocked ? '<span class="badge badge-danger">Заблокирован</span>' : '<span class="badge badge-approved">Активен</span>') + "</td>" +
                        "<td class=\"small muted\">" + fmtDate(u.createdAt) + "</td>" +
                        '<td><div class="td-actions">' +
                        '<button class="btn btn-sm btn-ghost" data-role="' + u.id + '">Роль</button>' +
                        (u.blocked
                            ? '<button class="btn btn-sm btn-ok" data-unblock="' + u.id + '">Разблокировать</button>'
                            : '<button class="btn btn-sm btn-danger" data-block="' + u.id + '">Блокировать</button>') +
                        "</div></td></tr>";
                }).join("") + "</tbody></table></div>";
            host.innerHTML = '<div class="card"><div class="card-head"><h2>Пользователи (' + users.length + ")</h2>" +
                '<div class="spacer"></div><button class="btn btn-sm btn-primary" id="admin-add-user">Добавить пользователя</button></div>' +
                table + "</div>";
            applyLocale(host);

            $("#admin-add-user", host).addEventListener("click", function () {
                formDialog({
                    title: "Создать пользователя", ok: "Создать",
                    fields: [
                        { name: "username", label: "Имя пользователя", required: true, placeholder: "например, teacher" },
                        { name: "password", label: "Пароль", type: "password", required: true },
                        { name: "role", label: "Роль", type: "select", options: ["STUDENT", "TEACHER", "ADMIN"] }
                    ]
                }).then(function (data) {
                    if (!data) return;
                    api("POST", "/api/v1/admin/users", data).then(function (r) {
                        if (r.ok) {
                            toastOk("Пользователь создан", data.username);
                            renderAdminUsers(host);
                        } else handleError(r, "Ошибка");
                    });
                });
            });

            $$("[data-block]", host).forEach(function (b) {
                b.addEventListener("click", function () {
                    api("POST", "/api/v1/admin/users/" + b.dataset.block + "/block").then(function (r) {
                        if (r.ok) { toastOk("Пользователь заблокирован"); render(); } else handleError(r, "Ошибка");
                    });
                });
            });
            $$("[data-unblock]", host).forEach(function (b) {
                b.addEventListener("click", function () {
                    api("POST", "/api/v1/admin/users/" + b.dataset.unblock + "/unblock").then(function (r) {
                        if (r.ok) { toastOk("Пользователь разблокирован"); render(); } else handleError(r, "Ошибка");
                    });
                });
            });
            $$("[data-role]", host).forEach(function (b) {
                b.addEventListener("click", function () {
                    formDialog({
                        title: "Назначить роль", ok: "Применить",
                        fields: [{ name: "role", label: "Роль", type: "select", options: ["STUDENT", "TEACHER", "ADMIN"] }]
                    }).then(function (d) {
                        if (!d) return;
                        api("POST", "/api/v1/admin/users/" + b.dataset.role + "/role", { role: d.role }).then(function (r) {
                            if (r.ok) { toastOk("Роль назначена"); render(); } else handleError(r, "Ошибка");
                        });
                    });
                });
            });
        });
    }

    function roleBadge(role) {
        var map = { ADMIN: "badge-violet", TEACHER: "badge-submitted", STUDENT: "badge-muted" };
        return '<span class="badge ' + (map[role] || "badge-muted") + '">' + esc(role) + "</span>";
    }

    function renderAdminCourses(host) {
        loading(host);
        Promise.all([
            api("GET", "/api/v1/admin/courses"),
            api("GET", "/api/v1/admin/users")
        ]).then(function (results) {
            var res = results[0];
            var usersRes = results[1];
            if (!res.ok) { handleError(res, "Недоступно"); host.innerHTML = ""; return; }
            if (!usersRes.ok) { handleError(usersRes, "Недоступно"); host.innerHTML = ""; return; }
            var courses = res.data || [];
            var teachers = (usersRes.data || []).filter(function (u) { return u.role === "TEACHER"; });
            var teacherNames = {};
            teachers.forEach(function (teacher) { teacherNames[teacher.id] = teacher.username; });
            var table = courses.length
                ? '<div class="table-wrap"><table><thead><tr><th>Курс</th><th>Описание</th><th>Преподаватель</th><th>Код</th><th>Создан</th><th></th></tr></thead><tbody>' +
                    courses.map(function (c) {
                        var teacher = c.teacherId ? teacherNames[c.teacherId] : null;
                        return "<tr><td><b>" + esc(c.title) + "</b></td><td class=\"small muted\">" + esc((c.description || "").slice(0, 60)) + "</td>" +
                            "<td>" + esc(teacher || "Не назначен") + "</td>" +
                            "<td><span class=\"chip mono\">" + esc(c.inviteCode) + "</span></td><td class=\"small muted\">" + fmtDate(c.createdAt) + "</td>" +
                            '<td><div class="td-actions"><button class="btn btn-sm btn-ghost" data-teacher="' + c.id + '">' +
                            (teacher ? "Сменить преподавателя" : "Назначить преподавателя") + '</button>' +
                            '<button class="btn btn-sm btn-danger" data-del="' + c.id + '">Удалить</button></div></td></tr>';
                    }).join("") + "</tbody></table></div>"
                : emptyState("courses", "Курсов нет", "На платформе ещё нет курсов.");
            host.innerHTML = '<div class="card"><div class="card-head"><h2>Все курсы (' + courses.length + ")</h2>" +
                '<div class="spacer"></div><button class="btn btn-sm btn-primary" id="admin-add-course">Добавить курс</button></div>' +
                table + "</div>";
            applyLocale(host);
            $$("[data-teacher]", host).forEach(function (b) {
                var course = courses.find(function (item) { return item.id === b.dataset.teacher; });
                b.addEventListener("click", function () {
                    if (!teachers.length) {
                        toastErr("Нет преподавателей", "Сначала создайте пользователя с ролью TEACHER.");
                        return;
                    }
                    formDialog({
                        title: course.teacherId ? "Сменить преподавателя" : "Назначить преподавателя",
                        ok: "Сохранить",
                        fields: [{
                            name: "teacherId",
                            label: "Преподаватель",
                            type: "select",
                            value: course.teacherId || "",
                            options: [{ value: "", label: "Не назначен" }].concat(teachers.map(function (teacher) {
                                return { value: teacher.id, label: teacher.username };
                            }))
                        }]
                    }).then(function (data) {
                        if (!data) return;
                        api("PUT", "/api/v1/admin/courses/" + course.id + "/teacher", {
                            teacherId: data.teacherId || null
                        }).then(function (r) {
                            if (r.ok) {
                                if (data.teacherId) {
                                    toastOk("Преподаватель назначен", teacherNames[data.teacherId] || "");
                                } else {
                                    toastOk("Преподаватель снят");
                                }
                                renderAdminCourses(host);
                            } else handleError(r, "Ошибка");
                        });
                    });
                });
            });
            $("#admin-add-course", host).addEventListener("click", function () {
                formDialog({
                    title: "Создать курс", ok: "Создать",
                    fields: [
                        { name: "title", label: "Название", required: true, placeholder: "Algebra 101" },
                        { name: "description", label: "Описание", type: "textarea", placeholder: "Кратко о курсе" }
                    ]
                }).then(function (data) {
                    if (!data) return;
                    api("POST", "/api/v1/courses", {
                        title: data.title,
                        description: data.description || null
                    }).then(function (r) {
                        if (r.ok) {
                            toastOk("Курс создан", data.title);
                            renderAdminCourses(host);
                        } else handleError(r, "Ошибка");
                    });
                });
            });
            $$("[data-del]", host).forEach(function (b) {
                b.addEventListener("click", function () {
                    confirmDialog({ title: "Удалить курс?", message: "Действие необратимо.", ok: "Удалить", danger: true }).then(function (ok) {
                        if (!ok) return;
                        api("DELETE", "/api/v1/admin/courses/" + b.dataset.del).then(function (r) {
                            if (r.ok) { toastOk("Курс удалён"); render(); } else handleError(r, "Ошибка");
                        });
                    });
                });
            });
        });
    }

    function renderAdminStats(host) {
        loading(host);
        api("GET", "/api/v1/admin/stats").then(function (res) {
            if (!res.ok) { handleError(res, "Недоступно"); host.innerHTML = ""; return; }
            var s = res.data || {};
            var items = [
                ["Всего пользователей", s.totalUsers, "profile"], ["Студенты", s.students, "profile"],
                ["Преподаватели", s.teachers, "teacher"], ["Администраторы", s.admins, "admin"],
                ["Заблокированы", s.blockedUsers, "blocked"], ["Курсы", s.totalCourses, "courses"],
                ["Задания", s.totalAssignments, "assignments"], ["Записи на курсы", s.totalEnrollments, "courses"],
                ["Сдачи", s.totalSubmissions, "submissions"], ["Уведомления", s.totalNotifications, "notifications"]
            ];
            host.innerHTML = '<div class="grid cols-4">' + items.map(function (i) { return statCard(i[0], i[1] || 0, i[2]); }).join("") + "</div>";
            applyLocale(host);
        });
    }

    function renderAdminLogs(host) {
        loading(host);
        api("GET", "/api/v1/admin/logs?limit=100").then(function (res) {
            if (!res.ok) { handleError(res, "Недоступно"); host.innerHTML = ""; return; }
            var logs = res.data || [];
            var body = logs.length
                ? logs.map(function (e) {
                    var lvl = (e.level || "").toUpperCase();
                    var cls = lvl === "ERROR" ? "badge-danger" : lvl === "WARN" ? "badge-checked" : "badge-muted";
                    return '<div class="list-row"><span class="badge ' + cls + '">' + esc(lvl) + "</span>" +
                        '<div class="grow"><div style="font-size:13px">' + esc(e.message) + "</div>" +
                        '<div class="small muted">' + fmtDateTime(e.timestamp) + " · " + esc(e.logger) + "</div></div></div>";
                }).join("")
                : emptyState("logs", "Логов нет", "Нет записей.");
            host.innerHTML = '<div class="card"><div class="card-head"><h2>Системные логи</h2>' +
                '<div class="spacer"></div><button class="btn btn-sm btn-ghost" id="reload-logs">Обновить</button></div>' + body + "</div>";
            applyLocale(host);
            $("#reload-logs").addEventListener("click", function () { renderAdminLogs(host); });
        });
    }

    /* ---------------------------------------------------------------- 404 */
    route("/404", function () { renderNotFound(); });


        /* --------------------------------------------------------------- BOOT */
    function boot() {
        initHoverNav();
        if (state.token && !state.me) {
            // have token but no cached me — validate
            api("GET", "/api/me").then(function (r) {
                if (r.ok) { state.me = r.data; sessionStorage.setItem(ME_KEY, JSON.stringify(r.data)); }
                else { state.token = null; sessionStorage.removeItem(TOKEN_KEY); }
                start();
            }).catch(function () { start(); });
        } else {
            start();
        }
    }

    function start() {
        // Render the current route exactly once. Notifications are loaded in the
        // background afterwards and only the shell (badge counts) is refreshed,
        // so we don't re-run the route handler and duplicate network calls/bindings.
        render();
        if (state.token) {
            loadNotifications().then(function () {
                if (!state.token) return;
                // Re-render the shell (nav unread badges) only if we're on an authed page.
                if (!isPublic(parseLocation().path)) renderShell();
            });
        }
    }

    document.addEventListener("click", function (event) {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
                event.ctrlKey || event.shiftKey || event.altKey) return;
        var link = event.target.closest("a[href]");
        if (!link || link.target || link.hasAttribute("download")) return;
        var target = new URL(link.href, location.href);
        if (target.origin !== location.origin || !matchRoute(target.pathname)) return;
        event.preventDefault();
        navigate(target.pathname + target.search);
    });

    window.addEventListener("popstate", render);
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();
