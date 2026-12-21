// Swiper
var swiper = new Swiper(".mySwiper", {
    spaceBetween: 30,
    centeredSlides: true,
    autoplay: {
        delay: 2500,
        disableOnInteraction: false,
    },
    pagination: {
        el: ".swiper-pagination",
        clickable: true,
    },
});

// Menu Open Close
let menu = document.querySelector('.menu-icon');
let navbar = document.querySelector('.navbar');

menu.onclick = () => {
    menu.classList.toggle("move");
    navbar.classList.toggle("open-menu");
};

// Close Menu On Scroll
window.onscroll = () => {
    menu.classList.remove("move");
    navbar.classList.remove("open-menu");
};

// ScrollReveal
const animate = ScrollReveal({
    origin: 'top',
    distance: '60px',
    duration: '2500',
    delay: '400',
});

animate.reveal(".nav");
animate.reveal(".home-text", { origin: "left" });
animate.reveal(".home-img", { origin: "bottom" });
animate.reveal(".ser-box, .product-box, .team-box, .book-data", { interval: 100 });

// Storage helpers
function load(key, fallback) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return value === null ? fallback : value;
    } catch (e) {
        return fallback;
    }
}
function save(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {}
}

// Dark Mode
const themeBtn = document.querySelector('#theme-toggle');
const themeIcon = themeBtn.querySelector('i');

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeIcon.className = theme === 'dark' ? 'bx bx-sun' : 'bx bx-moon';
}

let currentTheme = localStorage.getItem('theme') ||
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
applyTheme(currentTheme);

themeBtn.onclick = () => {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(currentTheme);
    localStorage.setItem('theme', currentTheme);
};

// Products
const products = [...document.querySelectorAll('.product-box')].map(box => ({
    box,
    name: box.querySelector('h2').textContent.trim(),
    price: Number(box.querySelector('.product-info span').textContent.replace(/[^0-9.]/g, '')),
    img: box.querySelector('img').getAttribute('src'),
}));

// Panels (cart + account)
const panels = document.querySelectorAll('.cart-panel');
const cartOverlay = document.querySelector('.cart-overlay');

function openPanel(panel) {
    panels.forEach(p => p.classList.toggle('open', p === panel));
    cartOverlay.classList.add('open');
}
function closePanels() {
    panels.forEach(p => p.classList.remove('open'));
    cartOverlay.classList.remove('open');
}
cartOverlay.onclick = closePanels;
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closePanels();
});

// Cart
const cartCount = document.querySelector('.cart-count');
const cartPanel = document.querySelector('.cart-panel:not(.account-panel)');
const cartItemsEl = document.querySelector('.cart-items');
const cartTotalEl = document.querySelector('#cart-total');

let cart = load('cartItems', []);
if (!Array.isArray(cart)) cart = [];

function renderCart() {
    const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    cartCount.textContent = totalQty;
    cartTotalEl.textContent = '$' + total;

    if (!cart.length) {
        cartItemsEl.innerHTML = '<p class="cart-empty">Your cart is empty. Add a coffee from the products section.</p>';
        return;
    }

    cartItemsEl.innerHTML = cart.map((item, i) => `
        <div class="cart-item">
            <img src="${item.img}" alt="">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <span>$${item.price}</span>
            </div>
            <div class="cart-qty">
                <button data-action="minus" data-index="${i}" aria-label="Decrease quantity">-</button>
                <span>${item.qty}</span>
                <button data-action="plus" data-index="${i}" aria-label="Increase quantity">+</button>
            </div>
            <button class="cart-remove" data-action="remove" data-index="${i}" aria-label="Remove ${item.name}">
                <i class='bx bx-trash'></i>
            </button>
        </div>
    `).join('');
}

function addToCart(product) {
    const found = cart.find(item => item.name === product.name);
    if (found) {
        found.qty++;
    } else {
        cart.push({ name: product.name, price: product.price, img: product.img, qty: 1 });
    }
    save('cartItems', cart);
    renderCart();

    cartCount.classList.remove('bump');
    void cartCount.offsetWidth; // relance l'animation
    cartCount.classList.add('bump');
}

// Add to cart (bouton sac de chaque produit)
products.forEach(p => {
    const bagBtn = p.box.querySelector('.product-info .bx');
    bagBtn.setAttribute('role', 'button');
    bagBtn.setAttribute('tabindex', '0');
    bagBtn.setAttribute('aria-label', `Add ${p.name} to cart`);
    bagBtn.addEventListener('click', () => addToCart(p));
    bagBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            addToCart(p);
        }
    });
});

