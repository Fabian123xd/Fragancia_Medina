// =========================================
// SISTEMA DE CARRITO - MEDINA FRAGRANCES
// =========================================

// Inicializar variables
let cart = [];
let users = JSON.parse(localStorage.getItem('medinaUsers')) || [];
let currentUser = JSON.parse(localStorage.getItem('medinaCurrentUser')) || null;

// =========================================
// FUNCIONES PRINCIPALES
// =========================================

function updateCartCounter() {
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  
  document.querySelectorAll('.cart-counter').forEach(counter => {
    counter.textContent = cartCount;
    counter.style.display = cartCount > 0 ? 'inline-block' : 'none';
  });
  
  const countText = document.querySelector('.cart-count-text');
  if (countText) {
    countText.textContent = cartCount;
  }
}

function saveCart() {
  localStorage.setItem('medinaCart', JSON.stringify(cart));
  updateCartCounter();
  renderCart();
}

function addToCart(product) {
  const productId = String(product.id);
  const existingItem = cart.find(item => String(item.id) === productId);
  
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      ...product,
      id: productId,
      quantity: 1
    });
  }
  
  saveCart();
  showNotification('Producto añadido al carrito', 'success');
  
  const offcanvasEl = document.getElementById('cartOffcanvas');
  if(offcanvasEl) {
    const offcanvas = new bootstrap.Offcanvas(offcanvasEl);
    offcanvas.show();
  }
}

function removeFromCart(productId) {
  const targetId = String(productId);
  cart = cart.filter(item => String(item.id) !== targetId);
  saveCart();
  showNotification('Producto eliminado', 'warning');
}

function updateQuantity(productId, change) {
  const item = cart.find(item => String(item.id) === String(productId));
  if (item) {
    item.quantity += change;
    if (item.quantity <= 0) {
      removeFromCart(productId);
    } else {
      saveCart();
    }
  }
}

