// Themes management & Shared Editorial UI Helpers
function initTheme() {
    const savedTheme = localStorage.getItem("psicarte_theme");
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const theme = savedTheme || (prefersDark ? "dark" : "light");
    document.documentElement.setAttribute("data-theme", theme);
    updateThemeUI(theme);

    const cachedTokens = localStorage.getItem("psicarte_custom_theme_tokens");
    if (cachedTokens) {
        applyCustomThemeTokens(cachedTokens, false);
    }
}

function parseCustomThemeTokens(tokensInput) {
    if (!tokensInput) return null;
    try {
        const parsed = typeof tokensInput === "string" ? JSON.parse(tokensInput) : tokensInput;
        if (!parsed || typeof parsed !== "object") return null;
        return {
            light: parsed.light && typeof parsed.light === "object" ? parsed.light : {},
            dark: parsed.dark && typeof parsed.dark === "object" ? parsed.dark : {},
            defaults: parsed.defaults && typeof parsed.defaults === "object" ? parsed.defaults : null
        };
    } catch (e) {
        console.error("Error parsing custom theme tokens:", e);
        return null;
    }
}

function buildThemeRuleBlock(selector, tokenMap) {
    if (!tokenMap || typeof tokenMap !== "object") return "";
    const declarations = [];
    Object.entries(tokenMap).forEach(([prop, val]) => {
        if (/^--[a-z0-9-]+$/i.test(prop) && typeof val === "string" && val.trim().length > 0 && !/[{};<>]/.test(val)) {
            declarations.push(`${prop}: ${val.trim()};`);
        }
    });
    if (declarations.length === 0) return "";
    return `${selector} {\n    ${declarations.join("\n    ")}\n}`;
}

function applyCustomThemeTokens(tokensInput, persistLocal = true) {
    const parsed = parseCustomThemeTokens(tokensInput);
    if (!parsed) return;

    let styleEl = document.getElementById("psicarte-custom-theme");
    if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = "psicarte-custom-theme";
        document.head.appendChild(styleEl);
    }

    const lightBlock = buildThemeRuleBlock(":root", parsed.light);
    const darkBlock = buildThemeRuleBlock('[data-theme="dark"]', parsed.dark);
    styleEl.textContent = [lightBlock, darkBlock].filter(Boolean).join("\n\n");

    if (persistLocal) {
        try {
            localStorage.setItem("psicarte_custom_theme_tokens", JSON.stringify(parsed));
        } catch (e) {
            console.error("No se pudo guardar cache local de tema:", e);
        }
    }
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute("data-theme");
    const newTheme = currentTheme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("psicarte_theme", newTheme);
    updateThemeUI(newTheme);
    if (typeof showToast === "function") {
        showToast(`Modo ${newTheme === 'dark' ? 'Oscuro' : 'Claro'} activado`, "info");
    }
}

function updateThemeUI(theme) {
    const themeBtn = document.getElementById("theme-toggle");
    const logoImg = document.getElementById("nav-logo");
    const footerLogo = document.getElementById("footer-logo");
    const accentLogo = document.getElementById("hero-logo");

    if (themeBtn) {
        themeBtn.innerHTML = theme === "dark"
            ? '<i class="fa-solid fa-sun"></i>'
            : '<i class="fa-solid fa-moon"></i>';
        themeBtn.setAttribute("aria-label", theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
    }

    // Mantener siempre el logo limpio y de alta fidelidad con su fondo definido
    if (logoImg) logoImg.src = "images/logo_light.png";
    if (accentLogo) accentLogo.src = "images/logo-original.webp";
    if (footerLogo) footerLogo.src = "images/logo_light.png";
}

function renderFooterYear() {
    const yearEl = document.getElementById("footer-year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();
}

function initSharedUI() {
    if (document.body.dataset.sharedUiBound === "true") return;
    document.body.dataset.sharedUiBound = "true";

    const header = document.querySelector("header");
    const menuToggle = document.getElementById("mobile-menu-toggle");

    const closeMobileMenu = () => {
        if (!header || !menuToggle) return;
        header.classList.remove("mobile-nav-open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
    };

    if (header && menuToggle) {
        menuToggle.addEventListener("click", () => {
            const isOpen = header.classList.toggle("mobile-nav-open");
            menuToggle.setAttribute("aria-expanded", String(isOpen));
            menuToggle.innerHTML = isOpen
                ? '<i class="fa-solid fa-xmark"></i>'
                : '<i class="fa-solid fa-bars"></i>';
        });

        header.querySelectorAll(".nav-links a").forEach(link => {
            link.addEventListener("click", closeMobileMenu);
        });
    }

    // Subtle header elevation on scroll
    if (header) {
        const updateHeaderScroll = () => {
            header.classList.toggle("scrolled", window.scrollY > 12);
        };
        updateHeaderScroll();
        window.addEventListener("scroll", updateHeaderScroll, { passive: true });
    }

    // Scroll-spy for single-page section links on index.html
    const navLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
    if (navLinks.length > 0 && "IntersectionObserver" in window) {
        const sections = navLinks
            .map(link => document.querySelector(link.getAttribute("href")))
            .filter(Boolean);

        if (sections.length > 0) {
            const spyObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const activeHref = `#${entry.target.id}`;
                        navLinks.forEach(link => {
                            link.classList.toggle("active", link.getAttribute("href") === activeHref);
                        });
                    }
                });
            }, { rootMargin: "-35% 0px -55% 0px" });

            sections.forEach(sec => spyObserver.observe(sec));
        }
    }

    // Subtle reveal animation respecting prefers-reduced-motion
    const revealEls = document.querySelectorAll(".reveal");
    if (revealEls.length > 0) {
        const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduceMotion || !("IntersectionObserver" in window)) {
            revealEls.forEach(el => el.classList.add("is-visible"));
        } else {
            const revealObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });

            revealEls.forEach(el => revealObserver.observe(el));
        }
    }

    // Close active modals / mobile menu on Escape or backdrop click
    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        closeMobileMenu();
        document.querySelectorAll(".modal-overlay.active").forEach(modal => {
            modal.classList.remove("active");
        });
        const popup = document.getElementById("announcement-popup");
        if (popup && popup.classList.contains("active") && typeof closePopup === "function") {
            closePopup();
        }
    });

    document.addEventListener("click", (event) => {
        const target = event.target;
        if (target instanceof HTMLElement && target.classList.contains("modal-overlay") && target.classList.contains("active")) {
            target.classList.remove("active");
        }
    });

    // Update standalone auth link on pages without full auth.js
    const standaloneAuthLink = document.getElementById("standalone-auth-link");
    if (standaloneAuthLink) {
        try {
            const userRaw = sessionStorage.getItem("psicarte_user");
            if (userRaw) {
                standaloneAuthLink.innerHTML = '<i class="fa-solid fa-user"></i> Mi Cuenta';
                standaloneAuthLink.classList.remove("btn-secondary");
                standaloneAuthLink.classList.add("btn-primary");
            }
        } catch {
            // Ignore storage errors
        }
    }
}

document.addEventListener("DOMContentLoaded", initSharedUI);
