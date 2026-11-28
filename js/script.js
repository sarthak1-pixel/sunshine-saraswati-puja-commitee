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
  initDaanReceipt();
  initWhatsAppHotline();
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
  window.currentPujaDonationAmount = 501;

  function updatePaymentDetails(amount) {
    currentAmount = amount;
    window.currentPujaDonationAmount = amount;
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
      backToTopBtn.classList.toggle('show', scrollY > 650);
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

/* ==========================================================================
   12. INSTANT DIGITAL DAAN RECEIPT (दान रसीद) & GOOGLE SHEET AUTOMATION
   ========================================================================== */

// Official Google Sheets Webhook URL for Sunshine Enclave Saraswati Puja Committee
// To activate: Deploy Google Apps Script (from GoogleSheet_Webhook_Code.gs) and paste the Web App URL below
const GOOGLE_SHEETS_WEBHOOK_URL = ''; // e.g. 'https://script.google.com/macros/s/.../exec'

// Log donation to Google Sheets Webhook and preserve in localStorage
function logDonationToGoogleSheet(data) {
  // 1. Permanent offline/browser backup in localStorage
  try {
    const existing = JSON.parse(localStorage.getItem('sespc_daan_records') || '[]');
    existing.unshift({
      ...data,
      timestamp: new Date().toISOString()
    });
    localStorage.setItem('sespc_daan_records', JSON.stringify(existing.slice(0, 200)));
  } catch (err) {
    console.warn('LocalStorage backup error:', err);
  }

  // 2. Dispatch to Google Sheets Web App if configured
  if (!GOOGLE_SHEETS_WEBHOOK_URL || GOOGLE_SHEETS_WEBHOOK_URL.includes('PASTE_')) {
    console.log('Google Sheets Webhook URL not configured yet. Record saved safely in browser localStorage.');
    return;
  }

  const payload = {
    timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
    receiptNo: data.receiptNo,
    name: data.name,
    phone: data.phone,
    address: data.address,
    amount: data.amount,
    amountWords: data.amountWords,
    sewa: data.sewa,
    utr: data.utr,
    status: 'Success'
  };

  fetch(GOOGLE_SHEETS_WEBHOOK_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  }).then(() => {
    console.log('Donation successfully recorded to Google Sheet.');
  }).catch((err) => {
    console.warn('Google Sheet logging error:', err);
  });
}

