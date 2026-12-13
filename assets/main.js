/**
 * St. Michael's Higher Secondary School, Umsning
 * Pure Vanilla JavaScript Controller for HTML/Tailwind/JS Version
 * Handles:
 * 1. Navbar mobile menu & dropdown toggles
 * 2. Campus Spaces tabs & modal
 * 3. Latest Events & Events Page category filters (including 'Given an award...' & 'Send off ceremony...')
 * 4. Event report modal with 15-photo & 12-photo ceremony galleries
 * 5. State Board Topper Felicitation interactive thumbnail strip
 * 6. Lightbox photo viewer for Gallery page (prev, next, ESC, keyboard shortcuts)
 * 7. Live Chatbot toggle & Q&A replies
 * 8. Search Modal & Admissions Callback form handling
 * 9. AOS Scroll Animations & Back-to-Top scroll progress
 */

function initAll() {
  const inits = [
    initNavbar,
    initScrollProgress,
    initCampusSpaces,
    initEventsFilterAndModals,
    initTopperFelicitation,
    initGalleryLightbox,
    initChatBot,
    initSearchAndAdmissionsModals,
    initStudentLogin,
    initCallbackForms,
    initAOS,
  ];
  inits.forEach((fn) => {
    try {
      fn();
    } catch (err) {
      console.error('Init error in ' + fn.name + ':', err);
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAll);
} else {
  initAll();
}

/* ----------------------------------------------------
 * 1. Navbar & Mobile Menu
 * ---------------------------------------------------- */
function initNavbar() {
  const mobileToggle = document.querySelector('.hamburger-btn, .mobile-menu-toggle');
  const mobileMenu = document.querySelector('#mobile-navigation, .mobile-menu-drawer, .mobile-nav-panel');

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', (e) => {
      e.preventDefault();
      const isOpen = mobileMenu.classList.toggle('open');
      mobileMenu.classList.toggle('active', isOpen);
      mobileMenu.classList.remove('hidden');
      mobileToggle.classList.toggle('active', isOpen);
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
      mobileMenu.setAttribute('aria-hidden', String(!isOpen));
      if (isOpen) {
        mobileMenu.removeAttribute('inert');
        mobileMenu.style.display = 'block';
      } else {
        mobileMenu.setAttribute('inert', '');
        mobileMenu.style.display = '';
      }
    });
  }

  // Build and wire mobile submenu accordions from desktop primary-nav dropdowns
  const desktopNavWrappers = Array.from(document.querySelectorAll('.primary-nav .nav-item-wrapper'));
  const mobileGroups = Array.from(document.querySelectorAll('#mobile-navigation .mobile-nav-group, .mobile-menu-drawer .mobile-nav-group'));

  mobileGroups.forEach((group, idx) => {
    const toggleBtn = group.querySelector('.mobile-sub-toggle, .mobile-dropdown-btn');
    const mainLink = group.querySelector('.mobile-nav-link');
    if (!toggleBtn) return;

    let subList = group.querySelector('.mobile-sub-list');
    if (!subList && desktopNavWrappers.length > 0) {
      const labelText = (mainLink ? mainLink.textContent : '').replace(/\s+/g, ' ').trim().toUpperCase();
      let matchedWrapper = desktopNavWrappers.find((w) => {
        const dLink = w.querySelector('.primary-nav-link');
        return dLink && dLink.textContent.replace(/\s+/g, ' ').trim().toUpperCase() === labelText;
      });
      if (!matchedWrapper && desktopNavWrappers[idx]) {
        matchedWrapper = desktopNavWrappers[idx];
      }

      if (matchedWrapper) {
        const dropdownItems = matchedWrapper.querySelectorAll('.dropdown-menu > .dropdown-item-group > a.dropdown-item, .dropdown-menu > a.dropdown-item');
        if (dropdownItems.length > 0) {
          subList = document.createElement('div');
          subList.className = 'mobile-sub-list';
          subList.style.display = 'none';

          dropdownItems.forEach((dItem) => {
            const a = document.createElement('a');
            a.href = dItem.getAttribute('href') || '#';
            a.className = 'mobile-sub-item';
            const spanText = (dItem.querySelector('span') ? dItem.querySelector('span').textContent : dItem.textContent).trim();
            a.innerHTML = '<i class="fas fa-angle-right text-[#d97706] text-xs" aria-hidden="true"></i><span></span>';
            a.querySelector('span').textContent = spanText;
            a.addEventListener('click', () => {
              if (a.getAttribute('href').startsWith('#') && mobileMenu && mobileToggle) {
                mobileMenu.classList.remove('open', 'active');
                mobileToggle.classList.remove('active');
                mobileToggle.setAttribute('aria-expanded', 'false');
                mobileMenu.setAttribute('aria-hidden', 'true');
                mobileMenu.setAttribute('inert', '');
                mobileMenu.style.display = '';
              }
            });
            subList.appendChild(a);
          });

          group.appendChild(subList);
        }
      }
    }

    const icon = toggleBtn.querySelector('i');
    if (icon) {
      icon.style.transition = 'transform 0.2s ease';
    }

    toggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();

      const currentlyOpen = group.classList.contains('open');

      // Close other open groups so accordion stays tidy on mobile
      mobileGroups.forEach((other) => {
        if (other !== group) {
          other.classList.remove('open');
          const otherBtn = other.querySelector('.mobile-sub-toggle, .mobile-dropdown-btn');
          const otherList = other.querySelector('.mobile-sub-list');
          const otherIcon = otherBtn ? otherBtn.querySelector('i') : null;
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
          if (otherList) otherList.style.display = 'none';
          if (otherIcon) otherIcon.style.transform = 'rotate(0deg)';
        }
      });

      const isOpen = !currentlyOpen;
      group.classList.toggle('open', isOpen);
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      if (subList) {
        subList.style.display = isOpen ? 'flex' : 'none';
      }
      if (icon) {
        icon.style.transform = isOpen ? 'rotate(180deg)' : 'rotate(0deg)';
      }
    });
  });

  // Nav page links rewrite for static HTML version
  const pageMap = {
    '#page-who-we-are': 'who-we-are.html',
    '#page-gallery': 'gallery.html',
    '#page-mission-vision': 'mission-vision.html',
    '#page-notices': 'notices.html',
    '#page-events': 'events.html',
    '#page-academic-calendar': 'academic-calendar.html',
    '#page-founder': 'founder.html',
    '#page-leadership': 'leadership.html',
    '#page-student-stats': 'student-stats.html',
    '#page-staff-directory': 'staff-directory.html',
    '#page-academic-syllabus': 'academic-syllabus.html',
    '#page-results-achievements': 'results-achievements.html',
    '#page-admissions-fees': 'admissions-fees.html',
    '#page-transportation': 'transportation.html',
    '#page-scholarships': 'scholarships.html',
    '#page-alumni': 'alumni.html',
    '#page-contact': 'contact.html',
    '#page-fee-structure': 'fee-structure.html',
    '#page-girls-hostel': 'girls-hostel.html',
    '#home': 'index.html',
  };

  document.querySelectorAll('a[href^="#page-"], a[href="#home"]').forEach((a) => {
    const href = a.getAttribute('href');
    if (pageMap[href]) {
      a.setAttribute('href', pageMap[href]);
    }
  });
}

