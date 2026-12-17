//Запуск всех модулей сайта после полной загрузки HTML-структуры страницы
document.addEventListener("DOMContentLoaded", () => {
    initStorage(); // Инициализация тестовых данных в localStorage
    initLogout(); // Обработка кнопки выхода из аккаунта
    initSlider(); // Запуск слайдера на главной странице
    initRegisterForm(); // Валидация и отправка формы регистрации
    initLoginForm(); // Проверка логина/пароля и вход в систему
    initDashboard(); // Личный кабинет: список заказов и оформление нового
    initAdminPanel(); // Панель администратора: фильтры, пагинация и смена статусов
});

// Вспомогательные функции для чтения и записи массивов в localStorage браузера
function getStore(key) {
    return JSON.parse(localStorage.getItem(key) || "[]");
}

function setStore(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

// Заполнение базы начальными пользователями и заказами при первом открытии сайта
function initStorage() {
    if (!localStorage.getItem("ms_users")) {
        setStore("ms_users", [
            {
                fullName: "Администратор Системы",
                login: "admin",
                phone: "+7 (999) 000-00-00",
                email: "admin@musicshop.ru",
                password: "admin123",
                role: "admin"
            },
            {
                fullName: "Иванов Иван Иванович",
                login: "ivan_music",
                phone: "+7 (999) 123-45-67",
                email: "ivan@example.ru",
                password: "user123",
                role: "user"
            }
        ]);
    }

    if (!localStorage.getItem("ms_orders")) {
        setStore("ms_orders", [
            {
                id: 101,
                userLogin: "ivan_music",
                fullName: "Иванов Иван Иванович",
                phone: "+7 (999) 123-45-67",
                instrument: "Электрогитара Fender Player Stratocaster",
                quantity: 1,
                deliveryDate: "2026-12-18",
                deliveryMethod: "Самовывоз из магазина",
                paymentMethod: "Картой онлайн",
                status: "Новый"
            },
            {
                id: 102,
                userLogin: "smirnova_a",
                fullName: "Смирнова Анна Сергеевна",
                phone: "+7 (916) 555-34-12",
                instrument: "Цифровое пианино Roland FP-30X",
                quantity: 1,
                deliveryDate: "2026-12-20",
                deliveryMethod: "Доставка курьером",
                paymentMethod: "При получении",
                status: "В обработке"
            },
            {
                id: 103,
                userLogin: "kozlov_d",
                fullName: "Козлов Дмитрий Олегович",
                phone: "+7 (903) 777-88-99",
                instrument: "Студийный микрофон Audio-Technica AT2020",
                quantity: 2,
                deliveryDate: "2026-12-17",
                deliveryMethod: "Самовывоз из магазина",
                paymentMethod: "Картой онлайн",
                status: "Готов к выдаче"
            }
        ]);
    }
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

// Валидация всех полей регистрации и проверка уникальности логина
function initRegisterForm() {
    const form = document.getElementById("registerForm");
    if (!form) return;

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const fullName = document.getElementById("fullName").value.trim();
        const login = document.getElementById("login").value.trim();
        const phone = document.getElementById("phone").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const users = getStore("ms_users");

        let ok = true;
        function check(cond, id, err, msg) {
            setFieldError(id, err, cond ? "" : msg);
            if (!cond) ok = false;
        }

        // Проверка ФИО, логина (латиница/цифры + уникальность), телефона, email и пароля
        check(fullName.length >= 5, "fullName", "fullNameError", "Введите корректное ФИО (минимум 5 символов)");

        if (!/^[a-zA-Z0-9_]{3,20}$/.test(login)) {
            check(false, "login", "loginError", "Логин: от 3 до 20 латинских букв, цифр или _");
        } else if (users.some((u) => u.login.toLowerCase() === login.toLowerCase())) {
            check(false, "login", "loginError", "Этот логин уже занят");
        } else {
            setFieldError("login", "loginError", "");
        }

        check(/^[\d\s()+-]{10,18}$/.test(phone), "phone", "phoneError", "Введите корректный номер телефона");
        check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), "email", "emailError", "Введите корректный email");
        check(password.length >= 6, "password", "passwordError", "Пароль должен содержать минимум 6 символов");

        if (!ok) return;

        // Сохранение нового пользователя и автоматический переход в личный кабинет
        const newUser = { fullName, login, phone, email, password, role: "user" };
        users.push(newUser);
        setStore("ms_users", users);
        setStore("ms_current_user", newUser);
        showToast("Регистрация прошла успешно!");
        setTimeout(() => {
            window.location.href = "dashboard.html";
        }, 900);
    });
}

