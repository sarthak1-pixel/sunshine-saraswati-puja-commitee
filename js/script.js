/**
 * Sunshine Enclave Saraswati Puja Committee
 * Official JavaScript Suite
 * High-performance, Zero-dependency, Mobile-Optimized
 */

document.addEventListener('DOMContentLoaded', () => {
  // Clear any previously saved theme to ensure clean Royal Maroon theme
  try {
    localStorage.removeItem('puja_theme_choice');
    localStorage.removeItem('puja_layout_choice');
  } catch (e) {}

  // Initialize core subsystems
  initCountdown();
  initPetalsCanvas();
  initScheduleTabs();
  initGalleryLightbox();
  initUPIPortal();
  initNavigation();
  initScrollEffects();
});

/* ==========================================================================
   1. DYNAMIC FESTIVAL COUNTDOWN
   ========================================================================== */
function initCountdown() {
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');
  const statusNote = document.getElementById('countdown-status-note');

  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  // Saraswati Puja Murti Aagman: Wednesday, February 10, 2027 17:00:00
  let targetDate = new Date("February 10, 2027 17:00:00").getTime();
  const now = new Date().getTime();

  // If the target has passed, dynamically project to next Basant Panchami or show active celebration
  if (now > targetDate + (4 * 24 * 60 * 60 * 1000)) {
    const nextYear = new Date().getFullYear() + 1;
    targetDate = new Date(`January 31, ${nextYear} 17:00:00`).getTime();
  }

  function updateTimer() {
    const currentTime = new Date().getTime();
    const diff = targetDate - currentTime;

    if (diff <= 0 && diff > -(4 * 24 * 60 * 60 * 1000)) {
      // Festival currently active!
      daysEl.innerText = "00";
      hoursEl.innerText = "00";
      minutesEl.innerText = "00";
      secondsEl.innerText = "00";
      if (statusNote) {
        statusNote.innerHTML = "<span style='color:#FDE047; font-weight:700;'>🎉 Shubh Saraswati Puja Mahotsav in Progress!</span>";
      }
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    daysEl.innerText = days < 10 ? '0' + days : days;
    hoursEl.innerText = hours < 10 ? '0' + hours : hours;
    minutesEl.innerText = minutes < 10 ? '0' + minutes : minutes;
    secondsEl.innerText = seconds < 10 ? '0' + seconds : seconds;
  }

  setInterval(updateTimer, 1000);
  updateTimer();
}

/* ==========================================================================
   2. FLOATING MARIGOLD & JASMINE PETALS (HTML5 CANVAS)
   ========================================================================== */
let petalsActive = true;
function initPetalsCanvas() {
  const canvas = document.getElementById('petals-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  // Petal Colors: Basanti Yellow, Saffron/Marigold Orange, Pearl White
  const petalColors = ['#F59E0B', '#FBBF24', '#FEF08A', '#FFFDF5', '#FCD34D'];
  const petalCount = window.innerWidth < 768 ? 20 : 40;
  const petals = [];

  class Petal {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : -20;
      this.size = Math.random() * 8 + 6;
      this.color = petalColors[Math.floor(Math.random() * petalColors.length)];
      this.speedY = Math.random() * 1.2 + 0.8;
      this.speedX = Math.random() * 0.8 - 0.4;
      this.angle = Math.random() * 360;
      this.spin = (Math.random() - 0.5) * 2;
      this.opacity = Math.random() * 0.5 + 0.35;
    }

    update() {
      this.y += this.speedY;
      this.x += Math.sin(this.angle * Math.PI / 180) * 0.6 + this.speedX;
      this.angle += this.spin;

      if (this.y > height + 20) {
        this.reset();
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle * Math.PI / 180);
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle = this.color;

      // Draw graceful petal shape
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-this.size / 2, -this.size / 2, -this.size / 2, -this.size, 0, -this.size);
      ctx.bezierCurveTo(this.size / 2, -this.size, this.size / 2, -this.size / 2, 0, 0);
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < petalCount; i++) {
    petals.push(new Petal());
  }

  function render() {
    if (petalsActive) {
      ctx.clearRect(0, 0, width, height);
      petals.forEach(p => {
        p.update();
        p.draw();
      });
    }
    requestAnimationFrame(render);
  }
  render();

  // Spawn petal on user touch or click
  window.addEventListener('pointerdown', (e) => {
    if (petals.length < 60) {
      for (let i = 0; i < 4; i++) {
        const p = new Petal();
        p.x = e.clientX + (Math.random() - 0.5) * 40;
        p.y = e.clientY + (Math.random() - 0.5) * 40;
        p.speedY = Math.random() * 2 + 1;
        petals.push(p);
        setTimeout(() => {
          const idx = petals.indexOf(p);
          if (idx !== -1) petals.splice(idx, 1);
        }, 6000);
      }
    }
  }, { passive: true });
}

/* ==========================================================================
   3. WEB AUDIO SYNTHESIS (AUTHENTIC BRASS BELL & MEDITATIVE DRONE)
   Zero external audio files required! 100% reliable anywhere.
   ========================================================================== */
let audioCtx = null;
let droneActive = false;
let droneNodes = [];

function getAudioContext() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContext();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Realistic Temple Brass Bell Synthesis
function playTempleBell() {
  const ctx = getAudioContext();
  const now = ctx.currentTime;

  // Authentic brass bell harmonic ratios
  const bellFrequencies = [520, 1045, 1560, 2600, 3120];
  const bellGains = [0.45, 0.25, 0.15, 0.08, 0.04];
  const decayTimes = [2.8, 2.2, 1.6, 1.1, 0.7];

  bellFrequencies.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq + (Math.random() * 4 - 2), now);

    gain.gain.setValueAtTime(bellGains[i], now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + decayTimes[i]);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + decayTimes[i]);
  });
}