/* ----------------------------------------------------
 * 2. Scroll Progress & Back-to-Top
 * ---------------------------------------------------- */
function initScrollProgress() {
  const progressBar = document.querySelector('.reading-progress-bar, .scroll-progress-bar');
  const backToTopBtn = document.querySelector('.back-to-top-btn');

  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;

    if (progressBar) {
      if (progressBar.classList.contains('scroll-progress-bar')) {
        progressBar.style.transform = `scaleX(${progress / 100})`;
      } else {
        progressBar.style.width = `${progress}%`;
      }
    }

    if (backToTopBtn) {
      if (scrollTop > 150) {
        backToTopBtn.classList.remove('hidden');
        backToTopBtn.classList.add('flex', 'visible');
        backToTopBtn.style.display = 'flex';
        backToTopBtn.style.opacity = '1';
        backToTopBtn.style.visibility = 'visible';
      } else {
        backToTopBtn.classList.add('hidden');
        backToTopBtn.classList.remove('flex', 'visible');
        backToTopBtn.style.display = 'none';
      }
    }
  }

  window.addEventListener('scroll', updateScrollUI, { passive: true });
  updateScrollUI();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

/* ----------------------------------------------------
 * 3. Learning Spaces Tabs & Modal
 * ---------------------------------------------------- */
