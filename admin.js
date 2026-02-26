import db from '../js/state.js';

class AdminPanel {
    constructor() {
        this.checkAuth();
        this.initEventListeners();
        this.loadDashboard();
        this.renderProducts();
        this.renderOrders();
        this.renderNewsletter();
    }

    checkAuth() {
        const isAuth = sessionStorage.getItem('admin_logged');
        if (isAuth) {
            document.getElementById('login-wall').style.display = 'none';
        }
    }

    login() {
        const pass = document.getElementById('admin-pass').value;
        if (pass === 'admin123') { // Simple simulation
            sessionStorage.setItem('admin_logged', 'true');
            document.getElementById('login-wall').style.display = 'none';
        } else {
            document.getElementById('login-error').style.display = 'block';
        }
    }

    logout() {
        sessionStorage.removeItem('admin_logged');
        window.location.reload();
    }

    loadDashboard() {
        const orders = db.getOrders();
        const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);

        document.getElementById('stat-revenue').innerText = `$${totalRevenue.toFixed(2)}`;
        document.getElementById('stat-orders').innerText = orders.length;

        this.initChart(orders);
    }

    initChart(orders) {
        const ctx = document.getElementById('salesChart').getContext('2d');

        // Simulating data points
        const labels = ['Semana 1', 'Semana 2', 'Semana 3', 'Semana 4'];
        const data = [1200, 1900, 1500, totalOrdersValue(orders)];

        function totalOrdersValue(orders) {
            return orders.length > 0 ? orders.reduce((sum, o) => sum + o.total, 0) : 500;
        }

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Ventas Semanales ($)',
                    data: data,
                    borderColor: '#ffffff',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                    borderWidth: 2,
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: { grid: { color: '#222' }, ticks: { color: '#888' } },
                    x: { grid: { color: '#222' }, ticks: { color: '#888' } }
                }
            }
        });
    }

    renderProducts() {
        const products = db.getProducts();
        const tbody = document.querySelector('#products-table tbody');
        tbody.innerHTML = '';

        products.forEach(p => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><img src="../${p.image}" style="width: 40px; height: 40px; object-fit: cover; border-radius: 4px;"></td>
                <td>${p.name}</td>
                <td>${p.category}</td>
                <td>$${p.price}</td>
                <td style="color: ${p.stock < 5 ? '#ff4d4d' : 'inherit'}">${p.stock}</td>
                <td>
                    <button class="btn-admin edit-p" data-id="${p.id}"><i class="fa-solid fa-pen"></i></button>
                    <button class="btn-admin delete-p" data-id="${p.id}" style="color: #ff4d4d;"><i class="fa-solid fa-trash"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });

        // Edit/Delete listeners
        document.querySelectorAll('.delete-p').forEach(btn => {
            btn.onclick = () => {
                if (confirm('¿Eliminar producto?')) {
                    db.deleteProduct(btn.dataset.id);
                    this.renderProducts();
                }
            };
        });
    }

    renderOrders() {
        const orders = db.getOrders();
        const tbody = document.querySelector('#orders-table tbody');
        tbody.innerHTML = '';

        orders.forEach(o => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${o.id}</td>
                <td>${new Date(o.date).toLocaleDateString()}</td>
                <td>${o.user.name}</td>
                <td>$${o.total.toFixed(2)}</td>
                <td><span class="status-pile status-${o.status}">${o.status}</span></td>
                <td>
                    <select class="status-select" data-id="${o.id}" style="background: #222; color: white; border: 1px solid #444; padding: 4px;">
                        <option value="Pending" ${o.status === 'Pending' ? 'selected' : ''}>Pendiente</option>
                        <option value="Paid" ${o.status === 'Paid' ? 'selected' : ''}>Pagado</option>
                        <option value="Shipped" ${o.status === 'Shipped' ? 'selected' : ''}>Enviado</option>
                    </select>
                </td>
            `;
            tbody.appendChild(tr);
        });

        document.querySelectorAll('.status-select').forEach(select => {
            select.onchange = (e) => {
                db.updateOrderStatus(select.dataset.id, e.target.value);
                this.renderOrders();
                this.loadDashboard();
            };
        });
    }

    renderNewsletter() {
        const list = JSON.parse(localStorage.getItem('lc_newsletter') || '[]');
        const tbody = document.querySelector('#news-table tbody');
        tbody.innerHTML = '';
        list.forEach(email => {
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${email}</td><td>${new Date().toLocaleDateString()}</td>`;
            tbody.appendChild(tr);
        });
    }

    exportToExcel() {
        // Simple simulation: Generating a CSV and downloading it
        const orders = db.getOrders();
        let csv = "ID,Fecha,Cliente,Total,Estado\n";
        orders.forEach(o => {
            csv += `${o.id},${o.date},${o.user.name},${o.total},${o.status}\n`;
        });

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('hidden', '');
        a.setAttribute('href', url);
        a.setAttribute('download', 'reporte_lunacity.csv');
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    }

    initEventListeners() {
        // Tab switching
        document.querySelectorAll('.nav-item').forEach(item => {
            item.onclick = () => {
                document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
                item.classList.add('active');

                const tab = item.dataset.tab;
                document.querySelectorAll('main section').forEach(s => s.style.display = 'none');
                document.getElementById(`tab-${tab}`).style.display = 'block';
            };
        });

        // Login
        document.getElementById('admin-login-btn').onclick = () => this.login();
        document.getElementById('logout-btn').onclick = () => this.logout();

        // Product Modal
        const modal = document.getElementById('product-modal');
        const overlay = document.getElementById('overlay-admin');

        document.getElementById('add-product-btn').onclick = () => {
            modal.style.display = 'block';
            overlay.style.display = 'block';
        };

        document.getElementById('close-modal').onclick = () => {
            modal.style.display = 'none';
            overlay.style.display = 'none';
        };

        document.getElementById('save-product').onclick = () => {
            const product = {
                name: document.getElementById('p-name').value,
                category: document.getElementById('p-category').value,
                price: parseFloat(document.getElementById('p-price').value),
                stock: parseInt(document.getElementById('p-stock').value),
                image: 'assets/images/hoodie.png' // Default placeholder
            };
            db.addProduct(product);
            this.renderProducts();
            modal.style.display = 'none';
            overlay.style.display = 'none';
        };

        // Export
        document.getElementById('export-excel').onclick = () => this.exportToExcel();
    }
}

new AdminPanel();
