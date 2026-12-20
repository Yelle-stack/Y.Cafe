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

// Cart
const cartCount = document.querySelector('.cart-count');
const cartPanel = document.querySelector('.cart-panel');
const cartOverlay = document.querySelector('.cart-overlay');
const cartItemsEl = document.querySelector('.cart-items');
const cartTotalEl = document.querySelector('#cart-total');

let cart = [];
try {
    cart = JSON.parse(localStorage.getItem('cartItems')) || [];
} catch (e) {
    cart = [];
}

function saveCart() {
    localStorage.setItem('cartItems', JSON.stringify(cart));
}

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

// Add to cart
document.querySelectorAll('.product-box').forEach(box => {
    box.querySelector('.product-info .bx').addEventListener('click', () => {
        const name = box.querySelector('h2').textContent.trim();
        const price = Number(box.querySelector('.product-info span').textContent.replace(/[^0-9.]/g, ''));
        const img = box.querySelector('img').getAttribute('src');

        const found = cart.find(item => item.name === name);
        if (found) {
            found.qty++;
        } else {
            cart.push({ name, price, img, qty: 1 });
        }
        saveCart();
        renderCart();

        cartCount.classList.remove('bump');
        void cartCount.offsetWidth; // relance l'animation
        cartCount.classList.add('bump');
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

    saveCart();
    renderCart();
});

// Clear cart
document.querySelector('#cart-clear').onclick = () => {
    cart = [];
    saveCart();
    renderCart();
};

// Open / close panel
function toggleCart(open) {
    cartPanel.classList.toggle('open', open);
    cartOverlay.classList.toggle('open', open);
}
document.querySelector('#cart-open').addEventListener('click', (e) => {
    e.preventDefault();
    toggleCart(true);
});
document.querySelector('#cart-close').onclick = () => toggleCart(false);
cartOverlay.onclick = () => toggleCart(false);
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') toggleCart(false);
});

renderCart();

// Booking Form
const bookForm = document.querySelector('#book-form');
const bookMessage = document.querySelector('#book-message');

bookForm.addEventListener('submit', (e) => {
    e.preventDefault();
    bookMessage.textContent = 'Thank you! We will contact you shortly to confirm your booking.';
    bookForm.reset();
});