function initCampusSpaces() {
  const filterBtns = document.querySelectorAll('.spaces-filter-btn');
  const spaceCards = document.querySelectorAll('.space-facility-card, .campus-space-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const filterText = btn.textContent.trim().toLowerCase();
      spaceCards.forEach((card) => {
        const cardCat = (card.dataset.category || '').toLowerCase();
        if (
          filterText.includes('all') ||
          (filterText.includes('tech') && cardCat.includes('academics')) ||
          (filterText.includes('academics') && cardCat.includes('academics')) ||
          (filterText.includes('lab') && cardCat.includes('labs')) ||
          (filterText.includes('transit') && cardCat.includes('transit')) ||
          (filterText.includes('campus') && cardCat.includes('transit'))
        ) {
          card.style.display = '';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/* ----------------------------------------------------
 * 4. Events Filter & Modal View (Both Home & Events Page)
 * ---------------------------------------------------- */
function initEventsFilterAndModals() {
  const filterButtons = document.querySelectorAll('.events-filter-btn, [role="tablist"] button');
  const eventCards = document.querySelectorAll('.campus-event-card, #events-grid article');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterButtons.forEach((b) => {
        b.classList.remove('active');
        b.classList.remove('bg-[#0c4a8a]', 'text-white', 'shadow-md');
      });

      btn.classList.add('active');
      const cat = btn.textContent.trim();

      eventCards.forEach((card) => {
        const cardText = card.textContent;
        const cardCat = card.dataset.category || '';

        if (cat === 'All Events') {
          card.style.display = '';
        } else if (cat === 'Given an Award to the Students of 2026') {
          if (cardText.includes('Given an Award to the Students of 2026') || cardCat.includes('Given an Award')) {
            card.style.display = '';
          } else {
            card.style.display = 'none';
          }
        } else if (cat === 'Send off ceremony for the outgoing students of class X 2026') {
          if (cardText.includes('Send off ceremony') || cardCat.includes('Send off')) {
            card.style.display = '';
          } else {
            card.style.display = 'none';
          }
        } else {
          const normCat = cat.replace(/&amp;/g, '&').trim().toLowerCase();
          const normCardText = cardText.replace(/&amp;/g, '&').toLowerCase();
          const normCardCat = cardCat.replace(/&amp;/g, '&').toLowerCase();
          if (normCardText.includes(normCat) || normCardCat.includes(normCat) || (normCat.includes('sports') && normCardText.includes('sports'))) {
            card.style.display = '';
          } else {
            card.style.display = 'none';
          }
        }
      });
    });
  });

  // Modal open on clicking card or Read More
  const modal = document.querySelector('.event-report-modal, .hub-modal-backdrop');
  if (modal) {
    const closeBtns = modal.querySelectorAll('.hub-modal-close, .hub-modal-done-btn');
    closeBtns.forEach((cb) => {
      cb.addEventListener('click', () => {
        modal.classList.add('hidden');
      });
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.add('hidden');
      }
    });
  }

  // Hero Slider for Events page
  initEventHeroSlider();
}

function initEventHeroSlider() {
  const slides = document.querySelectorAll('.event-hero-slide');
  if (!slides || slides.length === 0) return;

  let current = 0;
  const total = slides.length;
  const prevBtn = document.querySelector('.event-slider-prev');
  const nextBtn = document.querySelector('.event-slider-next');
  const counter = document.querySelector('.event-slider-counter');

  function showSlide(index) {
    slides.forEach((s, idx) => {
      if (idx === index) {
        s.classList.remove('opacity-0', 'pointer-events-none', 'z-0');
        s.classList.add('opacity-100', 'z-10');
      } else {
        s.classList.add('opacity-0', 'pointer-events-none', 'z-0');
        s.classList.remove('opacity-100', 'z-10');
      }
    });
    if (counter) {
      counter.textContent = `0${index + 1} / 0${total}`;
    }
    current = index;
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      showSlide((current + 1) % total);
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      showSlide((current - 1 + total) % total);
    });
  }

  setInterval(() => {
    showSlide((current + 1) % total);
  }, 6500);
}

/* ----------------------------------------------------
 * 5. State Board Topper Felicitation (Home Page)
 * ---------------------------------------------------- */
function initTopperFelicitation() {
  const mainImg = document.querySelector('#toppers .aspect-4\\/3 img, #toppers .aspect-16\\/10 img');
  const mainTitle = document.querySelector('#toppers h3');
  const mainSubtitle = document.querySelector('#toppers .bg-amber-400');
  const mainDesc = document.querySelector('#toppers p.text-xs');
  const thumbs = document.querySelectorAll('#toppers .scrollbar-thin button, #toppers button[aria-label^="View photo"]');

  if (!mainImg || thumbs.length === 0) return;

  thumbs.forEach((thumb, idx) => {
    thumb.addEventListener('click', () => {
      thumbs.forEach((t) => {
        t.classList.remove('border-amber-400', 'ring-2', 'ring-amber-400/50', 'opacity-100', 'scale-[1.04]');
        t.classList.add('border-slate-700', 'opacity-65');
      });

      thumb.classList.add('border-amber-400', 'ring-2', 'ring-amber-400/50', 'opacity-100', 'scale-[1.04]');
      thumb.classList.remove('border-slate-700', 'opacity-65');

      const img = thumb.querySelector('img');
      if (img) {
        mainImg.src = img.src;
        if (mainTitle && thumb.title) mainTitle.textContent = thumb.title;
      }
    });
  });
}

/* ----------------------------------------------------
 * 6. Gallery Lightbox Viewer (Gallery Page)
 * ---------------------------------------------------- */