// Plus, minus, remove
cartItemsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const i = Number(btn.dataset.index);

    if (btn.dataset.action === 'plus') cart[i].qty++;
    if (btn.dataset.action === 'minus') cart[i].qty--;
    if (btn.dataset.action === 'remove' || cart[i].qty <= 0) cart.splice(i, 1);

    save('cartItems', cart);
    renderCart();
});

// Clear cart
document.querySelector('#cart-clear').onclick = () => {
    cart = [];
    save('cartItems', cart);
    renderCart();
};

// Open / close cart
document.querySelector('#cart-open').addEventListener('click', (e) => {
    e.preventDefault();
    openPanel(cartPanel);
});
document.querySelector('#cart-close').onclick = closePanels;

renderCart();

// Favorites
let favorites = load('favorites', []);
if (!Array.isArray(favorites)) favorites = [];
const favItemsEl = document.querySelector('.fav-items');

function renderFavorites() {
    products.forEach(p => {
        const heart = p.box.querySelector('.heart-icon');
        const on = favorites.includes(p.name);
        heart.classList.toggle('active', on);
        heart.classList.toggle('bxs-heart', on);
        heart.classList.toggle('bx-heart', !on);
        heart.setAttribute('aria-pressed', on);
    });

    const favProducts = products.filter(p => favorites.includes(p.name));
    if (!favProducts.length) {
        favItemsEl.innerHTML = '<p class="cart-empty">No favorites yet. Tap the heart on a product to save it.</p>';
        return;
    }

    favItemsEl.innerHTML = favProducts.map(p => `
        <div class="fav-item">
            <img src="${p.img}" alt="">
            <div class="cart-item-info">
                <h4>${p.name}</h4>
                <span>$${p.price}</span>
            </div>
            <button class="fav-add" data-action="add" data-name="${p.name}" aria-label="Add ${p.name} to cart">
                <i class='bx bx-shopping-bag'></i>
            </button>
            <button class="cart-remove" data-action="unfav" data-name="${p.name}" aria-label="Remove ${p.name} from favorites">
                <i class='bx bxs-heart'></i>
            </button>
        </div>
    `).join('');
}

function toggleFavorite(name) {
    favorites = favorites.includes(name)
        ? favorites.filter(n => n !== name)
        : [...favorites, name];
    save('favorites', favorites);
    renderFavorites();
}

// Coeur de chaque produit
products.forEach(p => {
    const heart = p.box.querySelector('.heart-icon');
    heart.setAttribute('role', 'button');
    heart.setAttribute('tabindex', '0');
    heart.setAttribute('aria-label', `Toggle ${p.name} in favorites`);
    heart.addEventListener('click', () => toggleFavorite(p.name));
    heart.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleFavorite(p.name);
        }
    });
});

// Boutons dans la liste des favoris
favItemsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const product = products.find(p => p.name === btn.dataset.name);
    if (!product) return;

    if (btn.dataset.action === 'add') addToCart(product);
    if (btn.dataset.action === 'unfav') toggleFavorite(product.name);
});

// Account (connexion par prénom, démo)
const accountPanel = document.querySelector('.account-panel');
const userLink = document.querySelector('#user-open');
const userInitial = userLink.querySelector('.user-initial');
const signinForm = document.querySelector('#signin-form');
const nameInput = document.querySelector('#name-input');
const welcomeEl = document.querySelector('#welcome');
const welcomeName = document.querySelector('#welcome-name');

let userName = load('userName', '');
if (typeof userName !== 'string') userName = '';

function renderUser() {
    const signed = userName !== '';
    userLink.classList.toggle('signed', signed);
    userInitial.textContent = signed ? userName.charAt(0).toUpperCase() : '';
    signinForm.hidden = signed;
    welcomeEl.hidden = !signed;
    welcomeName.textContent = userName;
}

signinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput.value.trim().slice(0, 20);
    if (!name) return;
    userName = name;
    save('userName', userName);
    nameInput.value = '';
    renderUser();
});

document.querySelector('#signout').onclick = () => {
    userName = '';
    save('userName', userName);
    renderUser();
};

userLink.addEventListener('click', (e) => {
    e.preventDefault();
    openPanel(accountPanel);
});
document.querySelector('#account-close').onclick = closePanels;

renderUser();
renderFavorites();

// Booking Form
const bookForm = document.querySelector('#book-form');
const bookMessage = document.querySelector('#book-message');

bookForm.addEventListener('submit', (e) => {
    e.preventDefault();
    bookMessage.textContent = 'Thank you! We will contact you shortly to confirm your booking.';
    bookForm.reset();
});
