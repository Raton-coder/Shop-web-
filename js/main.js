// Запуск всех модулей сайта после полной загрузки HTML-структуры страницы
document.addEventListener("DOMContentLoaded", () => {
    initLogout(); // Обработка кнопки выхода из аккаунта
    initSlider(); // Запуск слайдера на главной странице
    initRegisterForm(); // Валидация и отправка формы регистрации в БД
    initLoginForm(); // Проверка логина/пароля через PHP и вход в систему
    initDashboard(); // Личный кабинет: список заказов из БД и оформление нового
    initAdminPanel(); // Панель администратора: фильтры, пагинация и смена статусов в БД
});

// Вспомогательные функции для сохранения текущей сессии пользователя в браузере
function setStore(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

// Очистка данных текущей сессии при нажатии на кнопку «Выйти»
function initLogout() {
    const btn = document.getElementById("logoutBtn");
    if (btn) {
        btn.addEventListener("click", () => {
            localStorage.removeItem("ms_current_user");
        });
    }
}

// Показ всплывающего уведомления (toast) в правом нижнем углу на 3.2 секунды
function showToast(msg, type = "success") {
    const box = document.getElementById("toastContainer");
    if (!box) return;
    const el = document.createElement("div");
    el.className = "toast toast--" + type;
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3200);
}

// Слайдер на главной странице: 4 слайда, автопрокрутка каждые 3 сек, пауза при наведении
function initSlider() {
    const slider = document.getElementById("mainSlider");
    if (!slider) return;
    const slides = slider.querySelectorAll(".slider__slide");
    if (!slides.length) return;

    let idx = 0;
    let timer = null;

    function show(i) {
        slides.forEach((s, n) => s.classList.toggle("active", n === i));
    }

    function next() {
        idx = (idx + 1) % slides.length;
        show(idx);
    }

    function prev() {
        idx = (idx - 1 + slides.length) % slides.length;
        show(idx);
    }

    function play() {
        clearInterval(timer);
        timer = setInterval(next, 3000);
    }

    slider.querySelector(".slider__btn--prev")?.addEventListener("click", () => {
        prev();
        play();
    });

    slider.querySelector(".slider__btn--next")?.addEventListener("click", () => {
        next();
        play();
    });

    slider.addEventListener("mouseenter", () => clearInterval(timer));
    slider.addEventListener("mouseleave", play);
    play();
}

// Подсветка поля ввода с ошибкой и вывод текста подсказки под ним
function setFieldError(id, errId, msg) {
    const input = document.getElementById(id);
    const el = document.getElementById(errId);
    if (input) input.classList.toggle("is-invalid", Boolean(msg));
    if (el) el.textContent = msg || "";
}

// Валидация всех полей регистрации и отправка в api/register.php
function initRegisterForm() {
    const form = document.getElementById("registerForm");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fullName = document.getElementById("fullName").value.trim();
        const login = document.getElementById("login").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        let ok = true;
        function check(cond, id, err, msg) {
            setFieldError(id, err, cond ? "" : msg);
            if (!cond) ok = false;
        }

        check(fullName.length >= 5, "fullName", "fullNameError", "Введите корректное ФИО (минимум 5 символов)");
        check(/^[a-zA-Z0-9_]{3,20}$/.test(login), "login", "loginError", "Логин: от 3 до 20 латинских букв, цифр или _");
        check(/^[\d\s()+-]{10,18}$/.test(phone), "phone", "phoneError", "Введите корректный номер телефона");
        check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), "email", "emailError", "Введите корректный email");
        check(password.length >= 6, "password", "passwordError", "Пароль должен содержать минимум 6 символов");

        if (!ok) return;

        try {
            const res = await fetch("api/register.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ fullName, login, phone, email, password })
            });
            const data = await res.json();

            if (!res.ok || !data.user) {
                if (res.status === 409) {
                    setFieldError("login", "loginError", data.error || "Этот логин или email уже занят");
                }
                showToast(data.error || "Ошибка регистрации", "error");
                return;
            }

            setStore("ms_current_user", data.user);
            showToast("Регистрация прошла успешно!");
            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 900);
        } catch {
            showToast("Ошибка соединения с сервером PHP", "error");
        }
    });
}