function initDaanReceipt() {
  const modal = document.getElementById('daan-receipt-modal');
  const openBtn = document.getElementById('btn-open-receipt-modal');
  const closeBtn = document.getElementById('btn-close-receipt-modal');
  const backdrop = document.getElementById('receipt-modal-backdrop');
  const form = document.getElementById('daan-receipt-form');

  const donorNameInput = document.getElementById('donor-name');
  const donorPhoneInput = document.getElementById('donor-phone');
  const donorAddressInput = document.getElementById('donor-address');
  const donorAmountInput = document.getElementById('donor-amount');
  const donorSewaSelect = document.getElementById('donor-sewa');
  const donorUtrInput = document.getElementById('donor-utr');

  const amountChips = document.querySelectorAll('.form-amount-chip');
  const templateRadioCards = document.querySelectorAll('.template-option-card');
  const rstButtons = document.querySelectorAll('.btn-rst-switch');
  const certContainer = document.getElementById('sacred-certificate');

  const formStep = document.getElementById('receipt-form-step');
  const viewStep = document.getElementById('receipt-view-step');
  const editBtn = document.getElementById('btn-edit-receipt');
  const printBtn = document.getElementById('btn-print-receipt');
  const downloadBtn = document.getElementById('btn-download-receipt-png');
  const shareBtn = document.getElementById('btn-share-receipt-whatsapp');
  const generateOnlyBtn = document.getElementById('btn-create-receipt-only');
  const createReceiptBtn = document.getElementById('btn-create-receipt');

  // Certificate display elements
  const certReceiptNo = document.getElementById('cert-receipt-no');
  const certDateText = document.getElementById('cert-date-text');
  const certDonorName = document.getElementById('cert-donor-name');
  const certDonorPhone = document.getElementById('cert-donor-phone');
  const certDonorAddress = document.getElementById('cert-donor-address');
  const certAmountNum = document.getElementById('cert-amount-num');
  const certAmountWords = document.getElementById('cert-amount-words');
  const certSewaName = document.getElementById('cert-sewa-name');
  const certUtrVal = document.getElementById('cert-utr-val');
  const certUtrRow = document.getElementById('cert-utr-row');

  let currentReceiptData = null;
  let activeTemplate = 'heritage'; // Finalised Official Committee Template (Template 1)
  let lastSubmitAction = 'pay'; // 'pay' (Opens UPI + generates) or 'generate' (receipt only)

  if (generateOnlyBtn) {
    generateOnlyBtn.addEventListener('click', () => {
      lastSubmitAction = 'generate';
      const flag = document.getElementById('utr-required-flag');
      if (flag) flag.style.display = 'inline';
      const utrVal = donorUtrInput ? donorUtrInput.value.trim() : '';
      if (!utrVal || utrVal.replace(/[^a-zA-Z0-9]/g, '').length < 10) {
        showToast('⚠️ Security Check: Please enter your 12-digit Bank UPI Reference / UTR to verify your payment.');
        if (donorUtrInput) {
          donorUtrInput.focus();
          donorUtrInput.style.borderColor = '#DC2626';
          donorUtrInput.style.boxShadow = '0 0 0 3px rgba(220, 38, 38, 0.2)';
        }
        return;
      }
      if (form) form.requestSubmit();
    });
  }

  if (createReceiptBtn) {
    createReceiptBtn.addEventListener('click', () => {
      lastSubmitAction = 'pay';
      const flag = document.getElementById('utr-required-flag');
      if (flag) flag.style.display = 'none';
      if (donorUtrInput) {
        donorUtrInput.style.borderColor = '';
        donorUtrInput.style.boxShadow = '';
      }
    });
  }

  // Form quick amount chips
  amountChips.forEach(chip => {
    chip.addEventListener('click', () => {
      amountChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const amt = chip.getAttribute('data-amt');
      if (donorAmountInput) donorAmountInput.value = amt;
    });
  });

  // Form template selector radio cards
  templateRadioCards.forEach(card => {
    card.addEventListener('click', () => {
      templateRadioCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      const radio = card.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
      activeTemplate = card.getAttribute('data-tpl') || 'modern';
    });
  });

  // View step template switcher toolbar
  rstButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      rstButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeTemplate = btn.getAttribute('data-tpl') || 'modern';
      if (certContainer) {
        certContainer.className = 'sacred-certificate theme-' + activeTemplate;
      }
      if (currentReceiptData) {
        currentReceiptData.template = activeTemplate;
      }
      showToast(`Switched to ${activeTemplate === 'modern' ? 'Modern Luxury' : activeTemplate === 'scroll' ? 'Royal Scroll' : 'Heritage'} Template`);
    });
  });

  // Open modal handler
  if (openBtn) {
    openBtn.addEventListener('click', () => {
      if (donorAmountInput) {
        donorAmountInput.value = window.currentPujaDonationAmount || 501;
        amountChips.forEach(chip => {
          chip.classList.toggle('active', chip.getAttribute('data-amt') === String(donorAmountInput.value));
        });
      }
      if (formStep && viewStep) {
        formStep.classList.add('active');
        viewStep.classList.remove('active');
      }
      if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
      if (donorNameInput) {
        setTimeout(() => donorNameInput.focus(), 200);
      }
    });
  }

  function closeModal() {
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (backdrop) backdrop.addEventListener('click', closeModal);

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
      closeModal();
    }
  });

  // Switch to Edit Mode
  if (editBtn) {
    editBtn.addEventListener('click', () => {
      if (formStep && viewStep) {
        viewStep.classList.remove('active');
        formStep.classList.add('active');
      }
    });
  }

  // Form Submit -> Generate Certificate & Save to Spreadsheet
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = donorNameInput ? donorNameInput.value.trim() : '';
      const phone = donorPhoneInput ? donorPhoneInput.value.trim() : '';
      const address = donorAddressInput ? donorAddressInput.value.trim() : '';
      const amount = donorAmountInput ? parseInt(donorAmountInput.value, 10) : 501;
      const sewa = donorSewaSelect ? donorSewaSelect.value : 'General Puja Sewa';
      const utr = donorUtrInput ? donorUtrInput.value.trim() : '';

      if (!name) {
        showToast('Please enter the devotee / contributor name.');
        donorNameInput.focus();
        return;
      }

      if (!phone) {
        showToast('Please enter contact / WhatsApp number.');
        if (donorPhoneInput) donorPhoneInput.focus();
        return;
      }

      if (!address) {
        showToast('Please enter house / flat address.');
        if (donorAddressInput) donorAddressInput.focus();
        return;
      }

      if (isNaN(amount) || amount < 11) {
        showToast('Please enter a valid contribution amount (min ₹11).');
        if (donorAmountInput) donorAmountInput.focus();
        return;
      }

      // Security & False Claim Prevention: Enforce UTR for prior payments
      const cleanUtr = utr.replace(/[^a-zA-Z0-9]/g, '');
      const isPriorClaim = lastSubmitAction === 'generate';

      if (isPriorClaim && (!cleanUtr || cleanUtr.length < 10)) {
        showToast('⚠️ Security Alert: Valid 12-digit Bank UPI Reference / UTR is mandatory for prior payments.');
        if (donorUtrInput) {
          donorUtrInput.focus();
          donorUtrInput.style.borderColor = '#DC2626';
          donorUtrInput.style.boxShadow = '0 0 0 3px rgba(220, 38, 38, 0.2)';
          const flag = document.getElementById('utr-required-flag');
          if (flag) flag.style.display = 'inline';
        }
        return;
      }

      // Generate unique receipt serial number
      const randNum = Math.floor(1000 + Math.random() * 9000);
      const year = new Date().getFullYear();
      const receiptNo = `SESPC-${year}-D${randNum}`;

      // Format date
      const now = new Date();
      const dateOptions = { day: '2-digit', month: 'short', year: 'numeric' };
      const dateText = now.toLocaleDateString('en-GB', dateOptions);

      // Amount in words
      const amountWords = numberToIndianWords(amount);

      currentReceiptData = {
        name,
        phone,
        address,
        amount,
        amountWords,
        sewa,
        utr: cleanUtr ? `UPI-REF-${cleanUtr}` : (isPriorClaim ? 'PENDING BANK RECONCILIATION' : 'VERIFIED LIVE UPI SESSION'),
        hasCustomUtr: Boolean(cleanUtr),
        receiptNo,
        dateText,
        template: activeTemplate,
        status: isPriorClaim ? `Prior Transfer (UTR: ${cleanUtr})` : 'Live Instant UPI Session'
      };

      // Automatically log to Google Sheet & LocalStorage
      logDonationToGoogleSheet(currentReceiptData);

      // Populate certificate DOM
      if (certDonorName) certDonorName.innerText = `Shri / Smt. ${name}`;
      if (certDonorPhone) certDonorPhone.innerText = phone;
      if (certDonorAddress) certDonorAddress.innerText = address;
      if (certAmountNum) certAmountNum.innerText = `₹${amount.toLocaleString('en-IN')}/-`;
      if (certAmountWords) certAmountWords.innerText = amountWords;
      if (certSewaName) certSewaName.innerText = sewa;
      if (certReceiptNo) certReceiptNo.innerText = receiptNo;
      if (certDateText) certDateText.innerText = dateText;

      if (certUtrVal) certUtrVal.innerText = currentReceiptData.utr;
      if (certUtrRow) {
        certUtrRow.style.display = currentReceiptData.hasCustomUtr ? 'flex' : 'none';
      }

      // Apply selected template class
      if (certContainer) {
        certContainer.className = 'sacred-certificate theme-' + activeTemplate;
      }

      // Synchronize view step toolbar buttons
      rstButtons.forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-tpl') === activeTemplate);
      });

      // Switch steps
      if (formStep && viewStep) {
        formStep.classList.remove('active');
        viewStep.classList.add('active');
      }

      showToast('Daan e-Receipt generated & recorded successfully! 🙏✨');

      // If user tapped "Pay via UPI & Generate", launch UPI on mobile immediately
      if (lastSubmitAction === 'pay') {
        const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
        if (isMobile) {
          const upiUrl = `upi://pay?pa=meranaamaditya@oksbi&pn=Sunshine%20Puja%20Committee&am=${amount}&cu=INR&tn=Puja%20Daan%20${receiptNo}`;
          setTimeout(() => {
            window.location.href = upiUrl;
          }, 450);
        }
      }
    });
  }

  // Print Receipt
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      window.print();
    });
  }

  // WhatsApp Share Receipt
  if (shareBtn) {
    shareBtn.addEventListener('click', () => {
      if (!currentReceiptData) return;
      const text = `🙏 *Jai Maa Saraswati!*\n\nI have proudly contributed to the sacred *Sunshine Enclave Saraswati Puja Mahotsav 2027* (Dimna, Jamshedpur).\n\n📜 *Official Daan e-Receipt:* ${currentReceiptData.receiptNo}\n👤 *Devotee:* ${currentReceiptData.name}\n📞 *Contact:* ${currentReceiptData.phone}\n🏡 *Address:* ${currentReceiptData.address}\n💰 *Amount:* ₹${currentReceiptData.amount.toLocaleString('en-IN')} (${currentReceiptData.amountWords})\n🌸 *Sewa:* ${currentReceiptData.sewa}\n\nJoin the celebration & contribute online:\n👉 https://sarthak1-pixel.github.io/sunshine-saraswati-puja-commitee/`;
      const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }

  // High-Resolution 2x PNG Export via HTML5 Canvas
  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      if (!currentReceiptData) return;
      downloadReceiptAsPNG(currentReceiptData);
    });
  }
}