// Авторизация: поиск пользователя и перенаправление по роли (админ или клиент)
function initLoginForm() {
    const form = document.getElementById("loginForm");
    if (!form) return;

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const login = document.getElementById("loginInput").value.trim();
        const password = document.getElementById("passwordInput").value;
        const banner = document.getElementById("authErrorBanner");
        const user = getStore("ms_users").find((u) => u.login === login && u.password === password);

        if (!user) {
            if (banner) banner.hidden = false;
            showToast("Ошибка входа: неверный логин или пароль", "error");
            return;
        }

        if (banner) banner.hidden = true;
        setStore("ms_current_user", user);
        showToast("Добро пожаловать, " + user.fullName + "!");
        setTimeout(() => {
            window.location.href = user.role === "admin" ? "adminp.html" : "dashboard.html";
        }, 800);
    });
}

// Личный кабинет клиента: вывод его заказов и создание новой заявки
function initDashboard() {
    const form = document.getElementById("orderForm");
    const tbody = document.getElementById("userOrdersBody");
    if (!form || !tbody) return;

    const savedUser = JSON.parse(localStorage.getItem("ms_current_user") || "null");
    const user = savedUser || {
        login: "ivan_music",
        fullName: "Иванов Иван Иванович",
        phone: "+7 (999) 123-45-67"
    };

    // Отрисовка таблицы заказов текущего пользователя
    function render() {
        const orders = getStore("ms_orders").filter((o) => o.userLogin === user.login);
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
    }

    // Обработка формы создания нового заказа
    form.addEventListener("submit", (e) => {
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

        const orders = getStore("ms_orders");
        const nextId = orders.length ? Math.max(...orders.map((o) => o.id)) + 1 : 101;

        orders.unshift({
            id: nextId,
            userLogin: user.login,
            fullName: user.fullName,
            phone: user.phone,
            instrument,
            quantity,
            deliveryDate,
            deliveryMethod,
            paymentMethod,
            status: "Новый"
        });

        setStore("ms_orders", orders);
        form.reset();
        document.getElementById("quantityInput").value = "1";
        render();
        showToast("Заказ №" + nextId + " успешно оформлен!");
    });

    // Первичная отрисовка таблицы заказов при загрузке страницы
    render();
}

// Панель администратора: поиск, фильтрация по статусу, пагинация (по 5 записей) и смена статуса
function initAdminPanel() {
    const tbody = document.getElementById("adminOrdersBody");
    if (!tbody) return;

    const search = document.getElementById("searchOrderInput");
    const filter = document.getElementById("statusFilterSelect");
    const empty = document.getElementById("adminEmptyState");
    const countEl = document.getElementById("totalOrdersCount");
    const prevBtn = document.getElementById("prevPageBtn");
    const nextBtn = document.getElementById("nextPageBtn");
    const pageInfo = document.getElementById("pageInfo");
    const statuses = ["Новый", "В обработке", "Готов к выдаче", "Отменён"];
    let page = 1;

    // Фильтрация списка заказов и построение текущей страницы таблицы
    function render() {
        const q = (search?.value || "").trim().toLowerCase();
        const st = filter?.value || "all";
        const list = getStore("ms_orders").filter(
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

    // Сохранение нового статуса при выборе в выпадающем списке таблицы
    tbody.addEventListener("change", (e) => {
        const sel = e.target.closest(".status-select");
        if (!sel) return;
        const orders = getStore("ms_orders");
        const target = orders.find((o) => o.id === Number(sel.dataset.id));
        if (target) {
            target.status = sel.value;
            setStore("ms_orders", orders);
            render();
            showToast("Статус заказа №" + target.id + " изменён на «" + target.status + "»");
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

    render();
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