function initGalleryLightbox() {
  const galleryItems = document.querySelectorAll('#gallery .cursor-pointer, .gallery-item');
  const lightbox = document.querySelector('.gallery-lightbox');
  if (!galleryItems.length || !lightbox) return;

  const lightboxImg = lightbox.querySelector('img');
  const lightboxTitle = lightbox.querySelector('.lightbox-title');
  const closeBtn = lightbox.querySelector('.lightbox-close');
  const prevBtn = lightbox.querySelector('.lightbox-prev');
  const nextBtn = lightbox.querySelector('.lightbox-next');

  let activeIndex = 0;

  function open(idx) {
    activeIndex = idx;
    const item = galleryItems[idx];
    const img = item.querySelector('img');
    if (img && lightboxImg) {
      lightboxImg.src = img.src;
    }
    const h4 = item.querySelector('h4, .item-title');
    if (h4 && lightboxTitle) {
      lightboxTitle.textContent = h4.textContent;
    }
    lightbox.classList.remove('hidden');
  }

  function close() {
    lightbox.classList.add('hidden');
  }

  galleryItems.forEach((item, idx) => {
    item.addEventListener('click', () => open(idx));
  });

  if (closeBtn) closeBtn.addEventListener('click', close);
  if (prevBtn) prevBtn.addEventListener('click', () => open((activeIndex - 1 + galleryItems.length) % galleryItems.length));
  if (nextBtn) nextBtn.addEventListener('click', () => open((activeIndex + 1) % galleryItems.length));

  document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('hidden')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') open((activeIndex - 1 + galleryItems.length) % galleryItems.length);
    if (e.key === 'ArrowRight') open((activeIndex + 1) % galleryItems.length);
  });
}

/* ----------------------------------------------------
 * 7. Interactive ChatBot (Ask Desk)
 * ---------------------------------------------------- */
