// =========================================
// TIENDA PUMA - INTERACTIVIDAD Y CARRITO
// =========================================

let carrito = JSON.parse(localStorage.getItem('puma_carrito')) || [];

document.addEventListener('DOMContentLoaded', () => {
    actualizarContadorCarrito();
    renderizarCarrito();

    // Menú responsive móvil
    const menuToggle = document.getElementById('menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }

    // Drawer del carrito
    const openCartBtn = document.getElementById('open-cart-btn');
    const closeCartBtn = document.getElementById('close-cart-btn');
    const cartOverlay = document.getElementById('cart-overlay');

    if (openCartBtn) openCartBtn.addEventListener('click', abrirCarrito);
    if (closeCartBtn) closeCartBtn.addEventListener('click', cerrarCarrito);
    if (cartOverlay) cartOverlay.addEventListener('click', cerrarCarrito);

    // Vaciar y Finalizar compra
    const clearCartBtn = document.getElementById('clear-cart-btn');
    const checkoutBtn = document.getElementById('checkout-btn');

    if (clearCartBtn) {
        clearCartBtn.addEventListener('click', () => {
            carrito = [];
            guardarCarrito();
            renderizarCarrito();
            actualizarContadorCarrito();
        });
    }

    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (carrito.length === 0) {
                mostrarToast('El carrito está vacío.');
                return;
            }
            alert('¡Gracias por tu compra en PUMA Store! Tu pedido está siendo procesado.');
            carrito = [];
            guardarCarrito();
            renderizarCarrito();
            actualizarContadorCarrito();
            cerrarCarrito();
        });
    }

    // Filtros por categoría en fotos.html
    const filterBtns = document.querySelectorAll('.filter-btn');
    const productCards = document.querySelectorAll('.product-card');
    const searchInput = document.getElementById('search-input');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const categoria = btn.getAttribute('data-filter');
            filtrarProductos(categoria, searchInput ? searchInput.value : '');
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', () => {
            const activeBtn = document.querySelector('.filter-btn.active');
            const categoria = activeBtn ? activeBtn.getAttribute('data-filter') : 'todos';
            filtrarProductos(categoria, searchInput.value);
        });
    }

    // Leer parámetro URL (?cat=calzado) si viene desde index.html
    const params = new URLSearchParams(window.location.search);
    const catParam = params.get('cat');
    if (catParam && filterBtns.length > 0) {
        const targetBtn = document.querySelector(`.filter-btn[data-filter="${catParam}"]`);
        if (targetBtn) targetBtn.click();
    }
});

function filtrarProductos(categoria, texto) {
    const cards = document.querySelectorAll('.product-card');
    const query = texto.toLowerCase().trim();

    cards.forEach(card => {
        const cardCat = card.getAttribute('data-category');
        const cardName = card.getAttribute('data-name').toLowerCase();
        const coincideCat = (categoria === 'todos' || cardCat === categoria);
        const coincideTexto = cardName.includes(query);

        card.style.display = (coincideCat && coincideTexto) ? 'flex' : 'none';
    });
}

function agregarAlCarrito(btnElement, nombre, precio, imagen) {
    const card = btnElement.closest('.product-card');
    const selectTalle = card.querySelector('.size-select');
    const talle = selectTalle ? selectTalle.value : 'Único';

    const existente = carrito.find(item => item.nombre === nombre && item.talle === talle);
    if (existente) {
        existente.cantidad += 1;
    } else {
        carrito.push({ nombre, precio, imagen, talle, cantidad: 1 });
    }

    guardarCarrito();
    actualizarContadorCarrito();
    renderizarCarrito();
    mostrarToast(`Agregado: ${nombre} (Talle ${talle})`);
}

function eliminarDelCarrito(index) {
    carrito.splice(index, 1);
    guardarCarrito();
    actualizarContadorCarrito();
    renderizarCarrito();
}

function guardarCarrito() {
    localStorage.setItem('puma_carrito', JSON.stringify(carrito));
}

function actualizarContadorCarrito() {
    const countEl = document.getElementById('cart-count');
    if (countEl) {
        const totalItems = carrito.reduce((acc, item) => acc + item.cantidad, 0);
        countEl.textContent = totalItems;
    }
}

function renderizarCarrito() {
    const container = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total');
    if (!container || !totalEl) return;

    if (carrito.length === 0) {
        container.innerHTML = '<p class="empty-cart-msg">Tu carrito está vacío.</p>';
        totalEl.textContent = '$0';
        return;
    }

    let html = '';
    let total = 0;

    carrito.forEach((item, index) => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;
        html += `
            <div class="cart-item">
                <img src="${item.imagen}" alt="${item.nombre}">
                <div class="cart-item-info">
                    <h4>${item.nombre}</h4>
                    <span>Talle: ${item.talle} | Cant: ${item.cantidad}</span>
                    <strong>$${subtotal.toLocaleString('es-AR')}</strong>
                </div>
                <button class="remove-item-btn" onclick="eliminarDelCarrito(${index})" title="Eliminar">&times;</button>
            </div>
        `;
    });

    container.innerHTML = html;
    totalEl.textContent = '$' + total.toLocaleString('es-AR');
}

function abrirCarrito() {
    document.getElementById('cart-drawer')?.classList.add('open');
    document.getElementById('cart-overlay')?.classList.add('open');
}

function cerrarCarrito() {
    document.getElementById('cart-drawer')?.classList.remove('open');
    document.getElementById('cart-overlay')?.classList.remove('open');
}

function mostrarToast(mensaje) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = mensaje;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2600);
}