// Convert Number to Indian Words format
function numberToIndianWords(num) {
  const n = parseInt(num, 10);
  if (isNaN(n) || n === 0) return 'Rupees Zero Only';

  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function convertTwo(v) {
    if (v < 20) return ones[v];
    return tens[Math.floor(v / 10)] + (v % 10 !== 0 ? ' ' + ones[v % 10] : '');
  }

  function convertThree(v) {
    let str = '';
    if (Math.floor(v / 100) > 0) {
      str += ones[Math.floor(v / 100)] + ' Hundred ';
      v %= 100;
    }
    if (v > 0) {
      str += (str.length > 0 ? 'and ' : '') + convertTwo(v);
    }
    return str.trim();
  }

  let words = '';
  const crore = Math.floor(n / 10000000);
  let rem = n % 10000000;
  const lakh = Math.floor(rem / 100000);
  rem %= 100000;
  const thousand = Math.floor(rem / 1000);
  rem %= 1000;

  if (crore > 0) words += convertThree(crore) + ' Crore ';
  if (lakh > 0) words += convertTwo(lakh) + ' Lakh ';
  if (thousand > 0) words += convertTwo(thousand) + ' Thousand ';
  if (rem > 0) words += convertThree(rem);

  return 'Rupees ' + words.trim() + ' Only';
}

