import db from './state.js';

const TRANSLATIONS = {
    es: {
        nav_shop: "Colección",
        nav_lookbook: "Lookbook",
        nav_admin: "Admin",
        hero_phrase: "DOMINA LA NOCHE",
        hero_btn: "Explorar Colección",
        shop_title: "Drops de Luna",
        cart_title: "Tu Selección",
        cart_total: "Inversión Total",
        cart_checkout: "Finalizar Orden",
        login_title: "CÍRCULO LUNACITY",
        login_desc: "Únete a la élite del streetwear.",
        close: "Volver",
        footer_desc: "Estética nocturna. Calidad superior.",
        footer_news_title: "Únete al Drop",
        footer_social: "Comunidad",
        stock_limited: "STOCK LIMITADO",
        add_to_cart: "Añadir a Bolsa",
        out_of_stock: "AGOTADO"
    },
    en: {
        nav_shop: "Shop",
        nav_lookbook: "Lookbook",
        nav_admin: "Admin",
        hero_phrase: "SEIZE THE NIGHT",
        hero_btn: "Explore Collection",
        shop_title: "Moon Drops",
        cart_title: "Your Cart",
        cart_total: "Total Investment",
        cart_checkout: "Checkout Now",
        login_title: "LUNACITY CIRCLE",
        login_desc: "Join the streetwear elite.",
        close: "Close",
        footer_desc: "Nocturnal aesthetic. Superior quality.",
        footer_news_title: "Join the Drop",
        footer_social: "Follow",
        stock_limited: "LIMITED STOCK",
        add_to_cart: "Add to Bag",
        out_of_stock: "SOLD OUT"
    }
};

let currentLang = 'es';

export function showNotification(message) {
    const notif = document.getElementById('notification');
    notif.innerText = message;
    notif.style.transform = 'translateY(0)';
    setTimeout(() => {
        notif.style.transform = 'translateY(100px)';
    }, 3000);
}

function updateTranslations() {
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (TRANSLATIONS[currentLang][key]) {
            el.innerText = TRANSLATIONS[currentLang][key];
        }
    });

    // Handle placeholders
    const emailInput = document.getElementById('news-email');
    if (emailInput) {
        emailInput.placeholder = currentLang === 'es' ? 'correo@ejemplo.com' : 'email@example.com';
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Language Toggle
    const langBtn = document.getElementById('lang-toggle');
    langBtn.addEventListener('click', (e) => {
        e.preventDefault();
        currentLang = currentLang === 'es' ? 'en' : 'es';
        langBtn.innerText = currentLang === 'es' ? 'ES / EN' : 'EN / ES';
        updateTranslations();
        // Trigger event for shop to re-render stock labels if needed
        document.dispatchEvent(new CustomEvent('langChanged', { detail: currentLang }));
    });

    // Cart Toggle
    const cartBtn = document.getElementById('cart-btn');
    const closeCart = document.getElementById('close-cart');
    const sideCart = document.getElementById('side-cart');
    const overlay = document.getElementById('overlay');

    const toggleCart = (show) => {
        sideCart.style.right = show ? '0' : '-400px';
        overlay.style.display = show ? 'block' : 'none';
        document.body.style.overflow = show ? 'hidden' : 'auto';
    };

    cartBtn.addEventListener('click', (e) => { e.preventDefault(); toggleCart(true); });
    closeCart.addEventListener('click', () => toggleCart(false));
    overlay.addEventListener('click', () => {
        toggleCart(false);
        document.getElementById('auth-modal').style.display = 'none';
    });

    // Auth Modal
    const userBtn = document.getElementById('user-btn');
    const authModal = document.getElementById('auth-modal');
    const closeAuth = document.getElementById('close-auth');
    const googleLogin = document.getElementById('google-login-btn');

    userBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const user = db.getCurrentUser();
        if (user) {
            alert(`Bienvenido, ${user.name}`);
        } else {
            authModal.style.display = 'flex';
            overlay.style.display = 'block';
        }
    });

    closeAuth.addEventListener('click', () => {
        authModal.style.display = 'none';
        overlay.style.display = 'none';
    });

    googleLogin.addEventListener('click', () => {
        const fakeUser = {
            name: "Streetwear Fan",
            email: "fan@lunacity.com",
            avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=user1"
        };
        db.signIn(fakeUser);
        showNotification("Sesión iniciada correctamente.");
        authModal.style.display = 'none';
        overlay.style.display = 'none';
    });

    // Newsletter
    const newsSubmit = document.getElementById('news-submit');
    newsSubmit.addEventListener('click', () => {
        const email = document.getElementById('news-email').value;
        if (email.includes('@')) {
            const list = JSON.parse(localStorage.getItem('lc_newsletter') || '[]');
            list.push(email);
            localStorage.setItem('lc_newsletter', JSON.stringify(list));
            showNotification("Te has unido al drop.");
            document.getElementById('news-email').value = '';
        }
    });

    // Smooth Scroll
    document.querySelector('a[href^="#"]').addEventListener('click', function (e) {
        e.preventDefault();
        document.querySelector(this.getAttribute('href')).scrollIntoView({
            behavior: 'smooth'
        });
    });

    updateTranslations();
});

export { currentLang };
