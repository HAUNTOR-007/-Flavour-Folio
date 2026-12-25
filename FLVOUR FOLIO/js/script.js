// ==========================================================
// FLAVORFOLIO - MAIN JAVASCRIPT
// ==========================================================

(function () {
    "use strict";

    const STORAGE_KEYS = {
        order: "flavorfolio_order_v1",
        reservations: "flavorfolio_reservations_v1",
        guest: "flavorfolio_guest_v1",
        inquiries: "flavorfolio_inquiries_v1"
    };

    const MENU_ITEMS = [
        {
            id: "tomato-basil-soup",
            name: "Roasted Tomato Basil Soup",
            category: "Starters",
            price: 100,
            vegetarian: true,
            chefPick: false,
            image: "images/tomato-basil-soup.jpg",
            description: "Slow-roasted vine tomatoes blended with fresh basil, cream, and sourdough croutons."
        },
        {
            id: "garlic-bread",
            name: "Garlic Bread",
            category: "Starters",
            price: 150,
            vegetarian: true,
            chefPick: false,
            image: "images/garlic-bread.jpg",
            description: "Artisan sourdough baked with roasted garlic butter, sea salt, and fresh parsley."
        },
        {
            id: "stuffed-mushrooms",
            name: "Stuffed Mushrooms",
            category: "Starters",
            price: 250,
            vegetarian: true,
            chefPick: true,
            image: "images/stuffed-mushrooms.jpg",
            description: "Cremini caps filled with herb cream cheese, toasted breadcrumbs, and thyme."
        },
        {
            id: "paneer-platter",
            name: "Herb-Grilled Paneer Platter",
            category: "Main Course",
            price: 400,
            vegetarian: true,
            chefPick: true,
            image: "images/paneer-platter.jpg",
            description: "Char-grilled cottage cheese medallion served with herb mash, sauteed greens, and pepper jus."
        },
        {
            id: "truffle-pasta",
            name: "Truffle Pasta",
            category: "Main Course",
            price: 450,
            vegetarian: true,
            chefPick: true,
            image: "images/truffle-pasta.jpg",
            description: "Handmade fettuccine tossed in a rich black truffle cream sauce."
        },
        {
            id: "mushroom-risotto",
            name: "Wild Mushroom Risotto",
            category: "Main Course",
            price: 500,
            vegetarian: true,
            chefPick: false,
            image: "images/mushroom-risotto.jpg",
            description: "Slow-simmered Arborio rice with roasted wild mushrooms, garlic butter, and aged cheese."
        },
        {
            id: "classic-veg-meal",
            name: "Classic Veg Bistro Meal",
            category: "Meals",
            price: 300,
            vegetarian: true,
            chefPick: false,
            image: "images/classic-veg-meal.jpg",
            description: "Slow-simmered dal, seasonal veg curry, raita, basmati rice, fresh salad, and warm butter naan."
        },
        {
            id: "signature-veg-meal",
            name: "Chef's Signature Veg Meal",
            category: "Meals",
            price: 600,
            vegetarian: true,
            chefPick: true,
            image: "images/signature-veg-meal.jpg",
            description: "Starter soup, herb-grilled paneer or truffle pasta, garlic sourdough, and warm dessert."
        },
        {
            id: "grand-veg-feast",
            name: "Grand Veg Tasting Meal for Two",
            category: "Meals",
            price: 800,
            vegetarian: true,
            chefPick: true,
            image: "images/grand-veg-feast.jpg",
            description: "Two starters, two signature veg main courses, artisan breads, and chocolate lava to share."
        },
        {
            id: "chocolate-lava",
            name: "Chocolate Lava",
            category: "Desserts",
            price: 200,
            vegetarian: true,
            chefPick: true,
            image: "images/chocolate-lava.jpg",
            description: "Warm chocolate cake with a molten center and vanilla bean ice cream."
        },
        {
            id: "velvet-dome",
            name: "Velvet Espresso Dome",
            category: "Desserts",
            price: 250,
            vegetarian: true,
            chefPick: false,
            image: "images/velvet-dome.jpg",
            description: "Single-origin dark cacao mousse layered with subtle espresso and Madagascar vanilla."
        }
    ];

    function readStorage(key, fallback) {
        try {
            const raw = window.localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (err) {
            return fallback;
        }
    }

    function writeStorage(key, value) {
        try {
            window.localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (err) {
            return false;
        }
    }

    function formatCurrency(amount) {
        const num = Number(amount);
        return Number.isInteger(num) ? "₹" + num : "₹" + num.toFixed(2);
    }

    function getCurrentPageName() {
        const cleanPath = window.location.pathname.split("?")[0].split("#")[0];
        const file = (cleanPath.split("/").pop() || "").toLowerCase();
        if (!file || file === "index" || file === "index.html") {
            return "index.html";
        }
        return file.endsWith(".html") ? file : `${file}.html`;
    }

    function parseLocalDate(dateStr) {
        if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
        const parts = dateStr.split("-").map(Number);
        const dt = new Date(parts[0], parts[1] - 1, parts[2]);
        if (dt.getFullYear() !== parts[0] || dt.getMonth() !== parts[1] - 1 || dt.getDate() !== parts[2]) {
            return null;
        }
        return dt;
    }

    function formatLocalDate(date) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, "0");
        const d = String(date.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    }

    function formatPhoneDigits(value) {
        const digits = value.replace(/\D/g, "");
        if (digits.length === 10) {
            return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
        }
        return value.trim();
    }

    function timeToMinutes(timeStr) {
        if (!timeStr || !/^\d{2}:\d{2}$/.test(timeStr)) return null;
        const [h, m] = timeStr.split(":").map(Number);
        return h * 60 + m;
    }

    function simpleHash(text) {
        let hash = 2166136261;
        for (let i = 0; i < text.length; i++) {
            hash ^= text.charCodeAt(i);
            hash = Math.imul(hash, 16777619);
        }
        return (hash >>> 0).toString(16);
    }

    function generateRef(prefix) {
        return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    function getOrderItems() {
        const stored = readStorage(STORAGE_KEYS.order, []);
        if (!Array.isArray(stored)) return [];
        return stored.filter((entry) =>
            entry &&
            typeof entry.id === "string" &&
            Number.isInteger(entry.qty) &&
            entry.qty > 0 &&
            MENU_ITEMS.some((item) => item.id === entry.id)
        );
    }

    function saveOrderItems(items) {
        writeStorage(STORAGE_KEYS.order, items);
    }

    function getOrderSummary() {
        const entries = getOrderItems();
        let totalQty = 0;
        let subtotal = 0;
        const detailed = [];

        entries.forEach((entry) => {
            const dish = MENU_ITEMS.find((m) => m.id === entry.id);
            if (!dish) return;
            totalQty += entry.qty;
            subtotal += dish.price * entry.qty;
            detailed.push({
                id: dish.id,
                name: dish.name,
                price: dish.price,
                qty: entry.qty,
                lineTotal: dish.price * entry.qty
            });
        });

        return { totalQty, subtotal, items: detailed };
    }

    function updateOrderBadge() {
        const { totalQty } = getOrderSummary();
        document.querySelectorAll("[data-order-count]").forEach((badge) => {
            badge.textContent = String(totalQty);
            badge.classList.toggle("d-none", totalQty === 0);
        });
    }

    function ensureSharedOverlayUI() {
        if (!document.getElementById("orderDrawer")) {
            const drawer = document.createElement("div");
            drawer.className = "offcanvas offcanvas-end";
            drawer.tabIndex = -1;
            drawer.id = "orderDrawer";
            drawer.setAttribute("aria-labelledby", "orderDrawerLabel");
            drawer.innerHTML = `
                <div class="offcanvas-header bg-dark text-white">
                    <h5 class="offcanvas-title text-white" id="orderDrawerLabel">
                        <i class="fa-solid fa-bag-shopping premium-text me-2"></i>Your Order Tray
                    </h5>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="offcanvas" aria-label="Close"></button>
                </div>
                <div class="offcanvas-body d-flex flex-column">
                    <div id="orderDrawerAlert" class="d-none mb-3"></div>
                    <div id="orderDrawerBody" class="flex-grow-1"></div>
                    <div id="orderDrawerFooter" class="border-top pt-3 mt-3 d-none">
                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <span class="fw-semibold">Subtotal</span>
                            <span id="orderSubtotalValue" class="fs-5 fw-bold"></span>
                        </div>
                        <div class="d-grid gap-2">
                            <button type="button" id="placeQuickOrderBtn" class="btn btn-neu-primary py-2">Confirm Order</button>
                            <a href="reservation.html?attachOrder=1" id="attachOrderLink" class="btn btn-outline-dark">Attach to Table Reservation</a>
                            <button type="button" id="clearOrderBtn" class="btn btn-sm btn-link text-muted text-decoration-none">Clear Tray</button>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(drawer);
        }

        if (!document.getElementById("siteToast")) {
            const toastHost = document.createElement("div");
            toastHost.className = "toast-container position-fixed bottom-0 start-0 p-3 pe-5";
            toastHost.style.zIndex = "1080";
            toastHost.innerHTML = `
                <div id="siteToast" class="toast align-items-center text-bg-dark border-0" role="status" aria-live="polite" aria-atomic="true">
                    <div class="d-flex">
                        <div class="toast-body" id="siteToastMessage"></div>
                        <button type="button" class="btn btn-sm text-warning fw-semibold me-1" id="toastOpenOrderBtn">View Tray</button>
                        <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
                    </div>
                </div>
            `;
            document.body.appendChild(toastHost);
        }
    }

    function openOrderDrawer() {
        ensureSharedOverlayUI();
        renderOrderDrawer();
        const drawerEl = document.getElementById("orderDrawer");
        if (!drawerEl) return;
        if (window.bootstrap && window.bootstrap.Offcanvas) {
            window.bootstrap.Offcanvas.getOrCreateInstance(drawerEl).show();
        } else {
            drawerEl.classList.add("show");
            drawerEl.style.visibility = "visible";
            const closeBtn = drawerEl.querySelector("[data-bs-dismiss='offcanvas']");
            if (closeBtn && !closeBtn.dataset.fallbackBound) {
                closeBtn.dataset.fallbackBound = "1";
                closeBtn.addEventListener("click", function () {
                    drawerEl.classList.remove("show");
                    drawerEl.style.visibility = "";
                });
            }
        }
    }

    function showToast(message) {
        ensureSharedOverlayUI();
        const msgEl = document.getElementById("siteToastMessage");
        const toastEl = document.getElementById("siteToast");
        if (msgEl) msgEl.textContent = message;
        if (window.bootstrap && window.bootstrap.Toast && toastEl) {
            window.bootstrap.Toast.getOrCreateInstance(toastEl, { delay: 2600 }).show();
        }
    }

    function renderOrderDrawer() {
        const body = document.getElementById("orderDrawerBody");
        const footer = document.getElementById("orderDrawerFooter");
        const subtotalEl = document.getElementById("orderSubtotalValue");
        const alertBox = document.getElementById("orderDrawerAlert");
        if (!body || !footer || !subtotalEl) return;

        const { items, subtotal } = getOrderSummary();
        body.innerHTML = "";

        if (items.length === 0) {
            footer.classList.add("d-none");
            const emptyWrap = document.createElement("div");
            emptyWrap.className = "text-center py-5 text-muted";
            emptyWrap.innerHTML = `
                <i class="fa-solid fa-plate-wheat fa-2x mb-3 opacity-50"></i>
                <p class="mb-3">Your order tray is empty.</p>
                <a href="components.html#menu-catalog-section" class="btn btn-outline-dark btn-sm">Browse Menu</a>
            `;
            body.appendChild(emptyWrap);
            return;
        }

        if (alertBox) {
            alertBox.classList.add("d-none");
            alertBox.textContent = "";
        }

        footer.classList.remove("d-none");
        subtotalEl.textContent = formatCurrency(subtotal);

        const list = document.createElement("div");
        list.className = "d-flex flex-column gap-3";

        items.forEach((item) => {
            const row = document.createElement("div");
            row.className = "neu-card p-3";

            const top = document.createElement("div");
            top.className = "d-flex justify-content-between align-items-start mb-2";

            const titleWrap = document.createElement("div");
            const title = document.createElement("div");
            title.className = "fw-bold";
            title.textContent = item.name;
            const unitPrice = document.createElement("small");
            unitPrice.className = "text-muted";
            unitPrice.textContent = `${formatCurrency(item.price)} each`;
            titleWrap.append(title, unitPrice);

            const removeBtn = document.createElement("button");
            removeBtn.type = "button";
            removeBtn.className = "btn btn-sm btn-link text-danger p-0";
            removeBtn.setAttribute("aria-label", `Remove ${item.name}`);
            removeBtn.innerHTML = '<i class="fa-solid fa-trash-can"></i>';
            removeBtn.addEventListener("click", function () {
                setDishQuantity(item.id, 0);
            });

            top.append(titleWrap, removeBtn);

            const bottom = document.createElement("div");
            bottom.className = "d-flex justify-content-between align-items-center";

            const qtyControls = document.createElement("div");
            qtyControls.className = "btn-group btn-group-sm";

            const decBtn = document.createElement("button");
            decBtn.type = "button";
            decBtn.className = "btn btn-outline-dark";
            decBtn.textContent = "-";
            decBtn.setAttribute("aria-label", `Decrease ${item.name}`);
            decBtn.addEventListener("click", function () {
                setDishQuantity(item.id, item.qty - 1);
            });

            const qtyLabel = document.createElement("span");
            qtyLabel.className = "btn btn-light disabled fw-semibold";
            qtyLabel.textContent = String(item.qty);

            const incBtn = document.createElement("button");
            incBtn.type = "button";
            incBtn.className = "btn btn-outline-dark";
            incBtn.textContent = "+";
            incBtn.setAttribute("aria-label", `Increase ${item.name}`);
            incBtn.addEventListener("click", function () {
                setDishQuantity(item.id, item.qty + 1);
            });

            qtyControls.append(decBtn, qtyLabel, incBtn);

            const lineTotal = document.createElement("span");
            lineTotal.className = "fw-bold";
            lineTotal.textContent = formatCurrency(item.lineTotal);

            bottom.append(qtyControls, lineTotal);
            row.append(top, bottom);
            list.appendChild(row);
        });

        body.appendChild(list);
    }

    function addDishToOrder(dishId) {
        const dish = MENU_ITEMS.find((item) => item.id === dishId);
        if (!dish) return false;

        const items = getOrderItems();
        const existing = items.find((entry) => entry.id === dishId);
        if (existing) {
            existing.qty = Math.min(20, existing.qty + 1);
        } else {
            items.push({ id: dishId, qty: 1 });
        }
        saveOrderItems(items);
        updateOrderBadge();
        renderOrderDrawer();
        syncAttachedOrderBox();
        showToast(`${dish.name} added to your order tray.`);
        return true;
    }

    function setDishQuantity(dishId, nextQty) {
        let items = getOrderItems();
        if (nextQty <= 0) {
            items = items.filter((entry) => entry.id !== dishId);
        } else {
            const target = items.find((entry) => entry.id === dishId);
            if (target) target.qty = Math.min(20, nextQty);
        }
        saveOrderItems(items);
        updateOrderBadge();
        renderOrderDrawer();
        syncAttachedOrderBox();
    }

    function bindOrderTrayEvents() {
        document.querySelectorAll("[data-open-order]").forEach((btn) => {
            btn.addEventListener("click", openOrderDrawer);
        });

        document.addEventListener("click", function (event) {
            const addBtn = event.target.closest("[data-dish-id]");
            if (addBtn) {
                const dishId = addBtn.getAttribute("data-dish-id");
                if (addDishToOrder(dishId)) {
                    if (!addBtn.dataset.originalLabel) {
                        addBtn.dataset.originalLabel = addBtn.textContent;
                    }
                    if (addBtn.dataset.resetTimer) {
                        window.clearTimeout(Number(addBtn.dataset.resetTimer));
                    }
                    addBtn.textContent = "Added";
                    const timerId = window.setTimeout(function () {
                        addBtn.textContent = addBtn.dataset.originalLabel || "Order Now";
                        delete addBtn.dataset.resetTimer;
                    }, 900);
                    addBtn.dataset.resetTimer = String(timerId);
                }
                return;
            }

            if (event.target.closest("#toastOpenOrderBtn")) {
                openOrderDrawer();
                return;
            }

            if (event.target.closest("#clearOrderBtn")) {
                saveOrderItems([]);
                updateOrderBadge();
                renderOrderDrawer();
                syncAttachedOrderBox();
                return;
            }

            if (event.target.closest("#placeQuickOrderBtn")) {
                const { items, subtotal } = getOrderSummary();
                if (items.length === 0) return;

                const ref = generateRef("FFO");
                saveOrderItems([]);
                updateOrderBadge();
                renderOrderDrawer();
                syncAttachedOrderBox();

                const alertBox = document.getElementById("orderDrawerAlert");
                if (alertBox) {
                    alertBox.className = "alert alert-success mb-3";
                    alertBox.textContent = `Order ${ref} confirmed (${formatCurrency(subtotal)}). Our kitchen has received your request.`;
                }
            }
        });
    }

    function initScrollToTop() {
        const scrollTopBtn = document.getElementById("scrollTopBtn");
        if (!scrollTopBtn) return;

        function toggleButton() {
            const y = window.scrollY || document.documentElement.scrollTop || 0;
            scrollTopBtn.style.display = y > 80 ? "flex" : "none";
        }

        window.addEventListener("scroll", toggleButton, { passive: true });
        toggleButton();

        scrollTopBtn.addEventListener("click", function () {
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    function initActiveNav() {
        const currentPage = getCurrentPageName();
        document.querySelectorAll(".navbar-nav .nav-link").forEach((link) => {
            const rawHref = link.getAttribute("href") || "";
            const linkFile = rawHref.split("?")[0].split("#")[0].split("/").pop().toLowerCase() || "index.html";
            if (linkFile === currentPage) {
                link.classList.add("active");
                link.setAttribute("aria-current", "page");
            }
        });
    }

    function initMenuCatalog() {
        const grid = document.getElementById("menuCatalog");
        const searchInput = document.getElementById("menuSearchInput");
        const filterBtns = document.querySelectorAll(".menu-filter-btn[data-category]");
        if (!grid) return;

        let activeCategory = "All";

        function renderCatalog() {
            const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
            const filtered = MENU_ITEMS.filter((item) => {
                const matchesCategory =
                    activeCategory === "All" ||
                    (activeCategory === "Chef's Pick" ? item.chefPick : item.category === activeCategory);
                if (!matchesCategory) return false;
                if (!query) return true;
                return (
                    item.name.toLowerCase().includes(query) ||
                    item.description.toLowerCase().includes(query) ||
                    item.category.toLowerCase().includes(query) ||
                    "pure veg".includes(query) ||
                    "vegetarian".includes(query)
                );
            });

            grid.innerHTML = "";

            if (filtered.length === 0) {
                const emptyCol = document.createElement("div");
                emptyCol.className = "col-12";
                const box = document.createElement("div");
                box.className = "neu-inset-box p-4 text-center";
                const msg = document.createElement("p");
                msg.className = "mb-2 text-muted";
                msg.textContent = "No dishes matched your filter.";
                const resetBtn = document.createElement("button");
                resetBtn.type = "button";
                resetBtn.className = "btn btn-sm btn-outline-dark";
                resetBtn.textContent = "Reset Filters";
                resetBtn.addEventListener("click", function () {
                    activeCategory = "All";
                    if (searchInput) searchInput.value = "";
                    filterBtns.forEach((btn) => {
                        const isAll = btn.getAttribute("data-category") === "All";
                        btn.classList.toggle("active", isAll);
                        btn.setAttribute("aria-pressed", String(isAll));
                    });
                    renderCatalog();
                });
                box.append(msg, resetBtn);
                emptyCol.appendChild(box);
                grid.appendChild(emptyCol);
                return;
            }

            filtered.forEach((item) => {
                const col = document.createElement("div");
                col.className = "col-md-6 col-lg-4";

                const card = document.createElement("div");
                card.className = "card h-100 neu-card neu-card-interactive p-3";

                const cardBody = document.createElement("div");
                cardBody.className = "card-body p-1 d-flex flex-column";

                if (item.image) {
                    const wrap = document.createElement("div");
                    wrap.className = "img-load-wrap menu-img-wrap mb-3";

                    const overlay = document.createElement("div");
                    overlay.className = "img-loader-overlay";
                    overlay.setAttribute("aria-hidden", "true");
                    overlay.innerHTML = '<span class="flaflo-loader-badge"><i class="fa-solid fa-utensils"></i> FlaFlo</span>';

                    const thumb = document.createElement("img");
                    thumb.src = item.image;
                    thumb.alt = item.name;
                    thumb.decoding = "async";
                    thumb.className = "menu-card-img";

                    wrap.append(overlay, thumb);
                    bindImageLoader(thumb, wrap);
                    cardBody.appendChild(wrap);
                }

                const headerRow = document.createElement("div");
                headerRow.className = "d-flex justify-content-between align-items-start gap-2 mb-2";

                const title = document.createElement("h5");
                title.className = "card-title mb-0";
                title.textContent = item.name;

                const price = document.createElement("span");
                price.className = "fw-bold text-nowrap";
                price.textContent = formatCurrency(item.price);

                headerRow.append(title, price);

                const tagsRow = document.createElement("div");
                tagsRow.className = "d-flex flex-wrap gap-1 mb-2";

                const catTag = document.createElement("span");
                catTag.className = "dish-tag";
                catTag.textContent = item.category;
                tagsRow.appendChild(catTag);

                if (item.vegetarian) {
                    const vegTag = document.createElement("span");
                    vegTag.className = "dish-tag diet-veg";
                    vegTag.textContent = "Pure Veg";
                    tagsRow.appendChild(vegTag);
                }
                if (item.chefPick) {
                    const chefTag = document.createElement("span");
                    chefTag.className = "dish-tag diet-chef";
                    chefTag.textContent = "Chef's Pick";
                    tagsRow.appendChild(chefTag);
                }

                const desc = document.createElement("p");
                desc.className = "card-text small text-muted flex-grow-1 mb-3";
                desc.textContent = item.description;

                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "btn btn-neu-primary btn-sm w-100";
                btn.setAttribute("data-dish-id", item.id);
                btn.textContent = "Add to Order";

                cardBody.append(headerRow, tagsRow, desc, btn);
                card.appendChild(cardBody);
                col.appendChild(card);
                grid.appendChild(col);
            });
        }

        filterBtns.forEach((btn) => {
            btn.addEventListener("click", function () {
                activeCategory = btn.getAttribute("data-category") || "All";
                filterBtns.forEach((other) => {
                    const active = other === btn;
                    other.classList.toggle("active", active);
                    other.setAttribute("aria-pressed", String(active));
                });
                renderCatalog();
            });
        });

        if (searchInput) {
            searchInput.addEventListener("input", renderCatalog);
        }

        renderCatalog();
    }

    function bindImageLoader(img, wrap) {
        if (!img || !wrap) return;

        function markLoaded() {
            if (img.naturalWidth > 0) {
                wrap.classList.remove("is-loading", "is-error");
                wrap.classList.add("is-loaded");
            }
        }

        function markError() {
            if (!wrap.classList.contains("is-loaded")) {
                wrap.classList.remove("is-loading");
                wrap.classList.add("is-error");
            }
        }

        if (img.complete) {
            if (img.naturalWidth > 0) {
                markLoaded();
            } else {
                markError();
            }
        } else {
            wrap.classList.remove("is-loaded", "is-error");
            wrap.classList.add("is-loading");
        }

        img.addEventListener("load", markLoaded);
        img.addEventListener("error", markError);
    }

    function initImageLoaders() {
        document.querySelectorAll(".img-load-wrap").forEach((wrap) => {
            const img = wrap.querySelector("img");
            if (img) bindImageLoader(img, wrap);
        });
    }

    function initMediaFallbackNotes() {
        function monitorMedia(mediaId, statusId, pendingText) {
            const media = document.getElementById(mediaId);
            const status = document.getElementById(statusId);
            if (!media || !status) return;

            function markUnavailable() {
                status.textContent = pendingText;
                status.classList.remove("d-none");
            }

            function markReady() {
                status.classList.add("d-none");
            }

            media.addEventListener("canplay", markReady);
            media.addEventListener("loadedmetadata", markReady);
            media.addEventListener("error", markUnavailable);
            media.querySelectorAll("source").forEach((src) => {
                src.addEventListener("error", markUnavailable);
            });

            if (media.error || media.networkState === window.HTMLMediaElement.NETWORK_NO_SOURCE) {
                markUnavailable();
            }
        }

        monitorMedia(
            "ambianceAudio",
            "audioStatusNote",
            "Audio file not yet added (expected at audio/background.mp3)."
        );
        monitorMedia(
            "promoVideo",
            "videoStatusNote",
            "Video file not yet added (expected at video/promo.mp4)."
        );

        const audioEl = document.getElementById("ambianceAudio");
        const widgetEl = document.getElementById("soundWidget");
        const spectrumCanvas = document.getElementById("audioSpectrum");
        const widgetLabel = document.getElementById("soundWidgetLabel");
        const trackMeta = document.getElementById("audioTrackMeta");
        const trackBadge = document.getElementById("audioTrackBadge");

        if (audioEl && widgetEl) {
            const ctx = spectrumCanvas ? spectrumCanvas.getContext("2d") : null;
            const SIZE = 392;
            let audioContext = null;
            let analyser = null;
            let freqData = null;
            let hovered = false;
            let rafId = null;

            function formatDuration(sec) {
                if (!Number.isFinite(sec) || sec <= 0) return "";
                const mins = Math.floor(sec / 60);
                const rem = Math.floor(sec % 60);
                return `${mins}:${String(rem).padStart(2, "0")}`;
            }

            function setupAnalyser() {
                if (audioContext || window.location.protocol === "file:") return;
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                try {
                    audioContext = new AudioCtx();
                    analyser = audioContext.createAnalyser();
                    analyser.fftSize = 256;
                    const source = audioContext.createMediaElementSource(audioEl);
                    source.connect(analyser);
                    analyser.connect(audioContext.destination);
                    freqData = new Uint8Array(analyser.frequencyBinCount);
                } catch (err) {
                    audioContext = null;
                    analyser = null;
                    freqData = null;
                }
            }

            function isAudioPlaying() {
                return !audioEl.paused && !audioEl.ended;
            }

            function drawSpectrumFrame(timestamp) {
                if (!ctx) return;
                ctx.clearRect(0, 0, SIZE, SIZE);

                const playing = isAudioPlaying();
                if (playing && analyser && freqData) {
                    analyser.getByteFrequencyData(freqData);
                }

                const count = 72;
                const center = SIZE / 2;
                const inner = 160;
                const t = (timestamp || 0) * 0.004;

                for (let i = 0; i < count; i++) {
                    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
                    let energy = 0;
                    if (playing && freqData) {
                        energy = freqData[i % freqData.length] / 255;
                    } else if (playing) {
                        energy = 0.25 + 0.25 * Math.sin(t + i * 0.4);
                    }

                    const idleMotion = hovered ? 4.5 + Math.sin(t + i * 0.35) * 2 : 1.5;
                    const barLength = 4 + energy * 24 + idleMotion;
                    const outer = inner + barLength;

                    ctx.beginPath();
                    ctx.moveTo(center + Math.cos(angle) * inner, center + Math.sin(angle) * inner);
                    ctx.lineTo(center + Math.cos(angle) * outer, center + Math.sin(angle) * outer);
                    ctx.strokeStyle = `rgba(212, 175, 55, ${0.55 + energy * 0.45})`;
                    ctx.lineWidth = 2.6;
                    ctx.lineCap = "round";
                    ctx.stroke();
                }

                if (playing || hovered) {
                    rafId = window.requestAnimationFrame(drawSpectrumFrame);
                } else {
                    rafId = null;
                }
            }

            function ensureSpectrumLoop() {
                if (!rafId) {
                    rafId = window.requestAnimationFrame(drawSpectrumFrame);
                }
            }

            function syncAudioShowcase() {
                const playing = isAudioPlaying();
                const dur = formatDuration(audioEl.duration);

                widgetEl.classList.toggle("playing", playing);
                widgetEl.setAttribute("aria-pressed", String(playing));

                if (widgetLabel) {
                    widgetLabel.textContent = playing ? "NOW PLAYING" : "PLAY SOUNDTRACK";
                }
                if (trackBadge) {
                    trackBadge.textContent = playing ? "Now Playing" : "Featured Audio";
                }
                if (trackMeta) {
                    const stateText = playing ? "Playing" : "Ready";
                    trackMeta.textContent = dur
                        ? `Classical Dining Ensemble · ${dur} · ${stateText}`
                        : `Classical Dining Ensemble · ${stateText}`;
                }

                if (playing || hovered) {
                    ensureSpectrumLoop();
                } else {
                    drawSpectrumFrame(0);
                }
            }

            async function toggleSoundWidget() {
                if (!isAudioPlaying()) {
                    setupAnalyser();
                    if (audioContext && audioContext.state === "suspended") {
                        try {
                            await audioContext.resume();
                        } catch (err) {
                            // Continue with standard audio playback if resume is blocked
                        }
                    }
                    try {
                        await audioEl.play();
                    } catch (err) {
                        if (widgetLabel) widgetLabel.textContent = "TAP TO PLAY";
                    }
                } else {
                    audioEl.pause();
                }
                syncAudioShowcase();
            }

            widgetEl.addEventListener("click", toggleSoundWidget);
            widgetEl.addEventListener("keydown", function (event) {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    toggleSoundWidget();
                }
            });

            widgetEl.addEventListener("mouseenter", function () {
                hovered = true;
                ensureSpectrumLoop();
            });
            widgetEl.addEventListener("mouseleave", function () {
                hovered = false;
                widgetEl.style.transform = "perspective(700px) rotateX(0deg) rotateY(0deg) scale(1)";
            });
            widgetEl.addEventListener("mousemove", function (event) {
                const rect = widgetEl.getBoundingClientRect();
                const x = (event.clientX - rect.left) / rect.width - 0.5;
                const y = (event.clientY - rect.top) / rect.height - 0.5;
                widgetEl.style.transform = `perspective(700px) rotateX(${-y * 10}deg) rotateY(${x * 10}deg) scale(1.04)`;
            });

            audioEl.addEventListener("play", function () {
                setupAnalyser();
                if (audioContext && audioContext.state === "suspended") {
                    audioContext.resume().catch(function () {});
                }
                syncAudioShowcase();
            });
            audioEl.addEventListener("loadedmetadata", syncAudioShowcase);
            audioEl.addEventListener("pause", syncAudioShowcase);
            audioEl.addEventListener("ended", syncAudioShowcase);

            syncAudioShowcase();
        }
    }

    function initSpaceTour() {
        const stage = document.getElementById("space3dStage");
        const room = document.getElementById("space3dRoom");
        const zoneImg = document.getElementById("spaceZoneImg");
        const zoneWrap = document.getElementById("spacePhotoWrap");
        const zoneTitle = document.getElementById("spaceZoneTitle");
        const zoneSeating = document.getElementById("spaceZoneSeating");
        const zoneSeats = document.getElementById("spaceZoneSeats");
        const zoneDesc = document.getElementById("spaceZoneDesc");
        const zoneHighlight = document.getElementById("spaceZoneHighlight");
        const bookBtn = document.getElementById("bookSpaceZoneBtn");
        const topBtn = document.getElementById("spaceTopViewBtn");
        const resetBtn = document.getElementById("spaceResetViewBtn");
        if (!stage || !room) return;

        const SPACES = {
            "main-hall": {
                title: "Main Dining Hall",
                seating: "indoor",
                seatingLabel: "Indoor",
                seats: "48 Seats",
                image: "images/space-main-hall.jpg",
                desc: "Spacious central dining room with warm chandeliers, velvet booth seating, and attentive table service.",
                highlight: "Best for: Family dinners & group meals"
            },
            window: {
                title: "Window Seating",
                seating: "indoor",
                seatingLabel: "Indoor",
                seats: "18 Seats",
                image: "images/space-window.jpg",
                desc: "Sunlit floor-to-ceiling glass frontage overlooking the streetscape — bright during lunch and glowing at dusk.",
                highlight: "Best for: Lunch dates & natural-light dining"
            },
            lounge: {
                title: "Jazz & Lounge Corner",
                seating: "indoor",
                seatingLabel: "Indoor",
                seats: "16 Seats",
                image: "images/space-lounge.jpg",
                desc: "Intimate wood-and-gold booth seating positioned beside the acoustic corner for evening tasting menus.",
                highlight: "Best for: Friday Live Jazz & chef's tasting"
            },
            patio: {
                title: "Outdoor Garden Patio",
                seating: "outdoor",
                seatingLabel: "Outdoor Patio",
                seats: "24 Seats",
                image: "images/space-patio.jpg",
                desc: "Breezy open-air terrace shaded by canvas canopies with waterfront horizon views and warm evening lights.",
                highlight: "Best for: Sunset dining & breezy evenings"
            }
        };

        let rotX = 54;
        let rotZ = -32;
        let dragging = false;
        let startX = 0;
        let startY = 0;

        function applyTransform() {
            let scaleRule = "";
            if (window.innerWidth <= 360) {
                scaleRule = " scale(0.75)";
            } else if (window.innerWidth <= 576) {
                scaleRule = " scale(0.84)";
            }
            room.style.transform = `rotateX(${rotX}deg) rotateZ(${rotZ}deg)${scaleRule}`;
        }

        function selectZone(zoneKey) {
            const info = SPACES[zoneKey];
            if (!info) return;

            document.querySelectorAll("[data-space-zone]").forEach((el) => {
                const active = el.getAttribute("data-space-zone") === zoneKey;
                el.classList.toggle("active", active);
                el.setAttribute("aria-pressed", String(active));
            });

            if (zoneTitle) zoneTitle.textContent = info.title;
            if (zoneSeating) {
                zoneSeating.textContent = info.seatingLabel;
                zoneSeating.className = info.seating === "outdoor" ? "dish-tag diet-veg" : "dish-tag diet-chef";
            }
            if (zoneSeats) zoneSeats.textContent = info.seats;
            if (zoneDesc) zoneDesc.textContent = info.desc;
            if (zoneHighlight) zoneHighlight.textContent = info.highlight;
            if (bookBtn) {
                bookBtn.href = `reservation.html?seating=${encodeURIComponent(info.seating)}`;
            }

            if (zoneImg && zoneWrap && zoneImg.getAttribute("src") !== info.image) {
                zoneWrap.classList.remove("is-loaded", "is-error");
                zoneWrap.classList.add("is-loading");
                zoneImg.alt = info.title;
                zoneImg.src = info.image;
                if (zoneImg.complete && zoneImg.naturalWidth > 0) {
                    zoneWrap.classList.remove("is-loading");
                    zoneWrap.classList.add("is-loaded");
                }
            }
        }

        document.querySelectorAll("[data-space-zone]").forEach((btn) => {
            btn.addEventListener("click", function () {
                selectZone(btn.getAttribute("data-space-zone"));
            });
        });

        stage.addEventListener("pointerdown", function (event) {
            if (event.target.closest("button")) return;
            dragging = true;
            startX = event.clientX;
            startY = event.clientY;
            stage.classList.add("is-dragging");
            if (stage.setPointerCapture) {
                try {
                    stage.setPointerCapture(event.pointerId);
                } catch (err) {
                    // Ignore capture errors on synthetic pointers
                }
            }
        });

        window.addEventListener("pointermove", function (event) {
            if (!dragging) return;
            const dx = event.clientX - startX;
            const dy = event.clientY - startY;
            startX = event.clientX;
            startY = event.clientY;
            rotZ = Math.max(-75, Math.min(25, rotZ + dx * 0.35));
            rotX = Math.max(12, Math.min(72, rotX - dy * 0.35));
            applyTransform();
        });

        function stopDrag() {
            if (!dragging) return;
            dragging = false;
            stage.classList.remove("is-dragging");
        }
        window.addEventListener("pointerup", stopDrag);
        window.addEventListener("pointercancel", stopDrag);

        if (topBtn) {
            topBtn.addEventListener("click", function () {
                rotX = 0;
                rotZ = 0;
                applyTransform();
            });
        }

        if (resetBtn) {
            resetBtn.addEventListener("click", function () {
                rotX = 54;
                rotZ = -32;
                applyTransform();
            });
        }

        window.addEventListener("resize", applyTransform, { passive: true });
        applyTransform();
    }

    function initContactForm() {
        const contactForm = document.getElementById("contactForm");
        const successBox = document.getElementById("contactSuccess");
        if (!contactForm) return;

        contactForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const nameInput = document.getElementById("contactName");
            const emailInput = document.getElementById("contactEmail");
            const subjectInput = document.getElementById("contactSubject");
            const messageInput = document.getElementById("contactMessage");

            if (nameInput) {
                nameInput.setCustomValidity(nameInput.value.trim().length < 2 ? "Please enter your name." : "");
            }
            if (subjectInput) {
                subjectInput.setCustomValidity(subjectInput.value.trim().length < 3 ? "Please enter a subject." : "");
            }
            if (messageInput) {
                messageInput.setCustomValidity(messageInput.value.trim().length < 10 ? "Please enter at least 10 characters." : "");
            }

            if (!contactForm.checkValidity()) {
                event.stopPropagation();
                contactForm.classList.add("was-validated");
                return;
            }

            const ref = generateRef("FFM");
            const replyEmail = emailInput.value.trim();
            const inquiries = readStorage(STORAGE_KEYS.inquiries, []);
            inquiries.unshift({
                ref,
                name: nameInput.value.trim(),
                email: replyEmail,
                subject: subjectInput.value.trim(),
                message: messageInput.value.trim(),
                createdAt: new Date().toISOString()
            });
            writeStorage(STORAGE_KEYS.inquiries, inquiries.slice(0, 10));

            contactForm.reset();
            contactForm.classList.remove("was-validated");

            if (successBox) {
                successBox.classList.remove("d-none");
                successBox.textContent = `Message ${ref} received. Thank you for reaching out—we will reply to ${replyEmail || "your email"} shortly.`;
            }
        });

        contactForm.addEventListener("reset", function () {
            contactForm.classList.remove("was-validated");
            contactForm.querySelectorAll("input, textarea").forEach((el) => el.setCustomValidity(""));
        });
    }

    function syncAttachedOrderBox() {
        const box = document.getElementById("attachedOrderBox");
        const listEl = document.getElementById("attachedOrderSummary");
        if (!box || !listEl) return;

        const { items, subtotal } = getOrderSummary();
        if (items.length === 0) {
            box.classList.add("d-none");
            listEl.textContent = "";
            return;
        }

        box.classList.remove("d-none");
        const names = items.map((i) => `${i.qty}x ${i.name}`).join(", ");
        listEl.textContent = `${names} (${formatCurrency(subtotal)})`;
    }

    function renderSavedReservations() {
        const section = document.getElementById("savedReservationsSection");
        const list = document.getElementById("savedReservationsList");
        if (!section || !list) return;

        const bookings = readStorage(STORAGE_KEYS.reservations, []);
        list.innerHTML = "";

        if (!Array.isArray(bookings) || bookings.length === 0) {
            section.classList.add("d-none");
            return;
        }

        section.classList.remove("d-none");

        bookings.forEach((booking) => {
            const col = document.createElement("div");
            col.className = "col-md-6";

            const card = document.createElement("div");
            card.className = "neu-card p-3 h-100 d-flex flex-column justify-content-between";

            const top = document.createElement("div");
            const header = document.createElement("div");
            header.className = "d-flex justify-content-between align-items-center mb-2";

            const refBadge = document.createElement("span");
            refBadge.className = "badge text-bg-dark";
            refBadge.textContent = booking.ref;

            const seatText = document.createElement("small");
            seatText.className = "text-muted text-capitalize";
            seatText.textContent = booking.seating === "outdoor" ? "Outdoor Patio" : "Indoor";

            header.append(refBadge, seatText);

            const details = document.createElement("p");
            details.className = "mb-1 fw-semibold";
            details.textContent = `${booking.resDate} at ${booking.resTime} · ${booking.guests} guest${Number(booking.guests) === 1 ? "" : "s"}`;

            const guestLine = document.createElement("p");
            guestLine.className = "small text-muted mb-1";
            guestLine.textContent = `${booking.fullName} (${booking.phone})`;

            top.append(header, details, guestLine);

            if (booking.orderSummary) {
                const orderLine = document.createElement("p");
                orderLine.className = "small mb-2";
                orderLine.textContent = `Pre-order: ${booking.orderSummary}`;
                top.appendChild(orderLine);
            }

            const cancelBtn = document.createElement("button");
            cancelBtn.type = "button";
            cancelBtn.className = "btn btn-sm btn-outline-danger mt-2 align-self-start";
            cancelBtn.textContent = "Cancel Booking";
            cancelBtn.addEventListener("click", function () {
                const updated = readStorage(STORAGE_KEYS.reservations, []).filter((b) => b.ref !== booking.ref);
                writeStorage(STORAGE_KEYS.reservations, updated);
                renderSavedReservations();
            });

            card.append(top, cancelBtn);
            col.appendChild(card);
            list.appendChild(col);
        });
    }

    function validateServiceWindow(dateStr, timeStr) {
        const dt = parseLocalDate(dateStr);
        if (!dt) return "Please select a valid reservation date.";

        const today = new Date();
        const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        if (dt < todayStart) {
            return "Reservation date cannot be in the past.";
        }

        const day = dt.getDay(); // 0 = Sun, 5 = Fri, 6 = Sat
        if (day === 0) {
            return "We are closed on Sundays for private events. Please choose Monday–Saturday.";
        }

        const mins = timeToMinutes(timeStr);
        if (mins === null) {
            return "Please select a reservation time.";
        }

        if (dt.getTime() === todayStart.getTime()) {
            const nowMins = today.getHours() * 60 + today.getMinutes();
            if (mins <= nowMins) {
                return "Please choose a future time for today's reservation.";
            }
        }

        const isWeekend = day === 5 || day === 6;
        const lunchStart = isWeekend ? 12 * 60 : 11 * 60;
        const lunchEnd = isWeekend ? 16 * 60 : 15 * 60;
        const dinnerStart = 18 * 60;
        const dinnerEnd = day === 6 ? 23 * 60 + 59 : day === 5 ? 23 * 60 + 30 : 22 * 60;

        const inLunch = mins >= lunchStart && mins <= lunchEnd;
        const inDinner = mins >= dinnerStart && mins <= dinnerEnd;

        if (!inLunch && !inDinner) {
            if (day === 5) return "Friday hours are 12:00 PM–4:00 PM (Lunch) and 6:00 PM–11:30 PM (Dinner).";
            if (day === 6) return "Saturday hours are 12:00 PM–4:00 PM (Lunch) and 6:00 PM–12:00 AM (Dinner).";
            return "Monday–Thursday hours are 11:00 AM–3:00 PM (Lunch) and 6:00 PM–10:00 PM (Dinner).";
        }

        return "";
    }

    function initReservationForm() {
        const reserveForm = document.getElementById("reservationForm");
        if (!reserveForm) return;

        const fullNameInput = document.getElementById("fullName");
        const phoneInput = document.getElementById("phone");
        const emailInput = document.getElementById("email");
        const passwordInput = document.getElementById("password");
        const resDateInput = document.getElementById("resDate");
        const resTimeInput = document.getElementById("resTime");
        const guestsInput = document.getElementById("guests");
        const occasionInput = document.getElementById("occasion");
        const specialReqInput = document.getElementById("specialReq");
        const includeOrderCheck = document.getElementById("includeOrderCheck");
        const confirmBox = document.getElementById("reservationConfirmation");
        const dateFeedback = document.getElementById("resDateFeedback");
        const timeFeedback = document.getElementById("resTimeFeedback");

        if (resDateInput) {
            const todayStr = formatLocalDate(new Date());
            resDateInput.min = todayStr;
            if (!resDateInput.value || resDateInput.value < todayStr) {
                resDateInput.value = todayStr;
            }
        }

        const seatingParam = new URLSearchParams(window.location.search).get("seating");
        if (seatingParam === "outdoor" || seatingParam === "indoor") {
            const seatingRadio = document.getElementById(seatingParam);
            if (seatingRadio) seatingRadio.checked = true;
        }

        const savedGuest = readStorage(STORAGE_KEYS.guest, null);
        const autofillBanner = document.getElementById("guestAutofillBanner");
        const autofillBtn = document.getElementById("guestAutofillBtn");
        const autofillName = document.getElementById("guestAutofillName");

        if (savedGuest && autofillBanner && autofillBtn) {
            autofillBanner.classList.remove("d-none");
            if (autofillName) autofillName.textContent = savedGuest.fullName;
            autofillBtn.addEventListener("click", function () {
                if (fullNameInput) fullNameInput.value = savedGuest.fullName || "";
                if (phoneInput) phoneInput.value = savedGuest.phone || "";
                if (emailInput) emailInput.value = savedGuest.email || "";
            });
        }

        if (phoneInput) {
            phoneInput.addEventListener("blur", function () {
                phoneInput.value = formatPhoneDigits(phoneInput.value);
            });
        }

        function runCustomValidation() {
            if (fullNameInput) {
                fullNameInput.setCustomValidity(
                    fullNameInput.value.trim().length < 3 ? "Please enter at least 3 characters." : ""
                );
            }

            if (phoneInput) {
                phoneInput.value = formatPhoneDigits(phoneInput.value);
            }

            if (passwordInput) {
                const pwd = passwordInput.value;
                passwordInput.setCustomValidity(
                    pwd.length > 0 && pwd.length < 6 ? "Optional password must be at least 6 characters." : ""
                );
            }

            if (resDateInput && resTimeInput) {
                const dt = parseLocalDate(resDateInput.value);
                if (dt && dt.getDay() === 0) {
                    const msg = "Closed on Sundays for private events. Please choose Monday–Saturday.";
                    resDateInput.setCustomValidity(msg);
                    if (dateFeedback) dateFeedback.textContent = msg;
                } else {
                    resDateInput.setCustomValidity("");
                    if (dateFeedback) dateFeedback.textContent = "Please select a valid upcoming date (Monday–Saturday).";
                }

                const timeMsg = dt && dt.getDay() === 0 ? "" : validateServiceWindow(resDateInput.value, resTimeInput.value);
                if (timeMsg && (!dt || dt.getDay() !== 0)) {
                    resTimeInput.setCustomValidity(timeMsg);
                    if (timeFeedback) timeFeedback.textContent = timeMsg;
                } else {
                    resTimeInput.setCustomValidity("");
                    if (timeFeedback) timeFeedback.textContent = "Please choose a time within our dining hours.";
                }
            }
        }

        [fullNameInput, phoneInput, passwordInput, resDateInput, resTimeInput].forEach((el) => {
            if (!el) return;
            el.addEventListener("input", function () {
                if (reserveForm.classList.contains("was-validated")) {
                    runCustomValidation();
                }
            });
        });

        syncAttachedOrderBox();
        renderSavedReservations();

        reserveForm.addEventListener("submit", function (event) {
            event.preventDefault();
            runCustomValidation();

            if (!reserveForm.checkValidity()) {
                event.stopPropagation();
                reserveForm.classList.add("was-validated");
                return;
            }

            const seatingChecked = reserveForm.querySelector('input[name="seating"]:checked');
            const seating = seatingChecked ? seatingChecked.value : "indoor";
            const includeOrder = Boolean(includeOrderCheck && includeOrderCheck.checked);
            const orderInfo = getOrderSummary();
            const hasAttachedOrder = includeOrder && orderInfo.items.length > 0;
            const orderSummaryText = hasAttachedOrder
                ? orderInfo.items.map((i) => `${i.qty}x ${i.name}`).join(", ") + ` (${formatCurrency(orderInfo.subtotal)})`
                : "";

            const booking = {
                ref: generateRef("FF"),
                fullName: fullNameInput ? fullNameInput.value.trim() : "",
                phone: phoneInput ? phoneInput.value.trim() : "",
                email: emailInput ? emailInput.value.trim() : "",
                resDate: resDateInput ? resDateInput.value : "",
                resTime: resTimeInput ? resTimeInput.value : "",
                guests: guestsInput ? guestsInput.value : "2",
                seating,
                occasion: occasionInput ? occasionInput.value : "",
                specialReq: specialReqInput ? specialReqInput.value.trim() : "",
                orderSummary: orderSummaryText,
                createdAt: new Date().toISOString()
            };

            const existingBookings = readStorage(STORAGE_KEYS.reservations, []);
            existingBookings.unshift(booking);
            writeStorage(STORAGE_KEYS.reservations, existingBookings.slice(0, 10));

            if (passwordInput && passwordInput.value.length >= 6) {
                writeStorage(STORAGE_KEYS.guest, {
                    fullName: booking.fullName,
                    phone: booking.phone,
                    email: booking.email,
                    passDigest: simpleHash(passwordInput.value)
                });
            }

            if (hasAttachedOrder) {
                saveOrderItems([]);
                updateOrderBadge();
                syncAttachedOrderBox();
            }

            reserveForm.reset();
            reserveForm.classList.remove("was-validated");
            if (resDateInput) resDateInput.value = formatLocalDate(new Date());
            if (guestsInput) guestsInput.value = "2";

            if (confirmBox) {
                confirmBox.classList.remove("d-none");
                confirmBox.innerHTML = "";

                const heading = document.createElement("strong");
                heading.textContent = `Reservation Confirmed (${booking.ref})`;

                const line = document.createElement("div");
                line.className = "mt-1";
                line.textContent = `${booking.fullName} — Table for ${booking.guests} on ${booking.resDate} at ${booking.resTime} (${booking.seating === "outdoor" ? "Outdoor Patio" : "Indoor"}).`;

                confirmBox.append(heading, line);
                if (booking.orderSummary) {
                    const orderNote = document.createElement("div");
                    orderNote.className = "small mt-1";
                    orderNote.textContent = `Attached pre-order: ${booking.orderSummary}`;
                    confirmBox.appendChild(orderNote);
                }
                confirmBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }

            renderSavedReservations();
        });

        reserveForm.addEventListener("reset", function () {
            reserveForm.classList.remove("was-validated");
            reserveForm.querySelectorAll("input, select, textarea").forEach((el) => {
                el.setCustomValidity("");
            });
            window.setTimeout(function () {
                if (resDateInput) resDateInput.value = formatLocalDate(new Date());
            }, 0);
        });
    }

    document.addEventListener("DOMContentLoaded", function () {
        ensureSharedOverlayUI();
        updateOrderBadge();
        bindOrderTrayEvents();
        initScrollToTop();
        initActiveNav();
        initImageLoaders();
        initMenuCatalog();
        initMediaFallbackNotes();
        initSpaceTour();
        initContactForm();
        initReservationForm();
    });
})();