// Авторизация: проверка через api/login.php и перенаправление по роли
function initLoginForm() {
    const form = document.getElementById("loginForm");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const login = document.getElementById("loginInput").value.trim();
        const password = document.getElementById("passwordInput").value;
        const banner = document.getElementById("authErrorBanner");

        if (!login || !password) {
            setFieldError("loginInput", "loginInputError", !login ? "Введите логин" : "");
            setFieldError("passwordInput", "passwordInputError", !password ? "Введите пароль" : "");
            return;
        }

        setFieldError("loginInput", "loginInputError", "");
        setFieldError("passwordInput", "passwordInputError", "");

        try {
            const res = await fetch("api/login.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ login, password })
            });
            const data = await res.json();

            if (!res.ok || !data.user) {
                if (banner) banner.hidden = false;
                showToast(data.error || "Ошибка входа: неверный логин или пароль", "error");
                return;
            }

            if (banner) banner.hidden = true;
            setStore("ms_current_user", data.user);
            showToast("Добро пожаловать, " + data.user.fullName + "!");
            setTimeout(() => {
                window.location.href = data.user.role === "admin" ? "adminp.html" : "dashboard.html";
            }, 800);
        } catch {
            showToast("Ошибка соединения с сервером PHP", "error");
        }
    });
}

// Личный кабинет клиента: вывод его заказов из MySQL и создание новой заявки
function initDashboard() {
    const form = document.getElementById("orderForm");
    const tbody = document.getElementById("userOrdersBody");
    if (!form || !tbody) return;

    const savedUser = JSON.parse(localStorage.getItem("ms_current_user") || "null");
    if (!savedUser) {
        window.location.href = "login.html";
        return;
    }

    // Отрисовка таблицы заказов текущего пользователя из базы данных
    async function render() {
        try {
            const res = await fetch("api/orders.php?login=" + encodeURIComponent(savedUser.login));
            const data = await res.json();
            const orders = data.orders || [];

            tbody.innerHTML = "";
            orders.forEach((o) => {
                const tr = document.createElement("tr");
                tr.innerHTML = [
                    "<td>" + o.id + "</td>",
                    "<td>" + o.instrument + "</td>",
                    "<td>" + o.quantity + "</td>",
                    "<td>" + o.deliveryDate + "</td>",
                    "<td>" + o.deliveryMethod + "</td>",
                    "<td>" + o.paymentMethod + "</td>",
                    '<td><span class="badge ' + getBadgeClass(o.status) + '">' + o.status + "</span></td>"
                ].join("");
                tbody.appendChild(tr);
            });
        } catch {
            showToast("Не удалось загрузить заказы из базы данных", "error");
        }
    }

    // Обработка формы создания нового заказа и отправка в api/orders.php
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const instrument = document.getElementById("instrumentSelect").value;
        const quantity = Number(document.getElementById("quantityInput").value);
        const deliveryDate = document.getElementById("deliveryDate").value;
        const deliveryMethod = document.getElementById("deliveryMethod").value;
        const paymentMethod = document.getElementById("paymentMethod").value;

        if (!instrument || !quantity || !deliveryDate || !deliveryMethod || !paymentMethod) {
            showToast("Заполните все обязательные поля заказа", "error");
            return;
        }

        try {
            const res = await fetch("api/orders.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    userLogin: savedUser.login,
                    instrument,
                    quantity,
                    deliveryDate,
                    deliveryMethod,
                    paymentMethod
                })
            });
            const data = await res.json();

            if (!res.ok) {
                showToast(data.error || "Ошибка при оформлении заказа", "error");
                return;
            }

            form.reset();
            document.getElementById("quantityInput").value = "1";
            await render();
            showToast("Заказ №" + data.id + " успешно оформлен!");
        } catch {
            showToast("Ошибка соединения с сервером PHP", "error");
        }
    });

    // Первичная загрузка заказов из MySQL при открытии страницы
    render();
}