function initChatBot() {
  const trigger = document.querySelector('.ask-chat-trigger, .chatbot-trigger, [aria-label*="Help Desk"], [aria-label*="Chat"]');
  if (!trigger) return;

  let panel = document.querySelector('.chatbot-panel, .chatbot-window');

  if (!panel) {
    panel = document.createElement('div');
    panel.className = 'chatbot-panel';
    panel.style.cssText = 'display:none;flex-direction:column;position:fixed;bottom:92px;right:20px;z-index:99999;width:min(360px,calc(100vw - 32px));max-height:80vh;background:#ffffff;border:1px solid #cbd5e1;border-radius:16px;box-shadow:0 24px 48px rgba(15,23,42,0.28);overflow:hidden;font-family:inherit;';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', "St. Michael's Campus Help Desk");
    panel.innerHTML = `
      <div style="background:#0c2d57;color:#ffffff;padding:14px 16px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(251,191,36,0.35);">
        <div style="display:flex;align-items:center;gap:10px;">
          <span style="width:34px;height:34px;border-radius:999px;background:#d97706;display:flex;align-items:center;justify-content:center;color:#ffffff;font-size:14px;flex-shrink:0;">
            <i class="fas fa-headset" aria-hidden="true"></i>
          </span>
          <div>
            <h3 style="margin:0;font-size:14px;font-weight:800;line-height:1.2;color:#ffffff;">St. Michael's Help Desk</h3>
            <p style="margin:2px 0 0;font-size:11px;color:#fcd34d;font-weight:600;">Umsning Secretariat • Online</p>
          </div>
        </div>
        <button type="button" class="chatbot-close" style="width:30px;height:30px;border-radius:8px;background:rgba(255,255,255,0.14);color:#ffffff;border:none;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:14px;" aria-label="Close Help Desk">
          <i class="fas fa-times" aria-hidden="true"></i>
        </button>
      </div>
      <div class="chatbot-messages" style="padding:14px;display:flex;flex-direction:column;gap:10px;max-height:280px;overflow-y:auto;background:#f8fafc;font-size:12px;color:#334155;">
        <div style="border-radius:12px;background:#ffffff;border:1px solid #e2e8f0;padding:10px 12px;box-shadow:0 1px 2px rgba(0,0,0,0.04);">
          <p style="margin:0 0 4px;font-weight:700;color:#0c4a8a;">Welcome to St. Michael's H.S. School, Umsning!</p>
          <p style="margin:0;line-height:1.45;">How can we help you today? Choose a quick topic below or type your question:</p>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          <button type="button" class="chatbot-quick-btn" data-q="admissions" style="border-radius:8px;border:1px solid #bfdbfe;background:#eff6ff;color:#0c4a8a;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer;">Admissions 2026–27</button>
          <button type="button" class="chatbot-quick-btn" data-q="fees" style="border-radius:8px;border:1px solid #bfdbfe;background:#eff6ff;color:#0c4a8a;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer;">Fee Structure</button>
          <button type="button" class="chatbot-quick-btn" data-q="hostel" style="border-radius:8px;border:1px solid #bfdbfe;background:#eff6ff;color:#0c4a8a;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer;">Girls' Hostel</button>
          <button type="button" class="chatbot-quick-btn" data-q="bus" style="border-radius:8px;border:1px solid #bfdbfe;background:#eff6ff;color:#0c4a8a;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer;">Bus Routes</button>
          <button type="button" class="chatbot-quick-btn" data-q="contact" style="border-radius:8px;border:1px solid #a7f3d0;background:#ecfdf5;color:#065f46;padding:6px 10px;font-size:11px;font-weight:700;cursor:pointer;">Contact &amp; WhatsApp</button>
        </div>
      </div>
      <form class="chatbot-form" style="display:flex;align-items:center;gap:8px;border-top:1px solid #e2e8f0;background:#ffffff;padding:10px 12px;">
        <input type="text" class="chatbot-input" style="flex:1;border-radius:10px;border:1px solid #cbd5e1;padding:8px 10px;font-size:12px;color:#1e293b;outline:none;" placeholder="Ask about admissions, fees, timings..." />
        <button type="submit" style="border-radius:10px;background:#0c4a8a;color:#ffffff;border:none;padding:8px 12px;font-size:12px;font-weight:700;cursor:pointer;" aria-label="Send message">
          <i class="fas fa-paper-plane" aria-hidden="true"></i>
        </button>
      </form>
    `;
    document.body.appendChild(panel);
  }

  const closeBtn = panel.querySelector('.chatbot-close');
  const messagesBox = panel.querySelector('.chatbot-messages');
  const form = panel.querySelector('.chatbot-form');
  const input = panel.querySelector('.chatbot-input');

  const replies = {
    admissions: 'Admissions 2026–27 are open for Nursery to Class XII (Arts, Science & Commerce). Visit <a href="admissions-fees.html" style="color:#0c4a8a;font-weight:700;text-decoration:underline;">Admissions &amp; Fees</a> or call +91 60092 80647.',
    fees: 'You can view the complete 2026–27 fee packages and installment schedules on our <a href="fee-structure.html" style="color:#0c4a8a;font-weight:700;text-decoration:underline;">Official Fee Structure</a> page.',
    hostel: 'Our Girls\' Hostel offers 24/7 Sister &amp; Matron supervision, nutritious meals, and supervised study hours. See <a href="girls-hostel.html" style="color:#0c4a8a;font-weight:700;text-decoration:underline;">Girls\' Hostel</a> for details.',
    bus: 'School buses operate across 4 main NH-6 corridors (Umsning, Nongpoh Road, Bhoirymbong, Umroi). Check <a href="transportation.html" style="color:#0c4a8a;font-weight:700;text-decoration:underline;">Transportation</a>.',
    contact: 'Reach our Secretariat Mon–Fri (8:30 AM – 2:30 PM) at <a href="tel:+916009280647" style="color:#0c4a8a;font-weight:700;text-decoration:underline;">+91 60092 80647</a> or <a href="https://wa.me/916009280647" target="_blank" rel="noreferrer" style="color:#047857;font-weight:700;text-decoration:underline;">WhatsApp Desk</a>.'
  };

  function addMessage(html, isUser = false) {
    if (!messagesBox) return;
    const msg = document.createElement('div');
    msg.style.cssText = isUser
      ? 'margin-left:auto;max-width:85%;border-radius:12px;background:#0c4a8a;color:#ffffff;padding:8px 12px;line-height:1.45;'
      : 'margin-right:auto;max-width:90%;border-radius:12px;background:#ffffff;border:1px solid #e2e8f0;color:#334155;padding:8px 12px;line-height:1.45;';
    msg.innerHTML = html;
    messagesBox.appendChild(msg);
    messagesBox.scrollTop = messagesBox.scrollHeight;
  }

  function togglePanel(forceOpen) {
    const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : panel.style.display === 'none';
    if (shouldOpen) {
      panel.classList.remove('hidden');
      panel.style.display = 'flex';
      trigger.setAttribute('aria-expanded', 'true');
      if (input) input.focus();
    } else {
      panel.classList.add('hidden');
      panel.style.display = 'none';
      trigger.setAttribute('aria-expanded', 'false');
    }
  }

  document.addEventListener('click', (e) => {
    const clickedTrigger = e.target.closest('.ask-chat-trigger, .chatbot-trigger');
    if (clickedTrigger) {
      e.preventDefault();
      e.stopPropagation();
      togglePanel();
    }
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => togglePanel(false));
  }

  panel.querySelectorAll('.chatbot-quick-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.q;
      addMessage(btn.textContent.trim(), true);
      setTimeout(() => {
        addMessage(replies[key] || replies.contact);
      }, 200);
    });
  });

  if (form && input) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      addMessage(text.replace(/</g, '&lt;').replace(/>/g, '&gt;'), true);
      input.value = '';
      const lower = text.toLowerCase();
      let reply = replies.contact;
      if (lower.includes('admi') || lower.includes('apply') || lower.includes('class')) reply = replies.admissions;
      else if (lower.includes('fee') || lower.includes('cost') || lower.includes('pay')) reply = replies.fees;
      else if (lower.includes('hostel') || lower.includes('room')) reply = replies.hostel;
      else if (lower.includes('bus') || lower.includes('transport')) reply = replies.bus;
      setTimeout(() => addMessage(reply), 250);
    });
  }
}

/* ----------------------------------------------------
 * 8. Search & Admissions Modal
 * ---------------------------------------------------- */
