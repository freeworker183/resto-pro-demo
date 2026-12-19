/* Saffron & Ember — menu, cart, forms, gallery and page interactions */
(() => {
  'use strict';

  const menuItems = [
    { id: 'olive', name: 'Warm Castelvetrano Olives', category: 'starters', price: 9, description: 'Citrus peel, rosemary, warm sourdough.', badges: ['Vegan'], image: 'photo-1518977676601-b53f82aba655' },
    { id: 'burrata', name: 'Burrata & Stone Fruit', category: 'starters', price: 17, description: 'Heirloom tomato, ripe peach, basil oil.', badges: ['Vegetarian', "Chef’s Special"], image: 'photo-1608039829572-78524f79c4c7' },
    { id: 'carrots', name: 'Ember-Roasted Carrots', category: 'starters', price: 14, description: 'Whipped tahini, dukkah, pomegranate.', badges: ['Vegan', 'Gluten-free'], image: 'photo-1447175008436-054170c2e979' },
    { id: 'octopus', name: 'Charred Spanish Octopus', category: 'starters', price: 21, description: 'Butter beans, smoked paprika, lemon.', badges: ["Chef’s Special"], image: 'photo-1559737558-2f5a35f4523b' },
    { id: 'chicken', name: 'Fire-Kissed Half Chicken', category: 'mains', price: 32, description: 'Lemon jus, crispy potatoes, garden herbs.', badges: ['Gluten-free', "Chef’s Special"], image: 'photo-1532550907401-a500c9a57435' },
    { id: 'gnocchi', name: 'Ricotta Gnocchi', category: 'mains', price: 27, description: 'Wild mushroom, brown butter, sage.', badges: ['Vegetarian'], image: 'photo-1476124369491-e7addf5db371' },
    { id: 'salmon', name: 'Wood-Fired Salmon', category: 'mains', price: 34, description: 'White bean purée, charred lemon, dill.', badges: ['Gluten-free'], image: 'photo-1467003909585-2f8a72700288' },
    { id: 'steak', name: 'Dry-Aged Hanger Steak', category: 'mains', price: 38, description: 'Salsa verde, shoestring fries, watercress.', badges: ['Spicy', "Chef’s Special"], image: 'photo-1558030006-450675393462' },
    { id: 'tart', name: 'Olive Oil Citrus Cake', category: 'desserts', price: 12, description: 'Seasonal citrus, crème fraîche, sea salt.', badges: ['Vegetarian'], image: 'photo-1519915028121-7d3463d20b13' },
    { id: 'panna', name: 'Vanilla Panna Cotta', category: 'desserts', price: 11, description: 'Roasted strawberries, honeyed pistachio.', badges: ['Gluten-free'], image: 'photo-1488477181946-6428a0291777' },
    { id: 'chocolate', name: 'Dark Chocolate Torte', category: 'desserts', price: 13, description: 'Flaky salt, whipped mascarpone, olive oil.', badges: ['Vegetarian'], image: 'photo-1578985545062-69928b1d9587' },
    { id: 'lemonade', name: 'Rosemary Lemonade', category: 'drinks', price: 8, description: 'Fresh lemon, garden rosemary, a little fizz.', badges: ['Vegan'], image: 'photo-1513558161293-cdaf765edfd' },
    { id: 'spritz', name: 'Blood Orange Spritz', category: 'drinks', price: 15, description: 'Bitter orange, bubbles, a splash of soda.', badges: ["Chef’s Special"], image: 'photo-1513558161293-cdaf765edfd' },
    { id: 'tea', name: 'Mint & Ginger Tea', category: 'drinks', price: 7, description: 'Fresh mint, ginger, local wildflower honey.', badges: ['Vegan'], image: 'photo-1544787219-7f47ccb76574' },
    { id: 'wine', name: 'House Red · By the Glass', category: 'drinks', price: 16, description: 'A bright, silky Grenache from the coast.', badges: ['Staff pick'], image: 'photo-1510812431401-41d2bd2722f3' }
  ];

  // Unsplash source IDs contain only letters, numbers and hyphens. Keep URLs centralized.
  const imageUrl = (photo, width = 800) => `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=${width}&q=82`;
  const menuGrid = document.querySelector('#menu-grid');
  const searchInput = document.querySelector('#menu-search');
  let activeCategory = 'all';

  function renderMenu() {
    const query = (searchInput.value || '').trim().toLowerCase();
    const visibleItems = menuItems.filter(item => {
      const categoryMatches = activeCategory === 'all' || item.category === activeCategory;
      const searchMatches = `${item.name} ${item.description} ${item.badges.join(' ')}`.toLowerCase().includes(query);
      return categoryMatches && searchMatches;
    });
    if (!visibleItems.length) {
      menuGrid.innerHTML = '<p class="no-results">Nothing on the menu matches that just yet. Try another search.</p>';
      return;
    }
    menuGrid.innerHTML = visibleItems.map((item, index) => `
      <article class="dish-card" style="animation-delay:${Math.min(index * 45, 220)}ms">
        <div class="dish-photo"><img src="${imageUrl(item.image, 650)}" alt="${item.name}" loading="lazy"><div class="diet-badges">${item.badges.map(badge => `<span class="diet-badge ${badge.includes('Special') ? 'special' : ''}">${badge}</span>`).join('')}</div></div>
        <div class="dish-info"><div class="dish-title-row"><h3>${item.name}</h3><span class="dish-price">$${item.price.toFixed(2)}</span></div><p>${item.description}</p><button class="add-button" data-add="${item.id}" aria-label="Add ${item.name} to your order">Add to order <span>+</span></button></div>
      </article>`).join('');
  }
  renderMenu();
  searchInput.addEventListener('input', renderMenu);
  document.querySelectorAll('.filter-tab').forEach(button => button.addEventListener('click', () => {
    document.querySelector('.filter-tab.active')?.classList.remove('active');
    button.classList.add('active');
    activeCategory = button.dataset.filter;
    renderMenu();
  }));

  // Cart state is stored by dish ID so quantity changes remain compact and reliable.
  const CART_KEY = 'saffron-ember-cart';
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(CART_KEY) || '{}') || {}; } catch { cart = {}; }
  const cartDrawer = document.querySelector('.cart-drawer');
  const cartOverlay = document.querySelector('.cart-overlay');
  const cartItems = document.querySelector('.cart-items');
  const cartEmpty = document.querySelector('.cart-empty');
  const money = value => `$${value.toFixed(2)}`;
  const findDish = id => menuItems.find(item => item.id === id);

  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* Storage may be disabled; cart still works for this visit. */ }
  }
  function renderCart() {
    let itemCount = 0;
    let subtotal = 0;
    const entries = Object.entries(cart).filter(([id, quantity]) => findDish(id) && Number(quantity) > 0);
    cart = Object.fromEntries(entries);
    entries.forEach(([id, quantity]) => { itemCount += Number(quantity); subtotal += findDish(id).price * Number(quantity); });
    document.querySelector('.cart-count').textContent = itemCount;
    document.querySelector('.drawer-count').textContent = `(${itemCount})`;
    cartEmpty.classList.toggle('show', entries.length === 0);
    cartItems.innerHTML = entries.map(([id, quantity]) => {
      const item = findDish(id);
      return `<article class="cart-row"><img src="${imageUrl(item.image, 180)}" alt="" loading="lazy"><div><h3>${item.name}</h3><p class="row-price">${money(item.price)} each</p><div class="quantity-control"><button data-quantity="${id}" data-step="-1" aria-label="Remove one ${item.name}">−</button><span>${quantity}</span><button data-quantity="${id}" data-step="1" aria-label="Add one ${item.name}">+</button></div></div><div><strong class="cart-row-total">${money(item.price * quantity)}</strong><button class="remove-item" data-remove="${id}" aria-label="Remove ${item.name}">×</button></div></article>`;
    }).join('');
    const tax = subtotal * 0.08875;
    document.querySelector('.subtotal').textContent = money(subtotal);
    document.querySelector('.tax').textContent = money(tax);
    document.querySelector('.total').textContent = money(subtotal + tax);
    document.querySelector('.cart-summary').style.display = entries.length ? '' : 'none';
    saveCart();
  }
  function openCart() {
    cartDrawer.classList.add('open'); cartOverlay.classList.add('open');
    cartDrawer.setAttribute('aria-hidden', 'false'); cartOverlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll'); document.querySelector('.drawer-close').focus();
  }
  function closeCart() {
    cartDrawer.classList.remove('open'); cartOverlay.classList.remove('open');
    cartDrawer.setAttribute('aria-hidden', 'true'); cartOverlay.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  }
  function showToast(message) {
    const toast = document.querySelector('.toast');
    toast.textContent = message; toast.classList.add('show');
    clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove('show'), 2200);
  }
  document.addEventListener('click', event => {
    const add = event.target.closest('[data-add]');
    if (add) {
      const id = add.dataset.add;
      cart[id] = (Number(cart[id]) || 0) + 1;
      renderCart(); showToast(`${findDish(id).name} added to your order`);
    }
    const quantityButton = event.target.closest('[data-quantity]');
    if (quantityButton) {
      const id = quantityButton.dataset.quantity;
      cart[id] = (Number(cart[id]) || 0) + Number(quantityButton.dataset.step);
      if (cart[id] <= 0) delete cart[id];
      renderCart();
    }
    const removeButton = event.target.closest('[data-remove]');
    if (removeButton) { delete cart[removeButton.dataset.remove]; renderCart(); }
  });
  document.querySelector('.cart-trigger').addEventListener('click', openCart);
  document.querySelector('.drawer-close').addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);
  document.querySelector('.continue-shopping').addEventListener('click', () => { closeCart(); document.querySelector('#menu').scrollIntoView({ behavior: 'smooth' }); });
  renderCart();

  // Shared accessible confirmation modal for reservations and mock checkout.
  const modal = document.querySelector('#confirmation-modal');
  function openModal({ title, message, summary }) {
    document.querySelector('#modal-title').innerHTML = title;
    document.querySelector('.modal-message').textContent = message;
    document.querySelector('.modal-summary').innerHTML = summary || '';
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll'); modal.querySelector('.modal-done').focus();
  }
  function closeModal() {
    modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true');
    if (!cartDrawer.classList.contains('open') && !document.querySelector('.lightbox').classList.contains('open')) document.body.classList.remove('no-scroll');
  }
  modal.querySelectorAll('.modal-close,.modal-done').forEach(button => button.addEventListener('click', closeModal));
  modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
  document.querySelector('.checkout-button').addEventListener('click', () => {
    if (!Object.keys(cart).length) return;
    const total = document.querySelector('.total').textContent;
    closeCart();
    openModal({ title: 'Order is <em>in motion.</em>', message: 'Thanks for choosing our kitchen. This is a demo checkout, so no payment has been taken.', summary: `Your order total is <strong>${total}</strong>. Our team would have it ready for pickup shortly.` });
    cart = {}; renderCart();
  });

  // Reservation form: native required/email checks plus no-past-date rule.
  const reservationForm = document.querySelector('#reservation-form');
  const dateInput = reservationForm.elements.date;
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split('T')[0];
  dateInput.min = localToday;
  reservationForm.addEventListener('submit', event => {
    event.preventDefault();
    const error = reservationForm.querySelector('.form-error');
    error.textContent = '';
    if (!reservationForm.reportValidity()) return;
    if (dateInput.value < localToday) { error.textContent = 'Please choose today or a future date.'; dateInput.focus(); return; }
    const data = new FormData(reservationForm);
    const name = String(data.get('name')).trim();
    const guestText = data.get('guests');
    const requests = String(data.get('requests') || '').trim();
    openModal({
      title: 'You’re on <em>the list.</em>',
      message: `Thank you, ${name}. Your table request is confirmed — we look forward to welcoming you.`,
      summary: `<strong>${guestText}</strong> · ${data.get('date')} at <strong>${data.get('time')}</strong>${requests ? `<br>Note: ${escapeHTML(requests)}` : ''}`
    });
    reservationForm.reset(); dateInput.min = localToday;
  });
  function escapeHTML(value) { return value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]); }

  // Newsletter validation relies on the browser's email validity and gives inline feedback.
  const newsletterForm = document.querySelector('#newsletter-form');
  newsletterForm.addEventListener('submit', event => {
    event.preventDefault();
    const input = newsletterForm.querySelector('input');
    const message = document.querySelector('.newsletter-message');
    if (!input.checkValidity()) { input.reportValidity(); message.textContent = 'Please enter a valid email address.'; return; }
    message.textContent = 'You’re on the list. Watch your inbox for a little note from us.';
    newsletterForm.reset();
  });

  // Lightbox with keyboard support, click navigation and Escape to close.
  const lightbox = document.querySelector('.lightbox');
  const galleryButtons = [...document.querySelectorAll('.gallery-item')];
  const lightboxImage = lightbox.querySelector('img');
  let galleryIndex = 0;
  function showGalleryImage(index) {
    galleryIndex = (index + galleryButtons.length) % galleryButtons.length;
    const button = galleryButtons[galleryIndex];
    lightboxImage.src = button.dataset.full;
    lightboxImage.alt = button.querySelector('img').alt;
    lightbox.querySelector('.lightbox-count').textContent = `${String(galleryIndex + 1).padStart(2, '0')} / ${String(galleryButtons.length).padStart(2, '0')}`;
  }
  function openLightbox(index) { showGalleryImage(index); lightbox.classList.add('open'); lightbox.setAttribute('aria-hidden', 'false'); document.body.classList.add('no-scroll'); lightbox.querySelector('.lightbox-close').focus(); }
  function closeLightbox() { lightbox.classList.remove('open'); lightbox.setAttribute('aria-hidden', 'true'); if (!cartDrawer.classList.contains('open') && !modal.classList.contains('open')) document.body.classList.remove('no-scroll'); }
  galleryButtons.forEach((button, index) => button.addEventListener('click', () => openLightbox(index)));
  lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
  lightbox.querySelector('.lightbox-prev').addEventListener('click', () => showGalleryImage(galleryIndex - 1));
  lightbox.querySelector('.lightbox-next').addEventListener('click', () => showGalleryImage(galleryIndex + 1));
  lightbox.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });

  // Testimonial carousel, including dots and a gentle auto-advance.
  const reviews = [
    { quote: '“The kind of place that makes an ordinary Tuesday feel like a celebration. Every plate was thoughtful, and somehow the bread was the best thing I’ve ever tasted.”', name: 'Avery M.', location: 'BROOKLYN, NY · DINED LAST WEEK', initials: 'AM' },
    { quote: '“A warm welcome, a beautiful room, and food that tastes like someone really cares. The roasted carrots alone are worth the trip.”', name: 'Jordan R.', location: 'QUEENS, NY · DINED 2 WEEKS AGO', initials: 'JR' },
    { quote: '“We came for a birthday and stayed until closing. The team made the night feel personal, and the olive oil cake was unforgettable.”', name: 'Priya S.', location: 'MANHATTAN, NY · DINED THIS MONTH', initials: 'PS' },
    { quote: '“An absolute neighborhood gem. Seasonal, generous, and never trying too hard — exactly the kind of restaurant you want to come back to.”', name: 'Noah K.', location: 'JERSEY CITY, NJ · DINED LAST MONTH', initials: 'NK' }
  ];
  let reviewIndex = 0;
  const dotsWrap = document.querySelector('.review-dots');
  dotsWrap.innerHTML = reviews.map((_, index) => `<button class="review-dot ${index === 0 ? 'active' : ''}" aria-label="Show review ${index + 1}" data-review="${index}"></button>`).join('');
  function showReview(index) {
    reviewIndex = (index + reviews.length) % reviews.length;
    const review = reviews[reviewIndex];
    document.querySelector('#review-quote').textContent = review.quote;
    document.querySelector('#review-name').textContent = review.name;
    document.querySelector('#review-location').textContent = review.location;
    document.querySelector('#review-avatar').textContent = review.initials;
    dotsWrap.querySelectorAll('.review-dot').forEach((dot, dotIndex) => dot.classList.toggle('active', dotIndex === reviewIndex));
  }
  document.querySelector('.review-prev').addEventListener('click', () => showReview(reviewIndex - 1));
  document.querySelector('.review-next').addEventListener('click', () => showReview(reviewIndex + 1));
  dotsWrap.addEventListener('click', event => { const dot = event.target.closest('[data-review]'); if (dot) showReview(Number(dot.dataset.review)); });
  let reviewTimer = setInterval(() => showReview(reviewIndex + 1), 6500);
  document.querySelector('#reviews').addEventListener('mouseenter', () => clearInterval(reviewTimer));
  document.querySelector('#reviews').addEventListener('mouseleave', () => { clearInterval(reviewTimer); reviewTimer = setInterval(() => showReview(reviewIndex + 1), 6500); });

  // Mobile navigation and current-section highlighting.
  const menuToggle = document.querySelector('.menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  function closeNav() { navMenu.classList.remove('open'); menuToggle.classList.remove('open'); menuToggle.setAttribute('aria-expanded', 'false'); menuToggle.setAttribute('aria-label', 'Open navigation menu'); }
  menuToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open'); menuToggle.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen)); menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
  });
  navMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeNav));
  const sections = [...document.querySelectorAll('main section[id]')];
  const navLinks = [...navMenu.querySelectorAll('a')];
  if ('IntersectionObserver' in window) {
    const activeObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`));
    }), { rootMargin: '-30% 0px -60% 0px', threshold: 0 });
    sections.forEach(section => activeObserver.observe(section));
  }

  // Scroll reveals and counters activate only once the user reaches them.
  const revealElements = document.querySelectorAll('.reveal');
  const counters = document.querySelectorAll('.counter');
  function animateCounter(counter) {
    if (counter.dataset.done) return;
    counter.dataset.done = 'true';
    const target = Number(counter.dataset.target);
    const duration = 1250;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = Math.round(target * eased);
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      entry.target.querySelectorAll('.counter').forEach(animateCounter);
      if (entry.target.classList.contains('counter')) animateCounter(entry.target);
      revealObserver.unobserve(entry.target);
    }), { threshold: 0.12 });
    revealElements.forEach(element => revealObserver.observe(element));
    counters.forEach(counter => revealObserver.observe(counter));
  } else {
    revealElements.forEach(element => element.classList.add('is-visible'));
    counters.forEach(animateCounter);
  }

  // Theme preference persists for subsequent visits.
  const themeToggle = document.querySelector('.theme-toggle');
  let savedTheme = 'dark';
  try { savedTheme = localStorage.getItem('saffron-ember-theme') || 'dark'; } catch { /* Ignore storage failures. */ }
  if (savedTheme === 'light') document.body.classList.add('light-theme');
  function updateThemeIcon() { document.querySelector('.theme-icon').textContent = document.body.classList.contains('light-theme') ? '☾' : '☼'; }
  updateThemeIcon();
  themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    const theme = document.body.classList.contains('light-theme') ? 'light' : 'dark';
    try { localStorage.setItem('saffron-ember-theme', theme); } catch { /* Keep theme for this session if storage is unavailable. */ }
    updateThemeIcon();
  });

  // Back-to-top visibility and global keyboard shortcuts.
  const backToTop = document.querySelector('.back-to-top');
  window.addEventListener('scroll', () => backToTop.classList.toggle('visible', window.scrollY > 500), { passive: true });
  backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeCart(); closeModal(); closeLightbox(); closeNav();
    }
    if (lightbox.classList.contains('open')) {
      if (event.key === 'ArrowLeft') showGalleryImage(galleryIndex - 1);
      if (event.key === 'ArrowRight') showGalleryImage(galleryIndex + 1);
    }
  });
})();