function calculateTotal() {
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function renderCart() {
  const cartContainer = document.getElementById('offcanvas-cart-items');
  const cartSummary = document.getElementById('offcanvas-cart-summary');
  
  if (!cartContainer) return;
  
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const countText = document.querySelector('.cart-count-text');
  if (countText) countText.textContent = totalItems;
  
  if (cart.length === 0) {
    cartContainer.innerHTML = `
      <div class="text-center py-5 text-muted">
        <i class="bi bi-bag-x display-4 d-block mb-3"></i>
        <p class="mb-2">Tu carrito está vacío</p>
        <a href="catalogo.html" class="btn btn-sm btn-outline-dark mt-2">
          <i class="bi bi-grid me-1"></i>IR AL CATÁLOGO
        </a>
      </div>
    `;
    if (cartSummary) cartSummary.style.display = 'none';
    return;
  }
  
  let html = '';
  cart.forEach(item => {
    html += `
      <div class="d-flex align-items-center mb-3 pb-3 border-bottom">
        <img src="${item.image}" class="rounded" style="width: 70px; height: 70px; object-fit: cover; background: #f8f9fa; padding: 5px;" alt="${item.name}">
        <div class="ms-3 flex-grow-1">
          <h6 class="mb-0 fw-bold" style="font-size: 0.9rem;">${item.name}</h6>
          <p class="text-muted small mb-2">${item.description || ''}</p>
          <div class="d-flex align-items-center gap-2">
            <button class="btn btn-sm btn-outline-secondary py-0 px-2" onclick="updateQuantity('${item.id}', -1)" style="font-size: 0.8rem;">-</button>
            <span class="fw-bold small">${item.quantity}</span>
            <button class="btn btn-sm btn-outline-secondary py-0 px-2" onclick="updateQuantity('${item.id}', 1)" style="font-size: 0.8rem;">+</button>
          </div>
        </div>
        <div class="text-end ms-2">
          <p class="fw-bold mb-1" style="font-size: 0.9rem;">S/. ${(item.price * item.quantity).toFixed(2)}</p>
          <button class="btn btn-link text-danger p-0 text-decoration-none" onclick="removeFromCart('${item.id}')" style="font-size: 0.75rem;">
            <i class="bi bi-trash3"></i> Quitar
          </button>
        </div>
      </div>
    `;
  });
  
  cartContainer.innerHTML = html;
  if (cartSummary) cartSummary.style.display = 'block';
  
  const subtotal = calculateTotal();
  const shipping = subtotal >= 350 ? 0 : 20;
  const total = subtotal + shipping;
  
  const subtotalEl = document.getElementById('offcanvas-subtotal');
  const shippingEl = document.getElementById('offcanvas-shipping');
  const shippingMsg = document.getElementById('offcanvas-shipping-msg');
  const totalEl = document.getElementById('offcanvas-total');
  
  if (subtotalEl) subtotalEl.textContent = `S/. ${subtotal.toFixed(2)}`;
  if (shippingEl) {
    if (shipping === 0) {
      shippingEl.textContent = 'GRATIS';
      shippingEl.className = 'text-success fw-bold';
    } else {
      shippingEl.textContent = `S/. ${shipping.toFixed(2)}`;
      shippingEl.className = 'fw-bold';
    }
  }
  if (shippingMsg) {
    shippingMsg.textContent = shipping > 0 ? `¡Faltan S/. ${(350 - subtotal).toFixed(2)} para envío gratis!` : '¡Envío gratis aplicado!';
  }
  if (totalEl) totalEl.textContent = `S/. ${total.toFixed(2)}`;
  
  updateCartCounter();
}

function proceedToCheckout() {
  if (cart.length === 0) {
    showNotification('Tu carrito está vacío', 'warning');
    return;
  }
  if (!currentUser) {
    const offcanvas = bootstrap.Offcanvas.getInstance(document.getElementById('cartOffcanvas'));
    if (offcanvas) offcanvas.hide();
    setTimeout(() => showLoginModal(), 300);
  } else {
    window.location.href = 'checkout.html';
  }
}

// =========================================
// LOGIN (Simulado)
// =========================================
function showLoginModal() {
  alert('Función de login - Conecta con tu backend');
}

// =========================================
// NOTIFICACIONES
// =========================================
function showNotification(message, type = 'success') {
  const bgColor = type === 'success' ? 'bg-dark' : type === 'warning' ? 'bg-warning text-dark' : 'bg-info';
  const notification = document.createElement('div');
  notification.className = `alert ${bgColor} text-white position-fixed top-0 end-0 m-3 z-3 shadow-lg`;
  notification.style.cssText = 'z-index: 9999; animation: slideInRight 0.3s ease; min-width: 250px;';
  notification.innerHTML = `<div class="d-flex align-items-center"><i class="bi bi-check-circle me-2"></i><span>${message}</span></div>`;
  document.body.appendChild(notification);
  setTimeout(() => {
    notification.style.animation = 'slideOutRight 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 2000);
}

// =========================================
// INICIALIZACIÓN SEGURA
// =========================================
document.addEventListener('DOMContentLoaded', function() {
  // Cargar carrito desde localStorage o inicializar vacío
  const storedCart = localStorage.getItem('medinaCart');
  if (storedCart) {
    try {
      cart = JSON.parse(storedCart);
      if (!Array.isArray(cart)) cart = [];
    } catch (e) {
      cart = [];
    }
  } else {
    cart = [];
    localStorage.setItem('medinaCart', JSON.stringify([]));
  }
  
  updateCartCounter();
  if (document.getElementById('offcanvas-cart-items')) renderCart();
  
  // Event listeners para botones de añadir
  document.querySelectorAll('.btn-add-to-cart').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.preventDefault();
      const card = this.closest('.product-card, .decant-card');
      if (!card) return;
      
      const product = {
        id: card.dataset.id,
        name: card.dataset.name,
        price: parseFloat(card.dataset.price),
        image: card.dataset.image,
        description: card.dataset.description
      };
      addToCart(product);
    });
  });
});

// Exponer funciones
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.proceedToCheckout = proceedToCheckout;
window.showLoginModal = showLoginModal;