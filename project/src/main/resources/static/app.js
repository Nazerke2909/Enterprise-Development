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
        "Закрыть": "Close",
        "Поиск": "Search",
        "Фильтр": "Filter",
        "Все": "All",
        "Статус": "Status",
        "Название": "Title",
        "Описание": "Description",
        "Срок сдачи": "Deadline",
        "Действия": "Actions",
        "Нет данных": "No data",
        "Загрузить": "Upload",
        "Загрузка": "Loading",
        "Обновлено": "Refreshed",
        "Не удалось": "Failed",
        "гость": "guest",
        "да": "yes",
        "нет": "no"
    };

    function translatedText(text) {
        if (state.locale === "ru") {
            var ru = {};
            for (var key in translations) ru[translations[key]] = key;
            return ru[text] || text;
        }
        return translations[text] || text;
    }

    function applyLocale(root) {
        root = root || document.body;
        document.documentElement.lang = state.locale;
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
    function meName() { return (state.me && state.me.username) || state.profile.displayName || (state.locale === "en" ? "guest" : "гость"); }

    /* ------------------------------------------------------------- toasts */
    function toast(title, msg, kind) {
        var stack = $("#toast-stack");
        if (!stack) return;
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
        if (redirect !== false) navigate("/login");
        else location.hash = "#/login";
        render();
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

    function parseHash() {
        var h = location.hash.replace(/^#/, "");
        if (!h || h === "/") return { path: "/", query: {} };
        var qIndex = h.indexOf("?");
        var path = qIndex === -1 ? h : h.slice(0, qIndex);
        var query = {};
        if (qIndex !== -1) {
            h.slice(qIndex + 1).split("&").forEach(function (kv) {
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

    function navigate(path) {
        var target = "#" + path;
        if ((location.hash || "") === target) { render(); return; }
        location.hash = path;
    }

    function isPublic(path) { return path === "/login" || path === "/register"; }

    function render() {
        closeMobileNav();
        var parsed = parseHash();
        var path = parsed.path;
        if (path === "/" && state.token) { location.hash = "#/dashboard"; return; }
        if (path === "/" && !state.token) { location.hash = "#/login"; return; }
        var match = matchRoute(path);

        if (!isPublic(path) && !state.token) { location.hash = "#/login"; return; }
        if (isPublic(path) && state.token) { location.hash = "#/dashboard"; return; }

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
            '<a class="btn btn-primary" href="#/' + (state.token ? "dashboard" : "login") + '">' +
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
        var unread = state.notifications.filter(function (n) { return !n.read; }).length;
        var active = parseHash().path;

        var links = [
            { section: "Основное" },
            { href: "/dashboard", label: "Дашборд", ico: "◈" },
            { href: "/courses", label: "Курсы", ico: "❐" },
            { href: "/assignments", label: "Задания", ico: "✎" }
        ];
        if (isTeacher()) {
            links.push({ section: "Преподавание" });
            links.push({ href: "/grading", label: "Проверка работ", ico: "✓" });
            links.push({ href: "/gradebook", label: "Журнал оценок", ico: "▦" });
        }
        links.push({ section: "Аккаунт" });
        links.push({ href: "/notifications", label: "Уведомления", ico: "◔", badge: unread });
        links.push({ href: "/profile", label: "Профиль", ico: "◎" });
        links.push({ href: "/settings", label: "Настройки", ico: "⚙" });
        if (isAdmin()) {
            links.push({ section: "Администрирование" });
            links.push({ href: "/admin", label: "Панель админа", ico: "★" });
        }

        var navHtml = links.map(function (l) {
            if (l.section) return '<div class="nav-section">' + esc(l.section) + "</div>";
            var isActive = l.href === "/dashboard"
                ? active === l.href
                : active === l.href || active.indexOf(l.href + "/") === 0 || (l.href === "/assignments" && active.indexOf("/submissions") === 0);
            return '<a class="nav-link' + (isActive ? " active" : "") + '" href="#' + l.href + '">' +
                '<span class="ico">' + l.ico + '</span>' + esc(l.label) +
                (l.badge ? '<span class="badge badge-violet">' + l.badge + '</span>' : "") +
                "</a>";
        }).join("");

        $("#sidebar").innerHTML =
            '<div class="brand">' +
            '<div class="brand-logo">✦</div>' +
            '<div class="brand-text"><b>Quanta</b><span>кабинет</span></div>' +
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

        $("#sb-logout").addEventListener("click", function () { logout(); });

        $("#topbar").innerHTML =
            '<button class="btn btn-ghost btn-icon mobile-toggle" id="mobile-toggle" aria-label="Меню">☰</button>' +
            '<div><div class="topbar-title" id="tb-title">Дашборд</div>' +
            '<div class="topbar-sub" id="tb-sub"></div></div>' +
            '<div class="topbar-actions">' +
            '<a class="btn btn-ghost btn-icon" href="#/notifications" aria-label="Уведомления" style="position:relative">◔' +
            (unread ? '<span class="badge badge-violet" style="position:absolute;top:-6px;right:-6px;padding:0 5px;font-size:10px">' + unread + "</span>" : "") +
            "</a>" +
            '<div class="avatar sm" title="' + esc(meName()) + '">' + esc(initials(meName())) + "</div>" +
            "</div>";

        $("#mobile-toggle").addEventListener("click", openMobileNav);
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
        var backdrop = el('<div class="sidebar-backdrop"></div>');
        backdrop.addEventListener("click", closeMobileNav);
        document.body.appendChild(backdrop);
    }
    function closeMobileNav() {
        var sb = $("#sidebar");
        if (sb) sb.classList.remove("open");
        var b = $(".sidebar-backdrop");
        if (b) b.remove();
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

    function statCard(label, value, icon) {
        return '<div class="stat"><span class="icon">' + icon + "</span>" +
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

    function emptyState(icon, title, sub, actionHtml) {
        return '<div class="empty"><div class="big">' + icon + "</div>" +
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
        });
    }

    function formDialog(opts) {
        return new Promise(function (resolve) {
            var root = $("#modal-root");
            var fieldsHtml = (opts.fields || []).map(function (f) {
                var id = "f_" + f.name;
                var control;
                if (f.type === "select") {
                    control = '<select id="' + id + '" name="' + f.name + '">' +
                        (f.options || []).map(function (o) {
                            var ov = o.value !== undefined ? o.value : o;
                            var ol = o.label !== undefined ? o.label : o;
                            return '<option value="' + esc(ov) + '"' + (String(f.value) === String(ov) ? " selected" : "") + ">" + esc(ol) + "</option>";
                        }).join("") + "</select>";
                } else if (f.type === "textarea") {
                    control = '<textarea id="' + id + '" name="' + f.name + '" placeholder="' + esc(f.placeholder || "") + '">' + esc(f.value || "") + "</textarea>";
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
            '<div class="auth-brand"><div class="brand-logo">✦</div>' +
            "<h1>С возвращением</h1><p>Войдите, чтобы продолжить работу</p></div>" +
            '<form id="login-form">' +
            '<div class="field"><label for="l-user">Имя пользователя</label>' +
            '<input id="l-user" type="text" autocomplete="username" placeholder="например, student" required></div>' +
            '<div class="field"><label for="l-pass">Пароль</label>' +
            '<input id="l-pass" type="password" autocomplete="current-password" placeholder="••••••••" required></div>' +
            '<button class="btn btn-primary btn-block" type="submit" id="l-btn">Войти</button>' +
            "</form>" +
            '<div class="auth-alt">Нет аккаунта? <a href="#/register">Зарегистрироваться</a></div>' +
            '<div class="dev-accounts"><b>Демо-аккаунты</b>' +
            '<div class="acc"><span>admin / admin123</span><button type="button" data-u="admin" data-p="admin123">заполнить</button></div>' +
            '<div class="acc"><span>teacher / teacher123</span><button type="button" data-u="teacher" data-p="teacher123">заполнить</button></div>' +
            '<div class="acc"><span>student / student123</span><button type="button" data-u="student" data-p="student123">заполнить</button></div>' +
            "</div></div></div>";

        $$(".dev-accounts button", view).forEach(function (b) {
            b.addEventListener("click", function () {
                $("#l-user").value = b.dataset.u;
                $("#l-pass").value = b.dataset.p;
            });
        });

        $("#login-form", view).addEventListener("submit", function (e) {
            e.preventDefault();
            var btn = $("#l-btn");
            btn.disabled = true; btn.textContent = "Вход…";
            var username = $("#l-user").value.trim();
            api("POST", "/api/v1/auth/login", { username: username, password: $("#l-pass").value })
                .then(function (res) {
                    btn.disabled = false; btn.textContent = "Войти";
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
                .catch(function () { btn.disabled = false; btn.textContent = "Войти"; toastErr("Сетевая ошибка"); });
        });
    });

    route("/register", function (view) {
        document.title = (state.locale === "en" ? "Sign up" : "Регистрация") + " — Quanta";
        view.innerHTML =
            '<div class="auth-wrap"><div class="auth-card">' +
            '<div class="auth-brand"><div class="brand-logo">✦</div>' +
            "<h1>Создать аккаунт</h1><p>Регистрация студента</p></div>" +
            '<form id="reg-form">' +
            '<div class="field"><label for="r-user">Имя пользователя *</label>' +
            '<input id="r-user" type="text" autocomplete="username" minlength="3" maxlength="60" placeholder="от 3 до 60 символов" required></div>' +
            '<div class="field"><label for="r-pass">Пароль *</label>' +
            '<input id="r-pass" type="password" autocomplete="new-password" minlength="6" maxlength="100" placeholder="минимум 6 символов" required></div>' +
            '<div class="field"><label for="r-pass2">Повторите пароль *</label>' +
            '<input id="r-pass2" type="password" autocomplete="new-password" minlength="6" required></div>' +
            '<button class="btn btn-primary btn-block" type="submit" id="r-btn">Создать аккаунт</button>' +
            "</form>" +
            '<div class="auth-alt">Уже есть аккаунт? <a href="#/login">Войти</a></div>' +
            "</div></div>";

        $("#reg-form", view).addEventListener("submit", function (e) {
            e.preventDefault();
            var u = $("#r-user").value.trim(), p = $("#r-pass").value, p2 = $("#r-pass2").value;
            if (p !== p2) { toastErr("Пароли не совпадают"); return; }
            var btn = $("#r-btn");
            btn.disabled = true; btn.textContent = "Создание…";
            api("POST", "/api/v1/auth/register", { username: u, password: p }).then(function (res) {
                btn.disabled = false; btn.textContent = "Создать аккаунт";
                if (res.ok) { toastOk("Аккаунт создан", "Теперь можно войти"); navigate("/login"); }
                else { handleError(res, "Регистрация не удалась"); }
            }).catch(function () { btn.disabled = false; btn.textContent = "Создать аккаунт"; toastErr("Сетевая ошибка"); });
        });
    });

    /* --------------------------------------------------------- Dashboard */
    route("/dashboard", function (view) {
        setTopbar("Дашборд", "Обзор вашей активности");
        view.innerHTML = pageHead("Обзор", "Привет, " + meName() + " 👋",
            roleOf() === "STUDENT" ? "Здесь ваши курсы, задания и последние уведомления."
                : roleOf() === "TEACHER" ? "Управляйте курсами, заданиями и проверкой работ."
                : "Полный контроль над платформой Quanta.");
        var body = el('<div id="dash-body"></div>');
        view.appendChild(body);
        loading(body);
        if (isAdmin()) return renderAdminDashboard(body);
        return renderUserDashboard(body);
    });

    function renderUserDashboard(host) {
        Promise.all([
            api("GET", "/api/v1/courses/mine"),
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
            var byStatus = { ASSIGNED: 0, SUBMITTED: 0, CHECKED: 0, APPROVED: 0 };
            relevant.forEach(function (a) { byStatus[a.status] = (byStatus[a.status] || 0) + 1; });
            var unread = notifs.filter(function (n) { return !n.read; }).length;
            var upcoming = relevant.filter(function (a) { return a.deadline; })
                .sort(function (a, b) { return new Date(a.deadline) - new Date(b.deadline); }).slice(0, 4);

            var cards =
                '<div class="grid cols-4 mt-2">' +
                statCard("Курсы", courses.length, "❐") +
                statCard("Задания", relevant.length, "✎") +
                statCard("В работе", byStatus.SUBMITTED + byStatus.CHECKED, "✓") +
                statCard("Уведомления", unread, "◔") +
                "</div>";

            var deadlines = card("Ближайшие дедлайны", upcoming.length
                ? upcoming.map(function (a) {
                    return '<a class="list-row" href="#/assignments/' + a.id + '">' +
                        '<div class="grow"><div style="font-weight:600">' + esc(a.title) + "</div>" +
                        '<div class="small muted">' + esc(a.businessKey) + " · " + fmtDate(a.deadline) + " (" + relative(a.deadline) + ")</div></div>" +
                        statusBadge(a.status) + "</a>";
                }).join("")
                : emptyState("🗓", "Нет дедлайнов", "Задания с ограничением по времени появятся здесь.", '<a class="btn btn-sm btn-ghost" href="#/assignments">Все задания</a>'),
                '<a class="btn btn-sm btn-ghost" href="#/assignments">Все</a>');

            var myCourses = card("Мои курсы", courses.length
                ? courses.slice(0, 4).map(function (c) {
                    return '<a class="list-row" href="#/courses/' + c.id + '">' +
                        '<div class="avatar sm">' + esc(initials(c.title)) + "</div>" +
                        '<div class="grow"><div style="font-weight:600">' + esc(c.title) + "</div>" +
                        '<div class="small muted">' + esc((c.description || "Без описания").slice(0, 60)) + "</div></div></a>";
                }).join("")
                : emptyState("📚", "Пока нет курсов", "Присоединяйтесь по коду приглашения.", '<a class="btn btn-sm btn-primary" href="#/courses">Перейти к курсам</a>'),
                '<a class="btn btn-sm btn-ghost" href="#/courses">Все</a>');

            var recent = notifs.length
                ? notifs.slice(0, 5).map(function (n) {
                    return '<div class="list-row">' + (n.read ? "" : '<span class="dot-new"></span>') +
                        '<div class="grow"><div class="small">' + esc(n.message) + "</div>" +
                        '<div class="small muted">' + fmtDateTime(n.createdAt) + "</div></div></div>";
                }).join("")
                : emptyState("🔔", "Тишина", "Новых уведомлений нет.");

            host.innerHTML = cards +
                '<div class="grid cols-2 mt-3">' + deadlines + myCourses + "</div>" +
                '<div class="mt-3">' + card("Последние уведомления", recent,
                    '<a class="btn btn-sm btn-ghost" href="#/notifications">Все</a>') + "</div>";
        });
    }

    function renderAdminDashboard(host) {
        api("GET", "/api/v1/admin/stats").then(function (res) {
            if (!res.ok) { handleError(res, "Статистика недоступна"); return; }
            var s = res.data || {};
            var unread = state.notifications.filter(function (n) { return !n.read; }).length;
            host.innerHTML =
                '<div class="grid cols-4 mt-2">' +
                statCard("Пользователи", s.totalUsers || 0, "👥") +
                statCard("Курсы", s.totalCourses || 0, "❐") +
                statCard("Задания", s.totalAssignments || 0, "✎") +
                statCard("Сдано работ", s.totalSubmissions || 0, "☑") +
                "</div>" +
                '<div class="grid cols-4 mt-3">' +
                statCard("Студенты", s.students || 0, "🎓") +
                statCard("Преподаватели", s.teachers || 0, "👨‍🏫") +
                statCard("Админы", s.admins || 0, "★") +
                statCard("Заблокированы", s.blockedUsers || 0, "⛔") +
                "</div>" +
                '<div class="mt-3">' + card("Быстрые действия",
                    '<div class="row wrap gap-sm">' +
                    '<a class="btn btn-primary" href="#/admin">Управление пользователями</a>' +
                    '<a class="btn btn-ghost" href="#/admin?tab=courses">Курсы платформы</a>' +
                    '<a class="btn btn-ghost" href="#/admin?tab=logs">Системные логи</a>' +
                    '<a class="btn btn-ghost" href="#/notifications">Уведомления (' + unread + ")</a>" +
                    "</div>") + "</div>";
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
                        '<a class="btn btn-sm btn-ghost" href="#/courses/' + c.id + '">Открыть →</a>' +
                        "</div></div>";
                }).join("") + "</div>"
                : '<div class="card">' + emptyState("❐", "Курсов пока нет",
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
    route("/courses/:id", function (view, params) {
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

            var header =
                '<div class="breadcrumbs crumbs"><a href="#/courses">Курсы</a><span class="sep">/</span><span>' + esc(course.title) + "</span></div>" +
                '<div class="hero mb-2">' +
                '<div class="row wrap between">' +
                "<div><h1>" + esc(course.title) + "</h1>" +
                '<p>' + esc(course.description || "Без описания") + "</p></div>" +
                '<div class="row gap-sm">' +
                '<span class="chip mono">Код: ' + esc(course.inviteCode) + "</span>" +
                (course.enrolled ? '<span class="badge badge-approved"><span class="dot"></span>Записаны</span>' : "") +
                "</div></div>" +
                '<div class="row wrap gap-sm mt-2">' +
                '<a class="btn btn-sm btn-ghost" href="#/assignments">Все задания</a>' +
                (isTeacher() ? '<button class="btn btn-sm btn-accent" id="manage-course">Редактировать</button>' +
                    '<button class="btn btn-sm btn-ghost" id="upload-material">Загрузить материал</button>' +
                    '<a class="btn btn-sm btn-ghost" href="#/gradebook?course=' + params.id + '">Журнал</a>' : "") +
                "</div></div>";

            var assignBlock = card("Задания курса", courseAssignments.length
                ? '<div class="table-wrap"><table><thead><tr><th>Задание</th><th>Статус</th><th>Дедлайн</th><th>Баллы</th></tr></thead><tbody>' +
                  courseAssignments.map(function (a) {
                      return "<tr><td><a href=\"#/assignments/" + a.id + '"><b>' + esc(a.title) + "</b></a>" +
                          '<div class="small muted mono">' + esc(a.businessKey) + "</div></td>" +
                          "<td>" + statusBadge(a.status) + "</td><td>" + fmtDate(a.deadline) + "</td><td>" + (a.maxPoints || "—") + "</td></tr>";
                  }).join("") + "</tbody></table></div>"
                : emptyState("✎", "Нет заданий", "В этом курсе пока нет заданий."), null);

            var matBlock = card("Материалы", materials.length
                ? materials.map(function (m) {
                    return '<div class="list-row"><span class="ico" style="font-size:18px">📄</span>' +
                        '<div class="grow"><div style="font-weight:600">' + esc(m.fileName) + "</div>" +
                        '<div class="small muted">' + (m.sizeBytes ? Math.round(m.sizeBytes / 1024) + " КБ · " : "") + fmtDateTime(m.uploadedAt) + "</div></div></div>";
                }).join("")
                : emptyState("📁", "Материалов нет", "Преподаватель может загрузить файлы курса."), null);

            host.innerHTML = header + '<div class="grid cols-2">' + assignBlock + matBlock + "</div>";

            if (isTeacher()) {
                $("#manage-course").addEventListener("click", function () {
                    formDialog({
                        title: "Редактировать курс", ok: "Сохранить",
                        fields: [
                            { name: "title", label: "Название", value: course.title },
                            { name: "description", label: "Описание", type: "textarea", value: course.description || "" }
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
        });
    });

    function renderNotFoundInline(host, msg) {
        host.innerHTML = '<div class="card">' + emptyState("🔍", msg || "Не найдено", "",
            '<a class="btn btn-primary" href="#/dashboard">На главную</a>') + "</div>";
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

    function bindNewAssignment(host) {
        $("#new-assignment").addEventListener("click", function () {
            api("GET", "/api/v1/courses").then(function (cr) {
                var courses = (cr.ok && cr.data) || [];
                formDialog({
                    title: "Новое задание", ok: "Создать",
                    fields: [
                        { name: "businessKey", label: "Бизнес-ключ", required: true, placeholder: "HW-1001" },
                        { name: "title", label: "Название", required: true, placeholder: "Эссе по теме…" },
                        { name: "courseId", label: "Курс", type: "select", options: [{ value: "", label: "— без курса —" }].concat(courses.map(function (c) { return { value: c.id, label: c.title }; })) },
                        { name: "deadline", label: "Дедлайн", type: "datetime-local", hint: "Необязательно" },
                        { name: "maxPoints", label: "Максимум баллов", type: "number", min: 1, max: 10000, hint: "Необязательно" }
                    ]
                }).then(function (d) {
                    if (!d) return;
                    var body = { businessKey: d.businessKey, title: d.title };
                    if (d.courseId) body.courseId = d.courseId;
                    if (d.deadline) body.deadline = new Date(d.deadline).toISOString();
                    if (d.maxPoints) body.maxPoints = d.maxPoints;
                    api("POST", "/api/v1/assignments", body).then(function (r) {
                        if (r.ok) { toastOk("Задание создано", d.title); loadAssignments(host); }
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
                host.innerHTML = '<div class="card">' + emptyState("✎", "Заданий нет",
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
                    return "<tr><td><a href=\"#/assignments/" + a.id + '"><b>' + esc(a.title) + "</b></a>" +
                        '<div class="small muted mono">' + esc(a.businessKey) + "</div></td>" +
                        "<td>" + esc(cMap[a.courseId] || "—") + "</td>" +
                        "<td>" + statusBadge(a.status) + "</td>" +
                        "<td>" + fmtDate(a.deadline) + (a.deadline ? '<div class="small muted">' + relative(a.deadline) + "</div>" : "") + "</td>" +
                        "<td>" + (a.maxPoints || "—") + "</td>" +
                        '<td><div class="td-actions">' +
                        '<a class="btn btn-sm btn-ghost" href="#/assignments/' + a.id + '">Открыть</a>' +
                        (isStudent() ? '<a class="btn btn-sm btn-accent" href="#/assignments/' + a.id + '/submit">Сдать</a>' : "") +
                        (isTeacher() ? '<a class="btn btn-sm btn-ghost" href="#/grading?assignment=' + a.id + '">Проверить</a>' : "") +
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
                '<div class="crumbs"><a href="#/assignments">Задания</a><span class="sep">/</span><span>' + esc(a.businessKey) + "</span></div>" +
                '<div class="hero mb-2"><div class="row wrap between">' +
                "<div><div class=\"small muted mono\">" + esc(a.businessKey) + "</div>" +
                "<h1>" + esc(a.title) + "</h1>" +
                '<div class="row wrap gap-sm mt-1">' + statusBadge(a.status) +
                '<span class="chip">' + esc(cMap[a.courseId] || "Без курса") + "</span>" +
                (a.maxPoints ? '<span class="chip">Макс: ' + a.maxPoints + "</span>" : "") +
                (a.deadline ? '<span class="chip' + (overdue ? " badge-danger" : "") + '">Дедлайн: ' + fmtDateTime(a.deadline) + "</span>" : "") +
                "</div></div>" +
                '<div class="row gap-sm">' +
                (isStudent() && !overdue && a.status !== "APPROVED" ? '<a class="btn btn-primary" href="#/assignments/' + a.id + '/submit">Сдать работу</a>' : "") +
                (isTeacher() ? '<a class="btn btn-ghost" href="#/grading?assignment=' + a.id + '">Проверить работы</a>' : "") +
                '<a class="btn btn-ghost" href="#/submissions/' + a.id + '">Мои сдачи</a>' +
                "</div></div></div>";

            host.innerHTML = header + '<div id="assign-extra"></div>';
            var extra = $("#assign-extra");

            if (isStudent()) {
                api("GET", "/api/v1/assignments/" + a.id + "/submissions").then(function (sr) {
                    var subs = (sr.ok && sr.data) || [];
                    var mine = subs.length
                        ? '<div class="table-wrap"><table><thead><tr><th>Дата</th><th>Текст</th><th>Файл</th></tr></thead><tbody>' +
                          subs.map(function (s) {
                              return "<tr><td>" + fmtDateTime(s.submittedAt) + "</td><td>" + esc((s.textAnswer || "").slice(0, 100)) + "</td><td>" + esc(s.fileName || "—") + "</td></tr>";
                          }).join("") + "</tbody></table></div>"
                        : emptyState("📝", "Вы ещё не сдавали", "Отправьте решение до дедлайна.");
                    extra.innerHTML = card("Мои сдачи", mine);
                });
            } else if (isTeacher()) {
                api("GET", "/api/v1/assignments/" + a.id + "/submissions/all").then(function (sr) {
                    var subs = (sr.ok && sr.data) || [];
                    var body = subs.length
                        ? '<div class="table-wrap"><table><thead><tr><th>Хеш</th><th>Дата</th><th>Текст</th><th>Файл</th><th></th></tr></thead><tbody>' +
                          subs.map(function (s) {
                              return "<tr><td class=\"mono small\">" + esc((s.id || "").slice(0, 8)) + "</td><td>" + fmtDateTime(s.submittedAt) + "</td>" +
                                  "<td>" + esc((s.textAnswer || "").slice(0, 80)) + "</td><td>" + esc(s.fileName || "—") + "</td>" +
                                  '<td><a class="btn btn-sm btn-accent" href="#/grading?assignment=' + a.id + '&submission=' + s.id + '">Оценить</a></td></tr>';
                          }).join("") + "</tbody></table></div>"
                        : emptyState("🕳", "Работ пока нет", "Студенты ещё не сдали это задание.");
                    extra.innerHTML = card("Все сдачи (" + subs.length + ")", body,
                        '<a class="btn btn-sm btn-primary" href="#/grading?assignment=' + a.id + '">К проверке</a>');

                    var approveBtn = a.status === "CHECKED"
                        ? '<div class="card mt-2"><div class="row between wrap"><div><b>Задание проверено</b><div class="small muted">Можно финально принять.</div></div>' +
                          '<button class="btn btn-ok" id="approve-btn">✓ Принять задание</button></div></div>' : "";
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
                      return "<tr><td>" + fmtDateTime(s.submittedAt) + "</td><td>" + esc(s.textAnswer || "—") + "</td><td>" + esc(s.fileName || "—") + "</td>" +
                          "<td>" + feedbackCell(params.assignmentId, s.id) + "</td></tr>";
                  }).join("") + "</tbody></table></div>"
                : emptyState("📭", "Сдач нет", "Вы ещё не отправляли решение.");
            host.innerHTML =
                '<div class="crumbs"><a href="#/assignments/' + params.assignmentId + '">Задание</a><span class="sep">/</span><span>Сдачи</span></div>' +
                '<div class="hero mb-2"><h1>История сдач</h1><p class="small">Все ваши попытки по заданию.</p></div>' +
                card("Попытки", content,
                    '<a class="btn btn-sm btn-primary" href="#/assignments/' + params.assignmentId + '/submit">Новая сдача</a>');
            hydrateFeedback(params.assignmentId);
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
                '<div class="crumbs"><a href="#/assignments/' + a.id + '">← Назад к заданию</a></div>' +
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
                '<div class="mt-2"><a class="btn btn-ghost" href="#/submissions/' + a.id + '">Мои сдачи</a></div>';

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
                host.innerHTML = '<div class="card">' + emptyState("✎", "Нет заданий", "Сначала создайте задание.") + "</div>";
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
                host.innerHTML = '<div class="card">' + emptyState("🕳", "Сдач нет", "Пока никто не сдал это задание.") + "</div>";
                return;
            }

            var cardsHtml = subs.map(function (s) {
                return '<div class="card mb-2" data-sub="' + s.id + '">' +
                    '<div class="row between wrap" style="align-items:flex-start">' +
                    '<div class="row gap-sm">' +
                    '<div class="avatar sm">' + esc(initials(s.studentId ? s.studentId.slice(0, 4) : "??")) + "</div>" +
                    '<div><div style="font-weight:600">Студент ' + esc((s.studentId || "").slice(0, 8)) + "</div>" +
                    '<div class="small muted">' + fmtDateTime(s.submittedAt) + "</div></div></div>" +
                    '<span class="badge badge-muted mono">' + esc((s.id || "").slice(0, 8)) + "</span>" +
                    "</div>" +
                    (s.textAnswer ? '<div class="mt-2" style="background:rgba(12,6,24,.5);border:1px solid var(--glass-border);border-radius:12px;padding:14px;white-space:pre-wrap">' + esc(s.textAnswer) + "</div>" : '<p class="small muted mt-2">Без текстового ответа</p>') +
                    (s.fileName ? '<div class="chip mt-2">📎 ' + esc(s.fileName) + "</div>" : "") +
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
                host.innerHTML = '<div class="card">' + emptyState("▦", "Нет курсов", "Создайте курс, чтобы вести журнал.") + "</div>";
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
                host.innerHTML = '<div class="card">' + emptyState("▦", "В курсе нет студентов", "Добавьте студентов на странице курса.") + "</div>";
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
                if (!list.length) { host.innerHTML = '<div class="card">' + emptyState("🔔", "Уведомлений нет", "Вы в курсе всех событий.") + "</div>"; return; }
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
            '<div class="row between"><span class="muted">Имя пользователя</span><b>' + esc(meName()) + "</b></div>" +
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
            host.innerHTML = '<div class="card"><div class="card-head"><h2>Пользователи (' + users.length + ")</h2></div>" + table + "</div>";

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
        api("GET", "/api/v1/admin/courses").then(function (res) {
            if (!res.ok) { handleError(res, "Недоступно"); host.innerHTML = ""; return; }
            var courses = res.data || [];
            if (!courses.length) { host.innerHTML = '<div class="card">' + emptyState("❐", "Курсов нет", "На платформе ещё нет курсов.") + "</div>"; return; }
            var table = '<div class="table-wrap"><table><thead><tr><th>Курс</th><th>Описание</th><th>Код</th><th>Создан</th><th></th></tr></thead><tbody>' +
                courses.map(function (c) {
                    return "<tr><td><b>" + esc(c.title) + "</b></td><td class=\"small muted\">" + esc((c.description || "").slice(0, 60)) + "</td>" +
                        "<td><span class=\"chip mono\">" + esc(c.inviteCode) + "</span></td><td class=\"small muted\">" + fmtDate(c.createdAt) + "</td>" +
                        '<td><button class="btn btn-sm btn-danger" data-del="' + c.id + '">Удалить</button></td></tr>';
                }).join("") + "</tbody></table></div>";
            host.innerHTML = '<div class="card"><div class="card-head"><h2>Все курсы (' + courses.length + ")</h2></div>" + table + "</div>";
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
                ["Всего пользователей", s.totalUsers, "👥"], ["Студенты", s.students, "🎓"],
                ["Преподаватели", s.teachers, "👨‍🏫"], ["Администраторы", s.admins, "★"],
                ["Заблокированы", s.blockedUsers, "⛔"], ["Курсы", s.totalCourses, "❐"],
                ["Задания", s.totalAssignments, "✎"], ["Записи на курсы", s.totalEnrollments, "📝"],
                ["Сдачи", s.totalSubmissions, "☑"], ["Уведомления", s.totalNotifications, "◔"]
            ];
            host.innerHTML = '<div class="grid cols-4">' + items.map(function (i) { return statCard(i[0], i[1] || 0, i[2]); }).join("") + "</div>";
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
                : emptyState("📜", "Логов нет", "Нет записей.");
            host.innerHTML = '<div class="card"><div class="card-head"><h2>Системные логи</h2>' +
                '<div class="spacer"></div><button class="btn btn-sm btn-ghost" id="reload-logs">Обновить</button></div>' + body + "</div>";
            $("#reload-logs").addEventListener("click", function () { renderAdminLogs(host); });
        });
    }

    /* ---------------------------------------------------------------- 404 */
    route("/404", function () { renderNotFound(); });

    /* --------------------------------------------------------------- BOOT */
    function boot() {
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
                if (!isPublic(parseHash().path)) renderShell();
            });
        }
    }

    window.addEventListener("hashchange", render);
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();