// High-Resolution Multi-Template Canvas Renderer
function downloadReceiptAsPNG(data) {
  const canvas = document.getElementById('receipt-export-canvas') || document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 840;
  const ctx = canvas.getContext('2d');
  const tpl = data.template || 'heritage'; // Default to Finalised Template 1 (Heritage)
  const logoImg = document.getElementById('logo') || document.querySelector('.brand-emblem img');

  // Common Logo Draw Helper
  function drawLogo(cx, cy, r) {
    if (logoImg && logoImg.complete) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(logoImg, cx - r, cy - r, r * 2, r * 2);
      ctx.restore();

      ctx.strokeStyle = '#D4AF37';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  if (tpl === 'modern') {
    // =========================================================
    // TEMPLATE 2: MODERN LUXURY MEDAL (Split Dossier Layout)
    // =========================================================
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Top Modern Ribbon
    ctx.fillStyle = '#D4AF37';
    ctx.fillRect(0, 0, canvas.width, 14);
    ctx.fillStyle = '#7A0A10';
    ctx.fillRect(0, 14, canvas.width, 12);

    // Outer subtle border
    ctx.strokeStyle = '#E2D3B3';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 24, 44, canvas.width - 48, canvas.height - 68, 16);
    ctx.stroke();

    // Left Column Card (Devotee Dossier)
    ctx.fillStyle = '#FCFAF5';
    drawRoundedRect(ctx, 50, 70, 700, 720, 14);
    ctx.fill();
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Logo & Header inside Left Column
    drawLogo(105, 125, 36);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7A0A10';
    ctx.font = 'bold 24px Cinzel, Georgia, serif';
    ctx.fillText('SUNSHINE ENCLAVE PUJA COMMITTEE', 160, 120);
    ctx.fillStyle = '#5C4B4B';
    ctx.font = '600 13px Montserrat, sans-serif';
    ctx.fillText('Dimna, Mango, Jamshedpur • Estd. 2011 • Regd. Trust', 160, 142);

    // Banner
    ctx.fillStyle = '#7A0A10';
    drawRoundedRect(ctx, 75, 175, 650, 36, 6);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.font = 'bold 13px Cinzel, Georgia, serif';
    ctx.fillText('CERTIFICATE OF SACRED CONTRIBUTION (दान पावती)', 400, 198);

    // Devotee Info Table
    ctx.textAlign = 'left';
    ctx.fillStyle = '#B45309';
    ctx.font = 'bold 12px Montserrat, sans-serif';
    ctx.fillText('DEVOTEE & TRANSACTION RECORD:', 75, 240);

    const modernRows = [
      ['Full Name:', `Shri / Smt. ${data.name}`, true],
      ['Contact / Mobile:', data.phone, false],
      ['House Address:', data.address, false],
      ['Sacred Sewa:', data.sewa, true],
      ['Receipt No:', data.receiptNo, false],
      ['Transaction ID:', data.utr, false]
    ];

    let rowY = 275;
    modernRows.forEach(([lbl, val, isBold]) => {
      ctx.fillStyle = '#5C4B4B';
      ctx.font = '600 14px Montserrat, sans-serif';
      ctx.fillText(lbl, 75, rowY);

      ctx.fillStyle = isBold ? '#7A0A10' : '#1F1515';
      ctx.font = isBold ? 'bold 16px Cinzel, Georgia, serif' : '600 14px Montserrat, sans-serif';
      ctx.fillText(val, 240, rowY);

      ctx.strokeStyle = 'rgba(212, 175, 55, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(75, rowY + 14);
      ctx.lineTo(725, rowY + 14);
      ctx.stroke();

      rowY += 46;
    });

    // Blessing Note Card
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, 75, 570, 650, 185, 10);
    ctx.fill();
    ctx.strokeStyle = '#E5D8B8';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#B45309';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('॥ ॐ श्री सरस्वत्यै नमः ॥', 400, 610);
    ctx.fillStyle = '#5C4B4B';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('May the divine grace of Goddess Saraswati bless your home', 400, 645);
    ctx.fillText('with supreme wisdom, good health, and joyful prosperity.', 400, 672);

    ctx.font = 'bold 12px Montserrat, sans-serif';
    ctx.fillStyle = '#7A0A10';
    ctx.fillText('विद्या ददाति विनयं विनयाद् याति पात्रताम् ॥', 400, 715);

    // Right Column Card (Royal Maroon Summary)
    ctx.fillStyle = '#7A0A10';
    drawRoundedRect(ctx, 780, 70, 370, 720, 14);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FDE047';
    ctx.font = 'bold 13px Montserrat, sans-serif';
    ctx.fillText('CONTRIBUTION SUM', 965, 125);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 44px Cinzel, Georgia, serif';
    ctx.fillText(`₹${data.amount.toLocaleString('en-IN')}/-`, 965, 180);

    ctx.fillStyle = '#F8EFE4';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText(data.amountWords, 965, 215);

    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(815, 245);
    ctx.lineTo(1115, 245);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#D4AF37';
    ctx.font = '600 12px Montserrat, sans-serif';
    ctx.fillText('Date of Issuance:', 820, 275);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 15px Montserrat, sans-serif';
    ctx.fillText(data.dateText, 820, 298);

    ctx.fillStyle = '#D4AF37';
    ctx.font = '600 12px Montserrat, sans-serif';
    ctx.fillText('Location of Puja:', 820, 345);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 15px Montserrat, sans-serif';
    ctx.fillText('Dimna, Mango, Jamshedpur', 820, 368);

    ctx.fillStyle = '#D4AF37';
    ctx.font = '600 12px Montserrat, sans-serif';
    ctx.fillText('Verification Status:', 820, 415);
    ctx.fillStyle = '#86EFAC';
    ctx.font = 'bold 14px Montserrat, sans-serif';
    ctx.fillText('✓ Verified Digital Record', 820, 438);

    // 3D Medallion Seal
    ctx.save();
    ctx.translate(965, 545);
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 2]);
    ctx.beginPath();
    ctx.arc(0, 0, 51, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FDE047';
    ctx.font = 'bold 11px Montserrat, sans-serif';
    ctx.fillText('SUNSHINE', 0, -18);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px Cinzel, Georgia, serif';
    ctx.fillText('SEAL 2027', 0, 8);
    ctx.fillStyle = '#FDE047';
    ctx.font = 'bold 11px Montserrat, sans-serif';
    ctx.fillText('ESTD. 2011', 0, 26);
    ctx.restore();

    // Signatory on Right Card
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(830, 680);
    ctx.lineTo(1100, 680);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 14px Montserrat, sans-serif';
    ctx.fillText('Authorized Signatory', 965, 705);
    ctx.fillStyle = '#F8EFE4';
    ctx.font = '12px Montserrat, sans-serif';
    ctx.fillText('Sunshine Puja Committee, Dimna', 965, 725);

  } else if (tpl === 'scroll') {
    // =========================================================
    // TEMPLATE 3: ROYAL TEMPLE SCROLL (Prashasti Patra)
    // =========================================================
    ctx.fillStyle = '#FAF6ED';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#7A0A10';
    ctx.lineWidth = 6;
    ctx.strokeRect(26, 26, canvas.width - 52, canvas.height - 52);

    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(38, 38, canvas.width - 76, canvas.height - 76);

    // Top Temple Maroon Banner
    ctx.fillStyle = '#7A0A10';
    drawRoundedRect(ctx, 100, 50, 1000, 115, 10);
    ctx.fill();

    drawLogo(160, 108, 42);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#FDE047';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('॥ श्री गणेशाय नमः • श्री सरस्वत्यै नमः ॥', 620, 85);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 26px Cinzel, Georgia, serif';
    ctx.fillText('SUNSHINE ENCLAVE SARASWATI PUJA COMMITTEE', 620, 120);

    ctx.fillStyle = '#F8EFE4';
    ctx.font = '12px Montserrat, sans-serif';
    ctx.fillText('DIMNA, MANGO, JAMSHEDPUR • ESTABLISHED 2011 • REGISTRATION DEED NO. 48', 620, 144);

    // Ribbon
    ctx.fillStyle = '#D4AF37';
    drawRoundedRect(ctx, 320, 180, 560, 36, 6);
    ctx.fill();
    ctx.fillStyle = '#4A0307';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText('पावन दान व सहयोग प्रशस्ति पत्र (OFFICIAL DAAN PATRA)', 600, 203);

    // Sanskrit Blessing
    ctx.fillStyle = '#7A0A10';
    ctx.font = 'italic bold 15px Georgia, serif';
    ctx.fillText('सरस्वति नमस्तुभ्यं वरदे कामरूपिणि | विद्यारम्भं करिष्यामि सिद्धिर्भवतु मे सदा ॥', 600, 245);

    // Devotee Box
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, 80, 275, 1040, 120, 8);
    ctx.fill();
    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#7A0A10';
    ctx.font = 'bold 14px Montserrat, sans-serif';
    ctx.fillText('परम स्नेही दानदाता / Devotee Name:', 105, 310);

    ctx.font = 'bold 24px Cinzel, Georgia, serif';
    ctx.fillText(`Shri / Smt. ${data.name}`, 380, 310);

    ctx.strokeStyle = '#F3EBD8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(105, 335);
    ctx.lineTo(1095, 335);
    ctx.stroke();

    ctx.font = '600 13px Montserrat, sans-serif';
    ctx.fillStyle = '#5C4B4B';
    ctx.fillText('सम्पर्क सूत्र / Mobile:', 105, 368);
    ctx.fillStyle = '#1F1515';
    ctx.fillText(data.phone, 260, 368);

    ctx.fillStyle = '#5C4B4B';
    ctx.fillText('आवास का पता / House Address:', 530, 368);
    ctx.fillStyle = '#1F1515';
    ctx.fillText(data.address, 740, 368);

    // Financials Grid
    ctx.fillStyle = '#FCF9F2';
    drawRoundedRect(ctx, 80, 415, 1040, 130, 8);
    ctx.fill();
    ctx.strokeStyle = '#E2D3B3';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#5C4B4B';
    ctx.font = 'bold 14px Montserrat, sans-serif';
    ctx.fillText('सहयोग राशि / Donation Amount:', 105, 452);

    ctx.fillStyle = '#7A0A10';
    ctx.font = 'bold 24px Cinzel, Georgia, serif';
    ctx.fillText(`₹${data.amount.toLocaleString('en-IN')}/-`, 380, 452);

    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillStyle = '#5C4B4B';
    ctx.fillText(`(${data.amountWords})`, 540, 452);

    ctx.font = 'bold 14px Montserrat, sans-serif';
    ctx.fillText('पावन सेवा / Allocated Sewa:', 105, 492);
    ctx.fillStyle = '#1F1515';
    ctx.font = '600 14px Montserrat, sans-serif';
    ctx.fillText(data.sewa, 380, 492);

    ctx.fillStyle = '#5C4B4B';
    ctx.fillText('पावती क्रमांक / Receipt No:', 105, 524);
    ctx.fillStyle = '#7A0A10';
    ctx.font = 'bold 13px Montserrat, sans-serif';
    ctx.fillText(data.receiptNo, 290, 524);

    ctx.fillStyle = '#5C4B4B';
    ctx.font = '600 13px Montserrat, sans-serif';
    ctx.fillText('भुगतान संदर्भ / UTR No:', 580, 524);
    ctx.fillStyle = '#1F1515';
    ctx.fillText(data.utr, 740, 524);

    // Formal Gratitude text
    ctx.fillStyle = '#5C4B4B';
    ctx.font = '13px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('आपके द्वारा प्रदत्त यह पुण्य सहयोग समाज के बच्चों की शिक्षा एवं महाप्रसाद वितरण में सीधे उपयोग किया गया है।', 600, 580);
    ctx.fillStyle = '#7A0A10';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText('माँ सरस्वती आपके परिवार पर सदैव विद्या, विनय, बुद्धि एवं वैभव की कृपा वर्षा करती रहें।', 600, 608);

    // Seal & Signatures
    drawOfficialSeal(ctx, 160, 715);

    ctx.textAlign = 'right';
    ctx.strokeStyle = '#7A0A10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(820, 715);
    ctx.lineTo(1090, 715);
    ctx.stroke();

    ctx.fillStyle = '#7A0A10';
    ctx.font = 'bold 16px Montserrat, sans-serif';
    ctx.fillText('अध्यक्ष / सचिव (Authorized Signatory)', 1090, 740);
    ctx.fillStyle = '#5C4B4B';
    ctx.font = '13px Montserrat, sans-serif';
    ctx.fillText('सनशाइन एन्क्लेव सरस्वती पूजा समिति, डिमना, जमशेदपुर', 1090, 762);

  } else {
    // =========================================================
    // TEMPLATE 1: SACRED HERITAGE (Classic Gold Filigree)
    // =========================================================
    ctx.fillStyle = '#FFFDF8';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, canvas.width - 48, canvas.height - 48);

    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

    ctx.strokeStyle = 'rgba(122, 10, 16, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(44, 44, canvas.width - 88, canvas.height - 88);

    drawCornerFiligree(ctx, 48, 48);
    drawCornerFiligree(ctx, canvas.width - 48, 48, true, false);
    drawCornerFiligree(ctx, 48, canvas.height - 48, false, true);
    drawCornerFiligree(ctx, canvas.width - 48, canvas.height - 48, true, true);

    drawLogo(140, 120, 48);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#B45309';
    ctx.font = 'bold 18px Cinzel, Georgia, serif';
    ctx.fillText('॥ श्री सरस्वत्यै नमः ॥', 660, 85);

    ctx.fillStyle = '#7A0A10';
    ctx.font = 'bold 28px Cinzel, Georgia, serif';
    ctx.fillText('SUNSHINE ENCLAVE SARASWATI PUJA COMMITTEE', 660, 122);

    ctx.fillStyle = '#5C4B4B';
    ctx.font = '600 14px Montserrat, sans-serif';
    ctx.fillText('Dimna, Mango, Jamshedpur, Jharkhand • Regd. Estd. 2011', 660, 148);

    ctx.fillStyle = '#7A0A10';
    drawRoundedRect(ctx, 500, 165, 320, 30, 15);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 13px Cinzel, Georgia, serif';
    ctx.fillText('दान व सहयोग पावती • DAAN E-RECEIPT', 660, 185);

    // Meta Bar
    ctx.fillStyle = 'rgba(212, 175, 55, 0.12)';
    drawRoundedRect(ctx, 80, 215, 1040, 36, 6);
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.5)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = '#7A0A10';
    ctx.font = 'bold 14px Montserrat, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Receipt No: ${data.receiptNo}`, 105, 238);
    ctx.textAlign = 'right';
    ctx.fillText(`Issue Date: ${data.dateText}`, 1095, 238);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#5C4B4B';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText('With the divine grace of Maa Saraswati, gratefully acknowledging the sacred offering received from:', 600, 280);

    ctx.fillStyle = '#7A0A10';
    ctx.font = 'bold 30px Cinzel, Georgia, serif';
    ctx.fillText(`Shri / Smt. ${data.name}`, 600, 325);

    ctx.strokeStyle = '#D4AF37';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(350, 340);
    ctx.lineTo(850, 340);
    ctx.stroke();

    // 2-Column Details Box
    ctx.fillStyle = '#FCF9F2';
    drawRoundedRect(ctx, 90, 370, 1020, 185, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Divider down the middle
    ctx.strokeStyle = '#E5D8B8';
    ctx.beginPath();
    ctx.moveTo(600, 380);
    ctx.lineTo(600, 545);
    ctx.stroke();

    // Left Column
    ctx.textAlign = 'left';
    ctx.font = '600 14px Montserrat, sans-serif';
    ctx.fillStyle = '#5C4B4B';
    ctx.fillText('Contact / Mobile Number:', 115, 410);
    ctx.fillStyle = '#1F1515';
    ctx.fillText(data.phone, 320, 410);

    ctx.fillStyle = '#5C4B4B';
    ctx.fillText('House Address & Colony:', 115, 465);
    ctx.fillStyle = '#1F1515';
    ctx.fillText(data.address, 320, 465);

    ctx.fillStyle = '#5C4B4B';
    ctx.fillText('Payment Reference / UTR:', 115, 520);
    ctx.fillStyle = '#1F1515';
    ctx.fillText(data.utr, 320, 520);

    // Right Column
    ctx.fillStyle = '#5C4B4B';
    ctx.fillText('Amount Contributed:', 630, 410);
    ctx.fillStyle = '#7A0A10';
    ctx.font = 'bold 22px Cinzel, Georgia, serif';
    ctx.fillText(`₹${data.amount.toLocaleString('en-IN')}/-`, 810, 412);
    ctx.font = 'italic 12px Georgia, serif';
    ctx.fillStyle = '#5C4B4B';
    ctx.fillText(`(${data.amountWords})`, 890, 410);

    ctx.font = '600 14px Montserrat, sans-serif';
    ctx.fillStyle = '#5C4B4B';
    ctx.fillText('Sacred Sewa Cause:', 630, 465);
    ctx.fillStyle = '#1F1515';
    ctx.fillText(data.sewa, 810, 465);

    ctx.fillStyle = '#5C4B4B';
    ctx.fillText('Transaction Mode:', 630, 520);
    ctx.fillStyle = '#047857';
    ctx.font = 'bold 13px Montserrat, sans-serif';
    ctx.fillText('Instant UPI Transfer (Verified Record)', 810, 520);

    // Sanskrit Shloka Box
    ctx.fillStyle = 'rgba(254, 240, 138, 0.25)';
    drawRoundedRect(ctx, 160, 575, 880, 50, 6);
    ctx.fill();
    ctx.fillStyle = '#7A0A10';
    ctx.font = 'italic bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('विद्या ददाति विनयं विनयाद् याति पात्रताम् | पात्रत्वाद्धनमाप्नोति धनाद्धर्मं ततः सुखम् ॥', 600, 606);

    drawOfficialSeal(ctx, 200, 715);

    ctx.textAlign = 'right';
    ctx.strokeStyle = '#7A0A10';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(850, 715);
    ctx.lineTo(1080, 715);
    ctx.stroke();

    ctx.fillStyle = '#7A0A10';
    ctx.font = 'bold 16px Montserrat, sans-serif';
    ctx.fillText('Authorized Signatory', 1080, 738);
    ctx.fillStyle = '#5C4B4B';
    ctx.font = '600 13px Montserrat, sans-serif';
    ctx.fillText('President / General Secretary', 1080, 756);
    ctx.fillStyle = '#D4AF37';
    ctx.font = 'bold 12px Montserrat, sans-serif';
    ctx.fillText('Sunshine Enclave Puja Committee, Dimna', 1080, 774);
  }

  // Trigger Download
  const link = document.createElement('a');
  const safeName = (data.name || 'Devotee').replace(/[^a-zA-Z0-9]/g, '_');
  link.download = `Sunshine_Puja_Receipt_${safeName}_${data.receiptNo}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast('Official e-Receipt downloaded in high resolution! 📄✨');
}

// Canvas Helper: Draw Rounded Rectangles
function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

// Canvas Helper: Corner Filigree Flourish
function drawCornerFiligree(ctx, x, y, flipX = false, flipY = false) {
  ctx.save();
  ctx.translate(x, y);
  if (flipX) ctx.scale(-1, 1);
  if (flipY) ctx.scale(1, -1);

  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(24, 0);
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 24);
  ctx.stroke();

  ctx.fillStyle = '#D4AF37';
  ctx.beginPath();
  ctx.arc(6, 6, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Canvas Helper: Draw Official Verification Seal
function drawOfficialSeal(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.1);

  ctx.strokeStyle = '#7A0A10';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([5, 3]);
  ctx.beginPath();
  ctx.arc(0, 0, 48, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = 'rgba(212, 175, 55, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#D4AF37';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('ॐ', 0, -18);

  ctx.fillStyle = '#7A0A10';
  ctx.font = 'bold 9px Montserrat, sans-serif';
  ctx.fillText('OFFICIAL DIGITAL SEAL', 0, -2);
  ctx.font = 'bold 12px Cinzel, Georgia, serif';
  ctx.fillText('SESPC 2027', 0, 14);
  ctx.fillStyle = '#B45309';
  ctx.font = 'bold 9px Montserrat, sans-serif';
  ctx.fillText('★ VERIFIED ★', 0, 28);

  ctx.restore();
}

/* ==========================================================================
   13. DIRECT WHATSAPP COORDINATOR HOTLINE
   ========================================================================== */
function initWhatsAppHotline() {
  const launcherBtn = document.getElementById('whatsappHotlineBtn');
  const dialog = document.getElementById('whatsappHotlineDialog');
  const closeBtn = document.getElementById('whatsappHotlineClose');
  const topicItems = document.querySelectorAll('.hotline-topic-item');

  // Official Hotline Contact Number
  const HOTLINE_PHONE = '919100000000'; // Default helpline desk

  const TOPIC_MESSAGES = {
    bhog: 'Namaskar! I would like to inquire about the community Khichdi Mahaprasad & Bhog distribution timings for Saraswati Puja on 11th Feb 2027 at Sunshine Enclave.',
    cultural: 'Namaskar! I want to register a participant for the Cultural Sandhya (dance/music/drama) on 11th Feb evening.',
    anjali: 'Namaskar! Please share the morning Pushpanjali & Maha Anjali sankalpa timings for Saraswati Puja on Thursday, 11th Feb 2027.',
    sponsor: 'Namaskar! I would like to sponsor a special puja sewa or Vidya kits for Sunshine Enclave Saraswati Puja 2027.',
    route: 'Namaskar! Please share directions and parking guidance for reaching Sunshine Enclave Pandal in Dimna, Mango, Jamshedpur.',
    general: 'Namaskar! I have a general query regarding the Sunshine Enclave Saraswati Puja 2027 celebrations.'
  };

  function toggleDialog(open) {
    if (!dialog) return;
    const shouldOpen = typeof open === 'boolean' ? open : !dialog.classList.contains('active');
    dialog.classList.toggle('active', shouldOpen);
  }

  if (launcherBtn) {
    launcherBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleDialog();
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleDialog(false);
    });
  }

  // Close when clicking outside
  document.addEventListener('click', (e) => {
    if (dialog && dialog.classList.contains('active')) {
      if (!dialog.contains(e.target) && !launcherBtn.contains(e.target)) {
        toggleDialog(false);
      }
    }
  });

  // Handle Quick Topic Item Clicks
  topicItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const topicKey = item.getAttribute('data-topic');
      const messageText = TOPIC_MESSAGES[topicKey] || TOPIC_MESSAGES.general;
      const waUrl = `https://api.whatsapp.com/send?phone=${HOTLINE_PHONE}&text=${encodeURIComponent(messageText)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
      toggleDialog(false);
    });
  });
}
