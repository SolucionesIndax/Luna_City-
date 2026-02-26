import db from './state.js';
import { showNotification, currentLang } from './ui.js';

class Shop {
    constructor() {
        this.products = db.getProducts();
        this.cart = db.getCart();
        this.renderProducts();
        this.updateCartUI();
        this.initEventListeners();
    }

    renderProducts() {
        const grid = document.getElementById('product-grid');
        grid.innerHTML = '';

        this.products.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card animate-fade';
            card.style.background = 'var(--card-bg)';
            card.style.border = '1px solid #1a1a1a';
            card.style.transition = 'var(--transition)';
            card.style.paddingBottom = '1.5rem';

            card.innerHTML = `
                <div style="overflow: hidden; height: 400px; position: relative;">
                    <img src="${product.image}" alt="${product.name}" style="width: 100%; height: 100%; object-fit: cover; transition: transform 0.8s ease;">
                    ${product.stock <= 3 && product.stock > 0 ? `<span style="position: absolute; top: 1rem; right: 1rem; background: #fff; color: #000; padding: 0.3rem 0.8rem; font-size: 0.7rem; font-weight: 700;">LOW STOCK</span>` : ''}
                    ${product.stock === 0 ? `<span style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); display: flex; align-items: center; justify-content: center; font-family: var(--font-serif); font-size: 1.5rem;">SOLD OUT</span>` : ''}
                </div>
                <div style="padding: 1.5rem; text-align: center;">
                    <p style="color: var(--text-muted); font-size: 0.8rem; margin-bottom: 0.5rem;">${product.category}</p>
                    <h3 style="font-size: 1.2rem; margin-bottom: 0.5rem; height: 3rem; display: flex; align-items: center; justify-content: center;">${product.name}</h3>
                    <p style="font-size: 1.1rem; margin-bottom: 1.5rem; color: var(--accent-silver);">$${product.price} USD</p>
                    <div style="display: flex; justify-content: center; gap: 10px; align-items: center; margin-bottom: 1rem;">
                        <span style="font-size: 0.8rem; color: #555;">Stock:</span>
                        <span style="font-size: 1rem; font-weight: 600;">${product.stock}</span>
                    </div>
                    <button class="add-to-cart-btn btn-primary" data-id="${product.id}" style="width: 100%; padding: 0.8rem;" ${product.stock === 0 ? 'disabled style="opacity: 0.3; cursor: not-allowed;"' : ''}>
                        ${product.stock === 0 ? 'Sold Out' : 'Add to Bag'}
                    </button>
                </div>
            `;

            // Hover effect logic
            const img = card.querySelector('img');
            card.addEventListener('mouseenter', () => {
                img.style.transform = 'scale(1.1)';
                card.style.borderColor = '#444';
            });
            card.addEventListener('mouseleave', () => {
                img.style.transform = 'scale(1)';
                card.style.borderColor = '#1a1a1a';
            });

            grid.appendChild(card);
        });
    }

    addToCart(id) {
        const product = this.products.find(p => p.id === parseInt(id));
        if (!product || product.stock <= 0) return;

        const cartItem = this.cart.find(item => item.id === product.id);
        if (cartItem) {
            if (cartItem.quantity < product.stock) {
                cartItem.quantity++;
            } else {
                showNotification("No hay más stock disponible.");
                return;
            }
        } else {
            this.cart.push({ ...product, quantity: 1 });
        }

        db.saveCart(this.cart);
        this.updateCartUI();
        showNotification("Añadido a la bolsa.");
    }

    updateCartUI() {
        const cartItemsContainer = document.getElementById('cart-items');
        const cartCount = document.getElementById('cart-count');
        const cartTotal = document.getElementById('cart-total-value');

        cartItemsContainer.innerHTML = '';
        let total = 0;
        let count = 0;

        this.cart.forEach(item => {
            total += item.price * item.quantity;
            count += item.quantity;

            const itemEl = document.createElement('div');
            itemEl.style.display = 'flex';
            itemEl.style.gap = '1rem';
            itemEl.style.marginBottom = '1.5rem';
            itemEl.style.borderBottom = '1px solid #1a1a1a';
            itemEl.style.paddingBottom = '1rem';

            itemEl.innerHTML = `
                <img src="${item.image}" style="width: 80px; height: 100px; object-fit: cover; border: 1px solid #333;">
                <div style="flex-grow: 1;">
                    <h5 style="font-size: 0.9rem; margin-bottom: 0.3rem;">${item.name}</h5>
                    <p style="color: var(--text-muted); font-size: 0.8rem;">$${item.price} x ${item.quantity}</p>
                    <div style="display: flex; align-items: center; gap: 0.5rem; margin-top: 0.5rem;">
                         <button class="qty-btn" data-id="${item.id}" data-action="decrease" style="background: none; border: 1px solid #333; color: white; cursor: pointer; padding: 2px 8px;">-</button>
                         <span>${item.quantity}</span>
                         <button class="qty-btn" data-id="${item.id}" data-action="increase" style="background: none; border: 1px solid #333; color: white; cursor: pointer; padding: 2px 8px;">+</button>
                    </div>
                </div>
                <button class="remove-item" data-id="${item.id}" style="background: none; border: none; color: #555; cursor: pointer; height: fit-content;"><i class="fa-solid fa-trash"></i></button>
            `;
            cartItemsContainer.appendChild(itemEl);
        });

        cartCount.innerText = count;
        cartCount.style.display = count > 0 ? 'block' : 'none';
        cartTotal.innerText = `$${total.toFixed(2)} USD`;

        // Quantity and delete listeners
        document.querySelectorAll('.qty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.dataset.id);
                const action = btn.dataset.action;
                this.updateQuantity(id, action);
            });
        });

        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = parseInt(btn.dataset.id);
                this.cart = this.cart.filter(item => item.id !== id);
                db.saveCart(this.cart);
                this.updateCartUI();
            });
        });
    }

    updateQuantity(id, action) {
        const item = this.cart.find(i => i.id === id);
        const product = this.products.find(p => p.id === id);

        if (action === 'increase') {
            if (item.quantity < product.stock) {
                item.quantity++;
            } else {
                showNotification("Límite de stock alcanzado.");
            }
        } else {
            item.quantity--;
            if (item.quantity <= 0) {
                this.cart = this.cart.filter(i => i.id !== id);
            }
        }
        db.saveCart(this.cart);
        this.updateCartUI();
    }

    checkout() {
        if (this.cart.length === 0) return;

        // Simulate stock deduction
        this.cart.forEach(item => {
            const product = this.products.find(p => p.id === item.id);
            product.stock -= item.quantity;
            db.updateProduct(item.id, { stock: product.stock });
        });

        // Add to orders
        db.addOrder({
            items: [...this.cart],
            total: this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            user: db.getCurrentUser() || { name: 'Guest' }
        });

        // Clear cart
        this.cart = [];
        db.saveCart(this.cart);
        this.updateCartUI();
        this.renderProducts(); // Refresh stock in grid

        showNotification("ORDEN PROCESADA. Revisa tu correo.");

        // Hide cart
        document.getElementById('side-cart').style.right = '-400px';
        document.getElementById('overlay').style.display = 'none';
    }

    initEventListeners() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('add-to-cart-btn')) {
                this.addToCart(e.target.dataset.id);
            }
        });

        document.getElementById('checkout-btn').addEventListener('click', () => {
            this.checkout();
        });

        document.addEventListener('langChanged', () => {
            this.renderProducts();
            this.updateCartUI();
        });
    }
}

new Shop();
