window.selectColor = function (productId, colorIndex, element) {
  const container = element.closest('[data-color-container]');
  if (!container) return;

  const swatches = container.querySelectorAll('.color-swatch');
  swatches.forEach((swatch, index) => {
    swatch.style.boxShadow = index === colorIndex ? '0 0 0 1px white, 0 0 0 2px black' : 'none';
  });

  const variantId = element.dataset.variantId;
  if (variantId) {
    console.log('Selected variant:', variantId);
  }
};

// DESKTOP SLIDER SCROLL
window.scrollProducts = function (direction) {
  const slider = document.getElementById('desktop-slider');
  if (!slider) return;

  slider.scrollBy({
    left: direction * 300,
    behavior: 'smooth',
  });
};

// SLIDER DRAG HANDLER CLASS
class SliderDragHandler {
  constructor(element, options = {}) {
    this.element = element;
    this.isDown = false;
    this.startX = 0;
    this.scrollLeft = 0;
    this.velocity = 0;
    this.lastX = 0;
    this.lastTime = 0;
    this.momentumAnimation = null;
    this.walkMultiplier = options.walkMultiplier || 1.5;
    this.momentumMultiplier = options.momentumMultiplier || 15;
    this.friction = options.friction || 0.95;
    this.minVelocity = options.minVelocity || 0.1;

    this.init();
  }

  init() {
    this.element.addEventListener('mousedown', this.handleMouseDown.bind(this));
    this.element.addEventListener('mouseleave', this.handleMouseEnd.bind(this));
    this.element.addEventListener('mouseup', this.handleMouseEnd.bind(this));
    this.element.addEventListener('mousemove', this.handleMouseMove.bind(this));

    // Prevent image dragging
    const images = this.element.querySelectorAll('img');
    images.forEach((img) => {
      img.addEventListener('dragstart', (e) => e.preventDefault());
    });
  }

  handleMouseDown(e) {
    this.isDown = true;
    this.element.classList.add('active');
    this.startX = e.pageX - this.element.offsetLeft;
    this.scrollLeft = this.element.scrollLeft;
    this.velocity = 0;
    this.lastX = e.pageX;
    this.lastTime = Date.now();
    this.element.style.scrollBehavior = 'auto';
    cancelAnimationFrame(this.momentumAnimation);
  }

  handleMouseEnd() {
    if (!this.isDown) return;
    this.isDown = false;
    this.element.classList.remove('active');
    this.applyMomentum();
  }

  handleMouseMove(e) {
    if (!this.isDown) return;
    e.preventDefault();

    const x = e.pageX - this.element.offsetLeft;
    const walk = (x - this.startX) * this.walkMultiplier;
    this.element.scrollLeft = this.scrollLeft - walk;

    // Calculate velocity for momentum
    const now = Date.now();
    const dt = now - this.lastTime;
    if (dt > 0) {
      this.velocity = (e.pageX - this.lastX) / dt;
    }
    this.lastX = e.pageX;
    this.lastTime = now;
  }

  applyMomentum() {
    if (Math.abs(this.velocity) > this.minVelocity) {
      this.element.scrollLeft -= this.velocity * this.momentumMultiplier;
      this.velocity *= this.friction;
      this.momentumAnimation = requestAnimationFrame(() => this.applyMomentum());
    }
  }
}

class MobileTouchHandler {
  constructor(element) {
    this.element = element;
    this.touchStartX = 0;
    this.scrollLeftStart = 0;
    this.isDown = false;
    this.startX = 0;
    this.scrollLeft = 0;

    this.init();
  }

  init() {
    // Touch events
    this.element.addEventListener('touchstart', this.handleTouchStart.bind(this));
    this.element.addEventListener('touchmove', this.handleTouchMove.bind(this));

    // Mouse events
    this.element.addEventListener('mousedown', this.handleMouseDown.bind(this));
    this.element.addEventListener('mouseleave', this.handleMouseEnd.bind(this));
    this.element.addEventListener('mouseup', this.handleMouseEnd.bind(this));
    this.element.addEventListener('mousemove', this.handleMouseMove.bind(this));
  }

  handleTouchStart(e) {
    this.touchStartX = e.touches[0].pageX;
    this.scrollLeftStart = this.element.scrollLeft;
  }

  handleTouchMove(e) {
    const touchX = e.touches[0].pageX;
    const diff = this.touchStartX - touchX;
    this.element.scrollLeft = this.scrollLeftStart + diff;
  }

  handleMouseDown(e) {
    this.isDown = true;
    this.element.classList.add('active');
    this.startX = e.pageX - this.element.offsetLeft;
    this.scrollLeft = this.element.scrollLeft;
  }

  handleMouseEnd() {
    this.isDown = false;
    this.element.classList.remove('active');
  }

  handleMouseMove(e) {
    if (!this.isDown) return;
    e.preventDefault();
    const x = e.pageX - this.element.offsetLeft;
    const walk = (x - this.startX) * 1.5;
    this.element.scrollLeft = this.scrollLeft - walk;
  }
}

function initializeFeaturedCollection() {
  // Initialize desktop slider with drag functionality
  const desktopSlider = document.getElementById('desktop-slider');
  if (desktopSlider) {
    new SliderDragHandler(desktopSlider, {
      walkMultiplier: 1.5,
      momentumMultiplier: 15,
      friction: 0.95,
      minVelocity: 0.1,
    });
  }

  // Initialize mobile container with touch/drag functionality
  const mobileContainer = document.getElementById('products-container-mobile');
  if (mobileContainer) {
    new MobileTouchHandler(mobileContainer);
  }

  const productCards = document.querySelectorAll('.product-card');
  productCards.forEach((card) => {
    card.addEventListener('dragstart', (e) => e.preventDefault());
  });
}

// SHOPIFY THEME EDITOR SUPPORT
function initializeThemeEditorSupport() {
  if (!window.Shopify?.designMode) return;

  const events = [
    'shopify:section:load',
    'shopify:section:unload',
    'shopify:section:select',
    'shopify:section:deselect',
  ];

  events.forEach((eventName) => {
    document.addEventListener(eventName, (event) => {
      const action = eventName.split(':')[2];
      console.log(`Section ${action}:`, event.detail.sectionId);

      if (action === 'load') {
        initializeFeaturedCollection();
      }
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initializeFeaturedCollection();
    initializeThemeEditorSupport();
  });
} else {
  initializeFeaturedCollection();
  initializeThemeEditorSupport();
}