// Meditative Tanpura / Flute Ambient Synthesizer
function toggleAmbientAudio() {
  const audioBtn = document.getElementById('ambient-audio-btn');
  const ctx = getAudioContext();

  if (droneActive) {
    // Stop drone
    droneNodes.forEach(node => {
      try { node.stop(); } catch(e) {}
    });
    droneNodes = [];
    droneActive = false;
    if (audioBtn) {
      audioBtn.classList.remove('playing');
      audioBtn.setAttribute('title', 'Play Saraswati Chanting & Flute Ambience');
    }
    showToast("Devotional background ambience paused");
  } else {
    // Start sacred meditative drone (Tuning: Sa-Pa in D)
    const baseFreq = 146.83; // D3 note
    const notes = [baseFreq, baseFreq * 1.5, baseFreq * 2, baseFreq * 2.25]; // Sa, Pa, high Sa, Ga

    droneNodes = [];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      // Gentle tremolo
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.setValueAtTime(0.2 + idx * 0.1, ctx.currentTime);
      lfoGain.gain.setValueAtTime(0.04, ctx.currentTime);
      lfo.connect(lfoGain.gain);

      gain.gain.setValueAtTime(0.035 / notes.length, ctx.currentTime);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      lfo.start();
      droneNodes.push(osc, lfo);
    });

    droneActive = true;
    if (audioBtn) {
      audioBtn.classList.add('playing');
      audioBtn.setAttribute('title', 'Pause Ambience');
    }
    showToast("🌸 Now Playing: Saraswati Devotional Ambience");
  }
}

function initAudioSystem() {
  const audioBtn = document.getElementById('ambient-audio-btn');
  if (audioBtn) {
    audioBtn.addEventListener('click', () => {
      toggleAmbientAudio();
    });
  }
}

/* ==========================================================================
   5. PUJA SCHEDULE & TIMELINE TABS + ADD TO CALENDAR
   ========================================================================== */
