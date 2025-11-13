window.selectColor = function (productId, colorIndex, element) {
  const variantId = element.getAttribute('data-variant-id');
  const variantImage = element.getAttribute('data-variant-image');
  const variantPrice = element.getAttribute('data-variant-price');
  const variantUrl = element.getAttribute('data-variant-url');

  const container = element.closest('[data-color-container]');
  if (!container) {
    console.error('Color container bulunamadı!');
    return;
  }

  const swatches = container.querySelectorAll('.color-swatch');
  swatches.forEach((swatch) => {
    swatch.classList.remove('border-[1.5px]', 'border-black');
    swatch.classList.add('border', 'border-gray-300');
  });

  element.classList.remove('border', 'border-gray-300');
  element.classList.add('border-[1.5px]', 'border-black');

  const productCard = element.closest('.product-card');
  if (!productCard) {
    console.error('Product card bulunamadi');
    return;
  }

  // Update product links
  if (variantUrl) {
    const productLinks = productCard.querySelectorAll('.product-link');
    productLinks.forEach((link) => {
      link.href = variantUrl;
    });
  }

  // Update the image
  if (variantImage && variantImage !== 'null' && variantImage !== '' && variantImage !== 'undefined') {
    let img = productCard.querySelector(`img[data-product-id="${productId}"]`);

    if (!img) {
      img = productCard.querySelector('.product-image-container img');
    }

    if (!img) {
      img = productCard.querySelector('img');
    }

    if (img) {
      let imageUrl = variantImage.startsWith('//') ? 'https:' + variantImage : variantImage;

      const currentImageBase = img.src.split('?')[0];
      const newImageBase = imageUrl.split('?')[0];

      if (currentImageBase === newImageBase) {
        return;
      }

      const separator = imageUrl.includes('?') ? '&' : '?';
      imageUrl = imageUrl + separator + 't=' + Date.now();

      img.removeAttribute('srcset');
      img.removeAttribute('sizes');

      img.src = imageUrl;
    }
  }

  // Update price
  if (variantPrice && variantPrice !== 'null' && variantPrice !== '' && variantPrice !== 'undefined') {
    const priceElement = productCard.querySelector('.product-price');

    if (priceElement) {
      priceElement.textContent = variantPrice;
    } else {
      console.error('Fiyat elementi bulunamadi');
    }
  }
};

// DESKTOP SLIDER SCROLL
window.scrollProducts = function (direction) {
  const slider = document.getElementById('desktop-slider');
  if (!slider) return;
  slider.scrollBy({ left: direction * 300, behavior: 'smooth' });
};

// DRAG HANDLER (DESKTOP)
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
    const images = this.element.querySelectorAll('img');
    images.forEach((img) => img.addEventListener('dragstart', (e) => e.preventDefault()));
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

    const now = Date.now();
    const dt = now - this.lastTime;
    if (dt > 0) this.velocity = (e.pageX - this.lastX) / dt;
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

// TOUCH HANDLER (MOBILE)
class MobileTouchHandler {
  constructor(element) {
    this.element = element;
    this.init();
  }

  init() {
    const images = this.element.querySelectorAll('img');
    images.forEach((img) => {
      img.addEventListener('dragstart', (e) => e.preventDefault());
    });
  }
}

// INITIALIZATION
function initializeFeaturedCollection() {
  const desktopSlider = document.getElementById('desktop-slider');
  if (desktopSlider) {
    new SliderDragHandler(desktopSlider, {
      walkMultiplier: 1.5,
      momentumMultiplier: 15,
      friction: 0.95,
      minVelocity: 0.1,
    });
  }

  const mobileContainer = document.getElementById('products-container-mobile');
  if (mobileContainer) {
    new MobileTouchHandler(mobileContainer);
  }

  const productCards = document.querySelectorAll('.product-card');
  productCards.forEach((card) => card.addEventListener('dragstart', (e) => e.preventDefault()));

  // COLOR SWATCH CLICK HANDLER
  document.addEventListener('click', function (e) {
    const swatch = e.target.closest('.color-swatch');
    if (swatch) {
      e.preventDefault();
      e.stopPropagation();

      const variantUrl = swatch.getAttribute('data-variant-url');
      if (variantUrl) {
        window.location.href = variantUrl;
      }
    }
  });
}

// SHOPIFY THEME EDITOR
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
      if (action === 'load') initializeFeaturedCollection();
    });
  });
}

// DOM
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initializeFeaturedCollection();
    initializeThemeEditorSupport();
  });
} else {
  initializeFeaturedCollection();
  initializeThemeEditorSupport();
}