// Панель администратора: загрузка из MySQL, поиск, фильтр, пагинация и смена статуса
function initAdminPanel() {
    const tbody = document.getElementById("adminOrdersBody");
    if (!tbody) return;

    const savedUser = JSON.parse(localStorage.getItem("ms_current_user") || "null");
    if (!savedUser || savedUser.role !== "admin") {
        window.location.href = "login.html";
        return;
    }

    const search = document.getElementById("searchOrderInput");
    const filter = document.getElementById("statusFilterSelect");
    const empty = document.getElementById("adminEmptyState");
    const countEl = document.getElementById("totalOrdersCount");
    const prevBtn = document.getElementById("prevPageBtn");
    const nextBtn = document.getElementById("nextPageBtn");
    const pageInfo = document.getElementById("pageInfo");
    const statuses = ["Новый", "В обработке", "Готов к выдаче", "Отменён"];
    let allOrders = [];
    let page = 1;

    // Загрузка всех заявок из базы данных через api/admin_orders.php
    async function loadOrders() {
        try {
            const res = await fetch("api/admin_orders.php");
            const data = await res.json();
            allOrders = data.orders || [];
            render();
        } catch {
            showToast("Не удалось загрузить заявки из базы данных", "error");
        }
    }

    // Фильтрация списка заказов и построение текущей страницы таблицы
    function render() {
        const q = (search?.value || "").trim().toLowerCase();
        const st = filter?.value || "all";
        const list = allOrders.filter(
            (o) =>
                (st === "all" || o.status === st) &&
                (!q ||
                    String(o.id).includes(q) ||
                    o.fullName.toLowerCase().includes(q) ||
                    o.instrument.toLowerCase().includes(q))
        );

        if (countEl) countEl.textContent = String(list.length);
        const totalPages = Math.max(1, Math.ceil(list.length / 5));
        if (page > totalPages) page = totalPages;
        if (empty) empty.hidden = list.length > 0;

        tbody.innerHTML = "";
        list.slice((page - 1) * 5, page * 5).forEach((o) => {
            const tr = document.createElement("tr");

            // Выпадающий список выбора статуса
            const select = document.createElement("select");
            select.className = "status-select";
            select.dataset.id = String(o.id);
            statuses.forEach((s) => {
                const opt = document.createElement("option");
                opt.value = s;
                opt.textContent = s;
                if (o.status === s) opt.selected = true;
                select.appendChild(opt);
            });

            // Ячейки данных заказа
            const cells = [
                o.id,
                o.fullName + " (" + o.phone + ")",
                o.instrument,
                o.quantity,
                o.deliveryDate,
                o.deliveryMethod + " · " + o.paymentMethod,
                o.status
            ];

            cells.forEach((val, i) => {
                const td = document.createElement("td");
                if (i === 6) {
                    const badge = document.createElement("span");
                    badge.className = "badge " + getBadgeClass(o.status);
                    badge.textContent = val;
                    td.appendChild(badge);
                } else {
                    td.textContent = val;
                }
                tr.appendChild(td);
            });

            const tdAction = document.createElement("td");
            tdAction.appendChild(select);
            tr.appendChild(tdAction);
            tbody.appendChild(tr);
        });

        if (pageInfo) pageInfo.textContent = "Страница " + page + " из " + totalPages;
        if (prevBtn) prevBtn.disabled = page <= 1;
        if (nextBtn) nextBtn.disabled = page >= totalPages;
    }

    // Сохранение нового статуса в MySQL при выборе в выпадающем списке таблицы
    tbody.addEventListener("change", async (e) => {
        const sel = e.target.closest(".status-select");
        if (!sel) return;

        const id = Number(sel.dataset.id);
        const status = sel.value;

        try {
            const res = await fetch("api/admin_orders.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id, status })
            });

            if (res.ok) {
                const target = allOrders.find((o) => Number(o.id) === id);
                if (target) target.status = status;
                render();
                showToast("Статус заказа №" + id + " изменён на «" + status + "»");
            } else {
                showToast("Не удалось обновить статус", "error");
            }
        } catch {
            showToast("Ошибка соединения с сервером PHP", "error");
        }
    });

    // События поиска, фильтрации, сброса и переключения страниц
    search?.addEventListener("input", () => { page = 1; render(); });
    filter?.addEventListener("change", () => { page = 1; render(); });
    document.getElementById("resetFiltersBtn")?.addEventListener("click", () => {
        if (search) search.value = "";
        if (filter) filter.value = "all";
        page = 1;
        render();
    });
    prevBtn?.addEventListener("click", () => { if (page > 1) { page--; render(); } });
    nextBtn?.addEventListener("click", () => { page++; render(); });

    // Первичная загрузка всех заказов из MySQL
    loadOrders();
}

// Выбор CSS-класса цветного бейджа в зависимости от статуса заказа
function getBadgeClass(status) {
    const map = {
        "Новый": "badge--new",
        "В обработке": "badge--progress",
        "Готов к выдаче": "badge--done",
        "Отменён": "badge--cancel"
    };
    return map[status] || "badge--new";
}