function initSearchAndAdmissionsModals() {
  const searchTriggers = document.querySelectorAll('[aria-label="Search campus"], .nav-search-btn');
  const searchModal = document.querySelector('.search-modal-backdrop');
  if (searchModal) {
    searchTriggers.forEach((st) => st.addEventListener('click', () => searchModal.classList.remove('hidden')));
    const close = searchModal.querySelector('.modal-close-btn');
    if (close) close.addEventListener('click', () => searchModal.classList.add('hidden'));
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) searchModal.classList.add('hidden');
    });
  }

  const admTriggers = document.querySelectorAll('button[class*="admission"], a[href="#admissions"]');
  const admModal = document.querySelector('.admission-modal-backdrop');
  if (admModal) {
    admTriggers.forEach((at) => at.addEventListener('click', (e) => {
      e.preventDefault();
      admModal.classList.remove('hidden');
    }));
    const close = admModal.querySelector('.modal-close-btn');
    if (close) close.addEventListener('click', () => admModal.classList.add('hidden'));
    admModal.addEventListener('click', (e) => {
      if (e.target === admModal) admModal.classList.add('hidden');
    });
  }
}

/* ----------------------------------------------------
 * 9. Form Submission Handling
 * ---------------------------------------------------- */
function initCallbackForms() {
  document.querySelectorAll('form.callback-inline-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const phone = form.querySelector('input[type="tel"]')?.value || '';
      alert(`Thank you! Our Umsning Admission Secretariat has received your callback request for: +91 ${phone}. Our counselors will contact you shortly.`);
      form.reset();
    });
  });
}

/* ----------------------------------------------------
 * 10. AOS Animation Library Initializer
 * ---------------------------------------------------- */
function initAOS() {
  // Remove any leftover inline opacity:0 from SSR/Framer-Motion
  document.querySelectorAll('[style*="opacity:0"], [style*="opacity: 0"]').forEach((el) => {
    el.style.opacity = '1';
    el.style.transform = 'none';
  });

  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 600,
      easing: 'ease-out',
      once: true,
      mirror: false,
      offset: 40,
      disableMutationObserver: false,
    });
    window.addEventListener('load', () => {
      AOS.refresh();
    });
    setTimeout(() => {
      AOS.refresh();
    }, 400);
    setTimeout(() => {
      AOS.refresh();
    }, 1200);
  }
}


/* ----------------------------------------------------
 * Student Portal Login Modal Controller
 * ---------------------------------------------------- */
function initStudentLogin() {
  const loginTriggers = document.querySelectorAll(
    '.student-login-btn, .mobile-login-toggle, [aria-label*="Student Login"], [title*="Student Login"], [aria-label*="Student Portal"], [title*="Student Portal"]'
  );

  function getOrCreateModal() {
    let backdrop = document.getElementById('student-login-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.id = 'student-login-modal-backdrop';
      backdrop.className = 'student-login-backdrop hidden';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      backdrop.setAttribute('aria-labelledby', 'student-login-heading');
      backdrop.innerHTML = `
        <div class="student-login-modal" style="position:relative;z-index:10000;">
          <div class="student-login-header">
            <div class="student-login-brand">
              <img src="assets/st-michaels-logo.png" alt="St. Michael's Crest" width="44" height="44" />
              <div>
                <span class="student-login-kicker">MBOSE Affiliated • 10301</span>
                <h3 id="student-login-heading">Student &amp; Parent Portal</h3>
              </div>
            </div>
            <button type="button" class="student-login-close" id="student-login-close-btn" aria-label="Close Login Modal" style="cursor:pointer;position:relative;z-index:10001;">
              <i class="fas fa-times" aria-hidden="true" style="pointer-events:none;"></i>
            </button>
          </div>
          <form class="student-login-form" id="student-login-form">
            <div class="student-login-alert">
              <i class="fas fa-info-circle mr-1 text-[#0c4a8a]" aria-hidden="true"></i>
              <span>Access student attendance, quarterly marks, fee receipts, and digital report cards.</span>
            </div>
            <div class="student-login-field">
              <label for="student-enrollment-id">Student Enrollment ID / UDISE+ Roll No.</label>
              <input type="text" id="student-enrollment-id" placeholder="e.g. SMHSS-2026-XXXX" required autocomplete="username" />
            </div>
            <div class="student-login-field">
              <label for="student-password">Date of Birth (DD-MM-YYYY) or Password</label>
              <input type="password" id="student-password" placeholder="••••••••••••" required autocomplete="current-password" />
            </div>
            <button type="submit" class="student-login-submit">
              <i class="fas fa-sign-in-alt mr-1.5" aria-hidden="true"></i>
              <span>Sign In to Portal</span>
            </button>
            <div class="student-login-footer">
              <span>Need credentials or forgot PIN? Contact School Administration Desk at </span>
              <a href="tel:+916009280647" class="font-bold text-[#0c4a8a] underline">+91 60092 80647</a>
            </div>
          </form>
        </div>
      `;
      document.body.appendChild(backdrop);

      function closeModal() {
        backdrop.classList.add('hidden');
        backdrop.style.display = 'none';
        document.body.style.overflow = '';
      }

      // Close button handler (both click and touchend for mobile)
      const closeBtn = backdrop.querySelector('#student-login-close-btn');
      if (closeBtn) {
        closeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          e.preventDefault();
          closeModal();
        });
        closeBtn.addEventListener('touchend', (e) => {
          e.stopPropagation();
          e.preventDefault();
          closeModal();
        });
      }

      // Click outside on the backdrop
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) {
          closeModal();
        }
      });

      // Escape key to close
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && backdrop.style.display !== 'none' && !backdrop.classList.contains('hidden')) {
          closeModal();
        }
      });

      // Demo sign in simulation
      const form = backdrop.querySelector('#student-login-form');
      if (form) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const submitBtn = form.querySelector('.student-login-submit');
          const originalText = submitBtn.innerHTML;
          submitBtn.innerHTML = '<i class="fas fa-circle-notch fa-spin mr-1.5"></i> Authenticating...';
          submitBtn.disabled = true;

          setTimeout(() => {
            alert('Student Portal Demo: Authentication verified. Digital report cards and attendance records are active for academic session 2026-27.');
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
            closeModal();
          }, 800);
        });
      }
    }
    return backdrop;
  }

  function openModal() {
    const modal = getOrCreateModal();
    modal.classList.remove('hidden');
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    const idInput = modal.querySelector('#student-enrollment-id');
    if (idInput) setTimeout(() => idInput.focus(), 60);
  }

  loginTriggers.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });
}


