(function () {
  const hamburgerBtn = document.querySelector('.hamburger-btn');
  const hamburgerContent = document.querySelector('.hamburger-content');
  const secondaryNav = document.querySelector('.secondary-nav');
  const generatorLink = document.getElementById('generator-link');
  const generatorSection = document.getElementById('generator-section');
  const verifyBtn = document.querySelector('.verify-btn');
  const verificationInput = document.querySelector('.verification-input');
  const generateBtn = document.querySelector('.generate-btn');
  const generatedCode = document.querySelector('.generated-code');
  const generatedCodeValue = document.getElementById('generated-code-value');
  const copyCodeBtn = document.querySelector('.copy-code-btn');
  const cameraModal = document.querySelector('.camera-modal');
  const closeCamera = document.querySelector('.close-camera');
  const cancelCamera = document.querySelector('.cancel-btn');
  const captureBtn = document.querySelector('.capture-btn');
  const copyBtns = document.querySelectorAll('.copy-btn');
  const successAlert = document.querySelector('.alert-success');
  const errorAlert = document.querySelector('.alert-error');

  function positionHamburgerMenu() {
    if (!hamburgerContent) return;

    const topOffset = secondaryNav ? secondaryNav.getBoundingClientRect().bottom : 84;
    hamburgerContent.style.top = `${topOffset}px`;

    if (window.innerWidth <= 576) {
      hamburgerContent.style.left = '0';
      hamburgerContent.style.right = '0';
      hamburgerContent.style.width = '100%';
      hamburgerContent.style.bottom = '0';
    } else {
      hamburgerContent.style.left = '';
      hamburgerContent.style.right = '0px';
      hamburgerContent.style.width = '';
      hamburgerContent.style.bottom = '';
    }
  }

  if (hamburgerBtn && hamburgerContent) {
    const updateHamburgerState = () => {
      const isOpen = hamburgerContent.classList.contains('show');
      hamburgerBtn.classList.toggle('active', isOpen);
    };

    hamburgerBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      positionHamburgerMenu();
      hamburgerContent.classList.toggle('show');
      updateHamburgerState();
    });

    document.addEventListener('click', (event) => {
      if (!hamburgerBtn.contains(event.target) && !hamburgerContent.contains(event.target)) {
        hamburgerContent.classList.remove('show');
        updateHamburgerState();
      }
    });

    hamburgerContent.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        hamburgerContent.classList.remove('show');
      });
    });

    window.addEventListener('resize', positionHamburgerMenu);
    window.addEventListener('scroll', positionHamburgerMenu, { passive: true });
  }

  if (generatorLink && generatorSection) {
    generatorLink.addEventListener('click', (event) => {
      event.preventDefault();
      generatorSection.style.display = 'block';
      generatorSection.scrollIntoView({ behavior: 'smooth' });
      hamburgerContent?.classList.remove('show');
    });
  }

  function renderAds() {
    document.querySelectorAll('.ad-box').forEach((box, index) => {
      const image = box.querySelector('.ad-image');
      if (!image || image.querySelector('.ad-fallback')) return;

      const fallback = document.createElement('div');
      fallback.className = 'ad-fallback';
      fallback.innerHTML = `
        <div class="ad-fallback__badge">Local promotion</div>
        <div class="ad-fallback__title">Upload your ad image</div>
        <div class="ad-fallback__text">Replace this area with your own local ad photo.</div>
      `;

      image.innerHTML = '';
      image.appendChild(fallback);
    });
  }

  function initTestimonials() {
    const quoteEl = document.getElementById('testimonial-quote');
    const metaEl = document.getElementById('testimonial-meta');
    const dotsEl = document.getElementById('testimonial-dots');

    if (!quoteEl || !metaEl) return;

    const testimonials = [
      {
        quote: '“V.com helped us reclaim our supply chain and stop fake products from reaching our customers. Sales are up 40% since launch.”',
        name: 'Sarah M.',
        role: 'Founder, Northstar Apparel'
      },
      {
        quote: '“The verification system gave our customers instant trust and helped our brand scale confidently into five new markets.”',
        name: 'Daniel K.',
        role: 'Operations Lead, BrightGear'
      },
      {
        quote: '“With V.com, counterfeit returns dropped by over 80%. Our customers now know every product is genuinely ours.”',
        name: 'Amara T.',
        role: 'Brand Director, Luma Studio'
      },
      {
        quote: '“Implementing V.com was the single best decision we made for protecting our brand and growing customer loyalty.”',
        name: 'James O.',
        role: 'CEO, PureEdge Foods'
      }
    ];

    let current = 0;

    if (dotsEl) {
      testimonials.forEach((_, i) => {
        const dot = document.createElement('span');
        dot.className = 'testimonial-strip__dot' + (i === 0 ? ' active' : '');
        dotsEl.appendChild(dot);
      });
    }

    function updateDots(index) {
      if (!dotsEl) return;
      dotsEl.querySelectorAll('.testimonial-strip__dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === index);
      });
    }

    function showNext() {
      current = (current + 1) % testimonials.length;
      const item = testimonials[current];

      quoteEl.classList.add('fade-out');
      metaEl.classList.add('fade-out');

      setTimeout(() => {
        quoteEl.textContent = item.quote;
        metaEl.innerHTML = `<strong>${item.name}</strong><span>${item.role}</span>`;
        quoteEl.classList.remove('fade-out');
        metaEl.classList.remove('fade-out');
        updateDots(current);
      }, 500);
    }

    setInterval(showNext, 30000);
  }

  function updateDateTime() {
    const now = new Date();
    const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const timeOptions = { hour: '2-digit', minute: '2-digit', second: '2-digit' };

    const currentDate = document.getElementById('current-date');
    const currentTime = document.getElementById('current-time');

    if (currentDate) currentDate.textContent = now.toLocaleDateString('en-US', dateOptions);
    if (currentTime) currentTime.textContent = now.toLocaleTimeString('en-US', timeOptions);
  }

  function getUserLocation() {
    const userLocation = document.getElementById('user-location');
    if (!userLocation) return;

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
            .then((response) => response.json())
            .then((data) => {
              userLocation.textContent = data.display_name || 'Location detected';
            })
            .catch(() => {
              userLocation.textContent = `Coordinates: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
            });
        },
        () => {
          userLocation.textContent = 'Location access denied';
        }
      );
    } else {
      userLocation.textContent = 'Geolocation not supported';
    }
  }

  function generateVerificationCode(prefix) {
    const length = Math.floor(Math.random() * 4) + 8;
    let code = '';

    for (let i = 0; i < length; i++) {
      code += Math.floor(Math.random() * 10);
    }

    return prefix ? `${prefix}-${code}` : code;
  }

  function showAlert(alertElement, message = '') {
    if (!alertElement) return;

    const messageElement = alertElement.querySelector('.alert-message');
    if (messageElement && message) {
      messageElement.innerHTML = message;
    }

    alertElement.classList.add('show');
    setTimeout(() => {
      alertElement.classList.remove('show');
    }, 5000);
  }

  function copyToClipboard(text) {
    if (!text) return;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch((error) => {
        console.error('Failed to copy text:', error);
      });
    }
  }

  const verificationDatabase = new Map();
  verificationDatabase.set("Mark's Chocolate Drinks-12345678901", {
    message: "This product is directly from Mark's Chocolate Drinks and is 100% authentic.",
    prefix: "Mark's Chocolate Drinks"
  });
  verificationDatabase.set("Mark's Chocolate Drinks-98765432109", {
    message: "This product is directly from Mark's Chocolate Drinks and is 100% authentic.",
    prefix: "Mark's Chocolate Drinks"
  });
  verificationDatabase.set("TechGadgets-55512345678", {
    message: "Genuine TechGadgets product with full manufacturer warranty.",
    prefix: "TechGadgets"
  });
  verificationDatabase.set("PremiumWear-88877665544", {
    message: "Authentic PremiumWear clothing item with quality guarantee.",
    prefix: "PremiumWear"
  });

  if (verifyBtn && verificationInput) {
    verifyBtn.addEventListener('click', () => {
      const code = verificationInput.value.trim();

      if (!code) {
        verificationInput.focus();
        showAlert(errorAlert, '<strong>Error!</strong> Please enter a product verification code.');
        return;
      }

      // Check localStorage first (codes generated from admin)
      let adminCodes = JSON.parse(localStorage.getItem('adminCodes') || '[]');
      let codeRecord = adminCodes.find(c => c.code === code);

      if (codeRecord) {
        if (codeRecord.status === 'disabled') {
          showAlert(errorAlert, '<strong>⚠️ Code Disabled!</strong><br>This code has been disabled by the manufacturer.');
          verificationInput.value = '';
          return;
        }

        codeRecord.timesVerified = (codeRecord.timesVerified || 0) + 1;
        localStorage.setItem('adminCodes', JSON.stringify(adminCodes));
        
        showAlert(
          successAlert,
          `<strong>✅ Product Verified Successfully!</strong><br><strong>Product:</strong> ${codeRecord.productName}<br><strong>Status:</strong> Verified ${codeRecord.timesVerified === 1 ? 'for the first time' : `${codeRecord.timesVerified} times total`}`
        );
      } else if (verificationDatabase.has(code)) {
        const productInfo = verificationDatabase.get(code);
        verificationDatabase.delete(code);
        showAlert(
          successAlert,
          `<strong>✅ Product Verified Successfully!</strong><br><strong>Product:</strong> ${productInfo.prefix}<br><strong>Verification:</strong> ${productInfo.message}`
        );
      } else {
        showAlert(errorAlert, '<strong>❌ Product Not Verified!</strong><br>This product code was not found in our database.');
      }

      verificationInput.value = '';
    });

    verificationInput.addEventListener('keypress', (event) => {
      if (event.key === 'Enter') {
        verifyBtn.click();
      }
    });
  }

  if (generateBtn && generatedCode && generatedCodeValue) {
    generateBtn.addEventListener('click', () => {
      const count = parseInt(document.getElementById('code-count')?.value || '1', 10) || 1;
      const prefix = document.getElementById('prefix')?.value.trim() || '';
      const message = document.getElementById('message')?.value.trim() || '';

      if (count > 10) {
        alert('Maximum 10 codes per day allowed');
        return;
      }

      if (!prefix) {
        alert('Please enter a product prefix');
        return;
      }

      if (!message) {
        alert('Please enter a verification message');
        return;
      }

      const codes = [];
      for (let i = 0; i < count; i++) {
        const newCode = generateVerificationCode(prefix);
        codes.push(newCode);
        verificationDatabase.set(newCode, { message, prefix });
      }

      generatedCodeValue.textContent = codes.join(', ');
      generatedCode.classList.add('show');
      generatedCode.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  if (copyCodeBtn && generatedCodeValue) {
    copyCodeBtn.addEventListener('click', () => {
      copyToClipboard(generatedCodeValue.textContent);
    });
  }

  if (captureBtn && cameraModal && verificationInput) {
    captureBtn.addEventListener('click', () => {
      const simulatedCode = generateVerificationCode('Demo');
      verificationInput.value = simulatedCode;
      cameraModal.classList.remove('show');
    });
  }

  if (closeCamera && cameraModal) {
    closeCamera.addEventListener('click', () => {
      cameraModal.classList.remove('show');
    });
  }

  if (cancelCamera && cameraModal) {
    cancelCamera.addEventListener('click', () => {
      cameraModal.classList.remove('show');
    });
  }

  copyBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const dataType = btn.getAttribute('data-text');
      let textToCopy = '';

      switch (dataType) {
        case 'date':
          textToCopy = document.getElementById('current-date')?.textContent || '';
          break;
        case 'time':
          textToCopy = document.getElementById('current-time')?.textContent || '';
          break;
        case 'location':
          textToCopy = document.getElementById('user-location')?.textContent || '';
          break;
      }

      copyToClipboard(textToCopy);
    });
  });

  updateDateTime();
  renderAds();
  initTestimonials();
  window.setTimeout(renderAds, 1500);
  setInterval(updateDateTime, 1000);
  getUserLocation();
})();
