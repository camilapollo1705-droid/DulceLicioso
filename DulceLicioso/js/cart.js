const Cart = {
  KEY: 'dulceTentacion_cart',

  getItems() {
    try {
      return JSON.parse(localStorage.getItem(this.KEY)) || [];
    } catch (e) {
      return [];
    }
  },

  saveItems(items) {
    localStorage.setItem(this.KEY, JSON.stringify(items));
    this.updateBadge();
    this.renderCart();
  },

  addItem(name, price, img) {
    const items = this.getItems();
    const existing = items.find(function(i) { return i.name === name; });
    if (existing) {
      existing.qty += 1;
    } else {
      items.push({ name: name, price: price, img: img, qty: 1 });
    }
    this.saveItems(items);
    this.showToast(name + ' agregado al carrito');
  },

  removeItem(name) {
    const items = this.getItems().filter(function(i) { return i.name !== name; });
    this.saveItems(items);
  },

  changeQty(name, delta) {
    const items = this.getItems();
    const item = items.find(function(i) { return i.name === name; });
    if (item) {
      item.qty += delta;
      if (item.qty <= 0) {
        this.removeItem(name);
        return;
      }
    }
    this.saveItems(items);
  },

  getTotal() {
    return this.getItems().reduce(function(sum, i) { return sum + i.price * i.qty; }, 0);
  },

  getTotalQty() {
    return this.getItems().reduce(function(sum, i) { return sum + i.qty; }, 0);
  },

  clear() {
    localStorage.removeItem(this.KEY);
    this.updateBadge();
    this.renderCart();
  },

  updateBadge() {
    var badge = document.getElementById('cart-badge');
    if (!badge) return;
    var qty = this.getTotalQty();
    badge.textContent = qty;
    badge.style.display = qty > 0 ? 'inline-block' : 'none';
  },

  renderCart() {
    var container = document.getElementById('cart-items');
    var totalEl = document.getElementById('cart-total');
    var emptyMsg = document.getElementById('cart-empty');
    var orderBtn = document.getElementById('cart-order-btn');
    if (!container) return;

    var items = this.getItems();

    if (items.length === 0) {
      container.innerHTML = '';
      if (emptyMsg) emptyMsg.style.display = 'block';
      if (totalEl) totalEl.textContent = '$0';
      if (orderBtn) orderBtn.disabled = true;
      return;
    }

    if (emptyMsg) emptyMsg.style.display = 'none';
    if (orderBtn) orderBtn.disabled = false;

    var html = '';
    items.forEach(function(item) {
      var escapedName = item.name.replace(/'/g, "\\'");
      html += '<div class="cart-item">';
      html += '<img src="' + item.img + '" alt="' + item.name + '" class="cart-item__img">';
      html += '<div class="cart-item__info">';
      html += '<h6 class="cart-item__name">' + item.name + '</h6>';
      html += '<span class="cart-item__price">$' + item.price.toLocaleString('es-AR') + '</span>';
      html += '<div class="cart-item__qty">';
      html += '<button class="cart-item__qty-btn" onclick="Cart.changeQty(\'' + escapedName + '\', -1)">−</button>';
      html += '<span>' + item.qty + '</span>';
      html += '<button class="cart-item__qty-btn" onclick="Cart.changeQty(\'' + escapedName + '\', 1)">+</button>';
      html += '</div></div>';
      html += '<button class="cart-item__remove" onclick="Cart.removeItem(\'' + escapedName + '\')"><i class="bi bi-trash"></i></button>';
      html += '</div>';
    });

    container.innerHTML = html;
    if (totalEl) totalEl.textContent = '$' + this.getTotal().toLocaleString('es-AR');
  },

  showToast(message) {
    var toast = document.getElementById('cart-toast');
    var toastBody = document.getElementById('cart-toast-body');
    if (!toast || !toastBody) return;
    toastBody.textContent = message;
    var bsToast = new bootstrap.Toast(toast, { delay: 2000 });
    bsToast.show();
  },

  submitOrder(e) {
    e.preventDefault();
    var form = e.target;
    var nombre = form.querySelector('#order-name').value;
    var tel = form.querySelector('#order-phone').value;
    var fecha = form.querySelector('#order-date').value;
    var notas = form.querySelector('#order-notes').value;

    var items = Cart.getItems();
    var msg = '🎂 *Nuevo pedido - Dulce Tentación*\n\n';
    msg += '👤 *Cliente:* ' + nombre + '\n📱 *Tel:* ' + tel + '\n📅 *Fecha entrega:* ' + fecha + '\n\n';
    msg += '📦 *Productos:*\n';
    items.forEach(function(i) {
      msg += '• ' + i.name + ' x' + i.qty + ' — $' + (i.price * i.qty).toLocaleString('es-AR') + '\n';
    });
    msg += '\n💰 *Total: $' + Cart.getTotal().toLocaleString('es-AR') + '*';
    if (notas) msg += '\n📝 *Notas:* ' + notas;

    var whatsappUrl = 'https://wa.me/5491124028139?text=' + encodeURIComponent(msg);
    window.open(whatsappUrl, '_blank');

    Cart.clear();
    var orderModal = bootstrap.Modal.getInstance(document.getElementById('orderModal'));
    if (orderModal) orderModal.hide();
    var cartOffcanvas = bootstrap.Offcanvas.getInstance(document.getElementById('cartOffcanvas'));
    if (cartOffcanvas) cartOffcanvas.hide();

    Cart.showToast('¡Pedido enviado por WhatsApp!');
    form.reset();
  },

  init() {
    this.updateBadge();
    this.renderCart();

    var self = this;
    document.addEventListener('click', function(e) {
      var btn = e.target.closest('.add-to-cart-btn');
      if (!btn) return;
      self.addItem(btn.dataset.name, parseFloat(btn.dataset.price), btn.dataset.img);
    });

    var orderForm = document.getElementById('order-form');
    if (orderForm) {
      orderForm.addEventListener('submit', this.submitOrder);
    }
  }
};

document.addEventListener('DOMContentLoaded', function() { Cart.init(); });