/* ----------------------------------------------------
 * Admin Website Visibility & Custom Popup Control (JSONBin.io)
 * ---------------------------------------------------- */
(function initAdminSiteControl() {
  var p = window.location.pathname.toLowerCase();
  if (p.includes('/admin') || (p.includes('mission-vision') && (window.location.hash === '#admin' || window.location.search.includes('admin=1')))) return;

  function applyControl(cfg) {
    if (!cfg) return;
    if (cfg.siteHidden === true) {
      const showMaintenance = () => {
        document.body.innerHTML = '<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0c2d57;color:#fff;font-family:sans-serif;padding:24px;text-align:center;"><div style="max-width:460px;background:#fff;color:#1e293b;padding:32px;border-radius:16px;box-shadow:0 20px 40px rgba(0,0,0,0.3);"><h1 style="margin:0 0 8px;font-size:22px;font-weight:800;color:#0c4a8a;">Website Temporarily Unavailable</h1><p style="margin:0;font-size:14px;color:#475569;">The school website is currently hidden by the administrator.</p></div></div>';
      };
      if (document.body) showMaintenance();
      else document.addEventListener('DOMContentLoaded', showMaintenance);
      return;
    }

    if (cfg.showPopup === true && (cfg.popupTitle || cfg.popupText)) {
      const showPopup = () => {
        if (document.getElementById('admin-custom-popup')) return;
        const overlay = document.createElement('div');
        overlay.id = 'admin-custom-popup';
        overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.65);display:flex;align-items:center;justify-content:center;padding:16px;';
        const box = document.createElement('div');
        box.style.cssText = 'max-width:440px;width:100%;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 25px 50px rgba(0,0,0,0.25);font-family:Poppins,sans-serif;';
        box.innerHTML = '<div style="background:#0c4a8a;color:#fff;padding:14px 18px;display:flex;align-items:center;justify-content:space-between;"><strong style="font-size:15px;"></strong><button type="button" id="admin-popup-close" style="background:none;border:none;color:#fff;font-size:20px;cursor:pointer;line-height:1;">&times;</button></div><div style="padding:18px;font-size:13px;line-height:1.6;color:#334155;white-space:pre-wrap;"></div><div style="padding:0 18px 16px;text-align:right;"><button type="button" id="admin-popup-ok" style="background:#0c4a8a;color:#fff;border:none;padding:8px 16px;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;">Close</button></div>';
        box.querySelector('strong').textContent = cfg.popupTitle || 'Announcement';
        box.querySelectorAll('div')[1].textContent = cfg.popupText || '';
        overlay.appendChild(box);
        document.body.appendChild(overlay);
        const close = () => overlay.remove();
        box.querySelector('#admin-popup-close').addEventListener('click', close);
        box.querySelector('#admin-popup-ok').addEventListener('click', close);
        overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
      };
      if (document.body) showPopup();
      else document.addEventListener('DOMContentLoaded', showPopup);
    }

    if (ctrl.adsenseEnabled && ctrl.adsensePublisherId) {
      const pubId = String(ctrl.adsensePublisherId).trim();
      if (pubId) {
        const initAdsense = () => {
          if (!document.querySelector('script[data-stmhss-adsense]')) {
            const s = document.createElement('script');
            s.async = true;
            s.crossOrigin = 'anonymous';
            s.setAttribute('data-stmhss-adsense', '1');
            s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(pubId);
            document.head.appendChild(s);
          }

          const format = ctrl.adsenseFormat || 'auto';
          const responsive = ctrl.adsenseResponsive !== false ? 'true' : 'false';
          const createSlot = (slotId, positionClass) => {
            if (!slotId) return null;
            const wrap = document.createElement('div');
            wrap.className = 'stmhss-ad-slot my-4 mx-auto max-w-6xl px-4 text-center ' + (positionClass || '');
            const ins = document.createElement('ins');
            ins.className = 'adsbygoogle';
            ins.style.display = 'block';
            ins.setAttribute('data-ad-client', pubId);
            ins.setAttribute('data-ad-slot', String(slotId).trim());
            ins.setAttribute('data-ad-format', format);
            ins.setAttribute('data-full-width-responsive', responsive);
            wrap.appendChild(ins);
            return wrap;
          };

          const mainEl = document.querySelector('main') || document.body;
          if (ctrl.adsenseSlotHeader && !document.querySelector('.stmhss-ad-header')) {
            const el = createSlot(ctrl.adsenseSlotHeader, 'stmhss-ad-header');
            if (el && mainEl) {
              mainEl.insertBefore(el, mainEl.firstChild);
              try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
            }
          }
          if (ctrl.adsenseSlotContent && !document.querySelector('.stmhss-ad-content')) {
            const el = createSlot(ctrl.adsenseSlotContent, 'stmhss-ad-content');
            if (el && mainEl && mainEl.children.length > 1) {
              const mid = Math.floor(mainEl.children.length / 2);
              mainEl.insertBefore(el, mainEl.children[mid]);
              try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
            }
          }
          if (ctrl.adsenseSlotFooter && !document.querySelector('.stmhss-ad-footer')) {
            const el = createSlot(ctrl.adsenseSlotFooter, 'stmhss-ad-footer');
            const footerEl = document.querySelector('footer');
            if (el) {
              if (footerEl && footerEl.parentNode) footerEl.parentNode.insertBefore(el, footerEl);
              else document.body.appendChild(el);
              try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
            }
          }
        };
        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAdsense);
        else initAdsense();
      }
    }
  }

  fetch('https://api.jsonbin.io/v3/b/6b1584c875de94618d47439a/latest', {
    headers: { 'X-Master-Key': '$2a$10$TGtIxuKgSH2nQQxVPq9TAuDtz29KQ3fhLau10XOMq16/TJh/VcAcy' }
  })
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (data && data.record) applyControl(data.record);
    })
    .catch(() => {});

  const whoImg = document.querySelector('img[data-who-carousel="1"]');
  if (whoImg) {
    const slides = ['assets/school-building-front.jpg', 'assets/st-michael-archangel.jpg'];
    let idx = 0;
    setInterval(() => {
      idx = (idx + 1) % slides.length;
      whoImg.src = slides[idx];
      if (idx === 1) {
        whoImg.classList.remove('object-cover');
        whoImg.classList.add('object-contain', 'bg-slate-950');
      } else {
        whoImg.classList.remove('object-contain', 'bg-slate-950');
        whoImg.classList.add('object-cover');
      }
    }, 1000);
  }

  document.addEventListener('click', (e) => {
    const btn = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!btn) return;
    const txt = (btn.textContent || '').trim().toLowerCase();
    if (!txt.includes('read more')) return;
    if (btn.classList.contains('hero-nb-action-secondary')) { window.location.href = 'notices.html'; return; }
    if (btn.classList.contains('event-read-btn')) { window.location.href = 'events.html'; return; }
    if (btn.classList.contains('life-zoom-trigger') || btn.classList.contains('work-card-zoom-btn') || btn.closest('.work-card-body')) { window.location.href = 'gallery.html'; return; }
    const sec = btn.closest('section');
    const id = sec ? (sec.id || '').toLowerCase() : '';
    const map = [
      ['notice', 'notices.html'],
      ['event', 'events.html'],
      ['gallery', 'gallery.html'],
      ['life', 'gallery.html'],
      ['who', 'who-we-are.html'],
      ['mission', 'mission-vision.html'],
      ['vision', 'mission-vision.html'],
      ['founder', 'founder.html'],
      ['leader', 'leadership.html'],
      ['principal', 'leadership.html'],
      ['staff', 'staff-directory.html'],
      ['admission', 'admissions-fees.html'],
      ['fee', 'admissions-fees.html'],
      ['academic', 'academic-syllabus.html'],
      ['syllabus', 'academic-syllabus.html'],
      ['calendar', 'academic-calendar.html'],
      ['hostel', 'girls-hostel.html'],
      ['scholar', 'scholarships.html'],
      ['result', 'results-achievements.html'],
      ['honor', 'results-achievements.html'],
      ['alumni', 'alumni.html'],
      ['contact', 'contact.html']
    ];
    for (const [k, url] of map) {
      if (id.includes(k)) { window.location.href = url; return; }
    }
    window.location.href = 'who-we-are.html';
  });
})();
