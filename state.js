const INITIAL_PRODUCTS = [
    {
        id: 1,
        name: "LUNAR OVERSIZED HOODIE",
        price: 180,
        currency: "USD",
        image: "assets/images/hoodie.png",
        stock: 5,
        category: "Outerwear",
        description: "Premium heavyweight cotton hoodie with liquid silver Luna embroidery."
    },
    {
        id: 2,
        name: "LIQUID SILVER TEE",
        price: 95,
        currency: "USD",
        image: "assets/images/tee.png",
        stock: 12,
        category: "Tops",
        description: "Oversized t-shirt with chrome effect liquid metal dripping logo."
    },
    {
        id: 3,
        name: "MERCURY LOGO BEANIE",
        price: 55,
        currency: "USD",
        image: "assets/images/beanie.png",
        stock: 8,
        category: "Accessories",
        description: "Finest wool blend beanie with metallic LC insignia."
    }
];

class StorageManager {
    constructor() {
        this.init();
    }

    init() {
        if (!localStorage.getItem('lc_products')) {
            localStorage.setItem('lc_products', JSON.stringify(INITIAL_PRODUCTS));
        }
        if (!localStorage.getItem('lc_orders')) {
            localStorage.setItem('lc_orders', JSON.stringify([]));
        }
        if (!localStorage.getItem('lc_cart')) {
            localStorage.setItem('lc_cart', JSON.stringify([]));
        }
        if (!localStorage.getItem('lc_newsletter')) {
            localStorage.setItem('lc_newsletter', JSON.stringify([]));
        }
    }

    // Products
    getProducts() {
        return JSON.parse(localStorage.getItem('lc_products'));
    }

    updateProduct(id, newData) {
        let products = this.getProducts();
        const index = products.findIndex(p => p.id === parseInt(id));
        if (index !== -1) {
            products[index] = { ...products[index], ...newData };
            localStorage.setItem('lc_products', JSON.stringify(products));
            return true;
        }
        return false;
    }

    deleteProduct(id) {
        let products = this.getProducts();
        products = products.filter(p => p.id !== parseInt(id));
        localStorage.setItem('lc_products', JSON.stringify(products));
    }

    addProduct(product) {
        let products = this.getProducts();
        const newProduct = { ...product, id: Date.now() };
        products.push(newProduct);
        localStorage.setItem('lc_products', JSON.stringify(products));
        return newProduct;
    }

    // Orders
    getOrders() {
        return JSON.parse(localStorage.getItem('lc_orders'));
    }

    addOrder(order) {
        let orders = this.getOrders();
        const newOrder = { 
            ...order, 
            id: 'LC-' + Math.floor(1000 + Math.random() * 9000),
            date: new Date().toISOString(),
            status: 'Pending'
        };
        orders.push(newOrder);
        localStorage.setItem('lc_orders', JSON.stringify(orders));
        return newOrder;
    }

    updateOrderStatus(id, status) {
        let orders = this.getOrders();
        const index = orders.findIndex(o => o.id === id);
        if (index !== -1) {
            orders[index].status = status;
            localStorage.setItem('lc_orders', JSON.stringify(orders));
        }
    }

    // Cart
    getCart() {
        return JSON.parse(localStorage.getItem('lc_cart'));
    }

    saveCart(cart) {
        localStorage.setItem('lc_cart', JSON.stringify(cart));
    }

    // Auth Simulation
    getCurrentUser() {
        return JSON.parse(localStorage.getItem('lc_user'));
    }

    signIn(user) {
        localStorage.setItem('lc_user', JSON.stringify(user));
    }

    signOut() {
        localStorage.removeItem('lc_user');
    }
}

const db = new StorageManager();
export default db;