function initScheduleTabs() {
  const tabBtns = document.querySelectorAll('.schedule-tab-btn');
  const eventCards = document.querySelectorAll('.event-card');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      eventCards.forEach(card => {
        if (filter === 'all' || card.getAttribute('data-day') === filter) {
          card.style.display = 'flex';
          card.classList.add('reveal', 'active');
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // Calendar Links setup
  const addCalBtns = document.querySelectorAll('.btn-add-cal');
  addCalBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const title = encodeURIComponent(btn.getAttribute('data-event-title') || 'Sunshine Enclave Saraswati Puja');
      const details = encodeURIComponent(btn.getAttribute('data-event-details') || 'Join us for auspicious celebrations at Sunshine Enclave, Dimna, Mango, Jamshedpur.');
      const location = encodeURIComponent('Sunshine Enclave, Dimna, Mango, Jamshedpur, Jharkhand');
      const start = btn.getAttribute('data-start') || '20270211T080000Z';
      const end = btn.getAttribute('data-end') || '20270211T120000Z';

      const googleCalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${start}/${end}&details=${details}&location=${location}`;
      window.open(googleCalUrl, '_blank');
    });
  });

  // WhatsApp Share Event
  const shareEventBtns = document.querySelectorAll('.btn-share-event');
  shareEventBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const title = btn.getAttribute('data-event-title') || 'Saraswati Puja Event';
      const text = encodeURIComponent(`🌸 Join us for ${title} at Sunshine Enclave Saraswati Puja Committee, Dimna, Mango, Jamshedpur! All devotees and families are cordially invited.`);
      window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
    });
  });
}

/* ==========================================================================
   6. INTERACTIVE UPI CONTRIBUTION PORTAL
   ========================================================================== */
const UPI_CONFIG = {
  vpa: 'meranaamaditya@oksbi',
  name: 'Sunshine Puja Committee'
};

function initUPIPortal() {
  const chips = document.querySelectorAll('.chip-btn');
  const customInput = document.getElementById('custom-donation-amount');
  const qrImg = document.getElementById('upi-qr-image');
  const amountBadge = document.getElementById('current-amount-badge');
  const upiDeepLinkBtn = document.getElementById('btn-open-upi-app');
  const copyUpiBtn = document.getElementById('btn-copy-upi');

  let currentAmount = 501; // Default popular amount

  function updatePaymentDetails(amount) {
    currentAmount = amount;
    if (amountBadge) {
      amountBadge.innerText = `Selected Amount: ₹${amount}`;
    }

    // Dynamic QR URL with exact amount
    const upiUrl = `upi://pay?pa=${encodeURIComponent(UPI_CONFIG.vpa)}&pn=${encodeURIComponent(UPI_CONFIG.name)}&am=${amount}&cu=INR`;
    if (qrImg) {
      qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiUrl)}`;
    }

    if (upiDeepLinkBtn) {
      upiDeepLinkBtn.setAttribute('href', upiUrl);
    }
  }

  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      chips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');

      const amount = parseInt(chip.getAttribute('data-amount'), 10);
      if (customInput) customInput.value = '';
      updatePaymentDetails(amount);
    });
  });

  if (customInput) {
    customInput.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      if (!isNaN(val) && val > 0) {
        chips.forEach(c => c.classList.remove('active'));
        updatePaymentDetails(val);
      }
    });
  }

  if (copyUpiBtn) {
    copyUpiBtn.addEventListener('click', () => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(UPI_CONFIG.vpa).then(() => {
          showToast("✅ UPI ID Copied: " + UPI_CONFIG.vpa);
          copyUpiBtn.innerHTML = "<i class='fas fa-check'></i> Copied!";
          setTimeout(() => {
            copyUpiBtn.innerHTML = "<i class='far fa-copy'></i> Copy UPI ID: " + UPI_CONFIG.vpa;
          }, 2500);
        });
      } else {
        showToast("UPI ID: " + UPI_CONFIG.vpa);
      }
    });
  }

  // Initialize with ₹501
  updatePaymentDetails(501);
}

/* ==========================================================================
   8. VISUAL CHRONICLE & LIGHTBOX GALLERY
   ========================================================================== */
function initGalleryLightbox() {
  const filterBtns = document.querySelectorAll('.gallery-filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');

  let currentIndex = 0;
  const visibleItems = [];

  function updateVisibleItems() {
    visibleItems.length = 0;
    galleryItems.forEach(item => {
      if (item.style.display !== 'none') {
        visibleItems.push(item);
      }
    });
  }
  updateVisibleItems();

  // Category Filtering
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const cat = btn.getAttribute('data-category');

      galleryItems.forEach(item => {
        if (cat === 'all' || item.getAttribute('data-category') === cat) {
          item.style.display = 'block';
        } else {
          item.style.display = 'none';
        }
      });
      updateVisibleItems();
    });
  });

  // Open Lightbox
  galleryItems.forEach((item) => {
    item.addEventListener('click', () => {
      const idx = visibleItems.indexOf(item);
      if (idx !== -1) {
        openLightboxAt(idx);
      }
    });
  });

  function openLightboxAt(index) {
    if (!lightbox || visibleItems.length === 0) return;
    currentIndex = (index + visibleItems.length) % visibleItems.length;

    const item = visibleItems[currentIndex];
    const img = item.querySelector('img');
    const caption = item.querySelector('.gallery-caption');
    const year = item.querySelector('.gallery-year');

    if (lightboxImg && img) {
      lightboxImg.src = img.src;
    }
    if (lightboxCaption) {
      lightboxCaption.innerHTML = (caption ? caption.innerText : '') + (year ? ` • <span style="color:#FDE047">${year.innerText}</span>` : '');
    }

    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  if (prevBtn) prevBtn.addEventListener('click', () => openLightboxAt(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => openLightboxAt(currentIndex + 1));

  // Close on outside click
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (!lightbox || !lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openLightboxAt(currentIndex - 1);
    if (e.key === 'ArrowRight') openLightboxAt(currentIndex + 1);
  });

  // Touch Swipe for Mobile Lightbox
  let touchStartX = 0;
  if (lightbox) {
    lightbox.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightbox.addEventListener('touchend', (e) => {
      const touchEndX = e.changedTouches[0].screenX;
      if (touchStartX - touchEndX > 50) {
        openLightboxAt(currentIndex + 1); // Swipe left -> Next
      } else if (touchEndX - touchStartX > 50) {
        openLightboxAt(currentIndex - 1); // Swipe right -> Prev
      }
    }, { passive: true });
  }
}

/* ==========================================================================
   10. NAVIGATION, DRAWER & ACTIVE SPY
   ========================================================================== */
function initNavigation() {
  const header = document.querySelector('.header-nav');
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const drawerLinks = document.querySelectorAll('.drawer-nav-links a');
  const bottomNavItems = document.querySelectorAll('.bottom-nav-item');
  const backToTopBtn = document.getElementById('btn-back-to-top');

  // Toggle Drawer
  function toggleDrawer(open) {
    if (drawer && backdrop && menuToggle) {
      drawer.classList.toggle('active', open);
      backdrop.classList.toggle('active', open);
      menuToggle.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    }
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      const isOpen = drawer && drawer.classList.contains('active');
      toggleDrawer(!isOpen);
    });
  }

  if (backdrop) {
    backdrop.addEventListener('click', () => toggleDrawer(false));
  }

  drawerLinks.forEach(link => {
    link.addEventListener('click', () => toggleDrawer(false));
  });

  // Back to Top button
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Scroll Listener for Header Shadow and Back to Top
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    if (header) {
      header.classList.toggle('scrolled', scrollY > 40);
    }
    if (backToTopBtn) {
      backToTopBtn.classList.toggle('show', scrollY > 400);
    }
  }, { passive: true });

  // Scroll Spy for Bottom Nav & Desktop Nav
  const sections = document.querySelectorAll('section[id]');
  window.addEventListener('scroll', () => {
    let current = '';
    const scrollPos = window.scrollY + 160;

    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        current = sec.getAttribute('id');
      }
    });

    bottomNavItems.forEach(item => {
      const href = item.getAttribute('href');
      if (href === '#' + current) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  }, { passive: true });
}

/* ==========================================================================
   11. SCROLL REVEAL & TOAST
   ========================================================================== */
function initScrollEffects() {
  const reveals = document.querySelectorAll('.reveal');

  function checkReveal() {
    const windowHeight = window.innerHeight;
    reveals.forEach(el => {
      const top = el.getBoundingClientRect().top;
      if (top < windowHeight - 80) {
        el.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', checkReveal, { passive: true });
  checkReveal();
}

function showToast(message) {
  let toast = document.getElementById('global-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'global-toast';
    toast.className = 'toast-notification';
    document.body.appendChild(toast);
  }

  toast.innerHTML = `<i class="fas fa-om"></i> <span>${message}</span>`;
  toast.classList.add('active');

  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove('active');
  }, 3200);
}
