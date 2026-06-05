import './style.css';

document.addEventListener('DOMContentLoaded', () => {
  
  /* ==========================================================================
     MOBILE HAMBURGER MENU TOGGLE
     ========================================================================== */
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-item');

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      navToggle.classList.toggle('active');
      navMenu.classList.toggle('active');
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) {
        navToggle.classList.remove('active');
        navMenu.classList.remove('active');
      }
    });

    // Close menu when clicking any nav item link
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('active');
        navMenu.classList.remove('active');
      });
    });
  }

  /* ==========================================================================
     SCROLL SENSITIVE HEADER BACKGROUND
     ========================================================================== */
  const mainHeader = document.getElementById('main-header');
  
  const handleScroll = () => {
    if (window.scrollY > 50) {
      mainHeader.classList.add('scrolled');
    } else {
      mainHeader.classList.remove('scrolled');
    }
  };

  if (mainHeader) {
    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Trigger initially to catch any pre-scrolled refreshes
  }

  /* ==========================================================================
     3D IPHONE TEARDOWN PHYSICS LERP ANIMATION LOOP
     ========================================================================== */
  const card = document.getElementById('teardown-interactive-card');
  const boardLayers = [
    { id: 'layer-glass', z: 150 },
    { id: 'layer-camera', z: 95 },
    { id: 'layer-board', z: 40 },
    { id: 'layer-battery', z: -15 },
    { id: 'layer-housing', z: -70 }
  ];

  // Map to hold elements and their current animation states
  const elements = boardLayers.map(layer => {
    const el = document.getElementById(layer.id);
    return {
      el: el,
      targetZ: layer.z,
      currentZ: 0,
      tag: el ? el.querySelector('.layer-label-tag') : null
    };
  });

  let isHovered = false;

  if (card && elements[0].el) {
    // Desktop mouse hover listeners
    card.addEventListener('mouseenter', () => {
      isHovered = true;
    });

    card.addEventListener('mouseleave', () => {
      isHovered = false;
    });

    // Mobile touch supports
    card.addEventListener('touchstart', () => {
      isHovered = true;
    }, { passive: true });

    document.addEventListener('touchend', (e) => {
      if (!card.contains(e.target)) {
        isHovered = false;
      }
    });

    // RequestAnimationFrame smooth physics update loop
    const updateTeardownPhysics = () => {
      // Calculate scroll factor: reaches 1.0 when scrolled 400px down
      const scrollFactor = Math.min(window.scrollY / 400, 1.0);
      
      // Target factor is 1.0 if hovered, else linked to scroll position
      const targetFactor = isHovered ? 1.0 : scrollFactor;
      
      elements.forEach(item => {
        if (item.el) {
          // Dynamic destination coordinate
          const destZ = targetFactor * item.targetZ;
          
          // Lerp formula: current = current + (destination - current) * easing
          item.currentZ += (destZ - item.currentZ) * 0.12;
          
          // Apply hardware-accelerated 3D translation
          item.el.style.transform = `translateZ(${item.currentZ}px)`;
          
          // Smoothly fade in labels based on actual separation distance
          if (item.tag) {
            const ratio = Math.abs(item.currentZ) / Math.abs(item.targetZ || 1);
            // Label is completely hidden below 15% separation, and reaches 100% opacity at 80% separation
            const opacity = Math.max(0, Math.min(0.9, (ratio - 0.15) * 1.54));
            item.tag.style.opacity = opacity;
            
            // Sync pointer scale and counter-rotate labels to keep them readable flat
            const scale = 0.8 + 0.2 * ratio;
            const rotZ = 35 - 5 * targetFactor;
            const rotX = -55 - 3 * targetFactor;
            item.tag.style.transform = `translate3d(0, 0, 0) rotateZ(${rotZ}deg) rotateX(${rotX}deg) scale(${scale})`;
          }
        }
      });

      requestAnimationFrame(updateTeardownPhysics);
    };

    // Initialize physics loop
    requestAnimationFrame(updateTeardownPhysics);
  }

  /* ==========================================================================
     INTERACTIVE QUICK ESTIMATE CALCULATOR
     ========================================================================== */
  const brandSelect = document.getElementById('brand-select');
  const issueSelect = document.getElementById('issue-select');
  const outputContainer = document.getElementById('estimate-output-container');
  const priceValue = document.getElementById('price-value');
  const repairTime = document.getElementById('repair-time');
  const submitBtn = document.getElementById('estimate-submit-btn');

  const pricingMatrix = {
    'Apple iPhone': {
      'Broken Screen': { range: '₹4,500 - ₹18,500', time: '1 to 2 Hours' },
      'Dead Battery': { range: '₹2,200 - ₹4,500', time: '1 Hour' },
      'Motherboard/Not Turning On': { range: '₹3,500 - ₹9,500', time: '3 to 5 Hours' },
      'Water Damage': { range: '₹2,500 - ₹5,500', time: '2 to 4 Hours' },
      'Charging Port': { range: '₹1,800 - ₹3,200', time: '1 Hour' },
      'Software Unlocking': { range: '₹1,500 - ₹3,000', time: '1 to 2 Hours' }
    },
    'Samsung': {
      'Broken Screen': { range: '₹3,500 - ₹14,500', time: '1 to 2 Hours' },
      'Dead Battery': { range: '₹1,500 - ₹2,800', time: '1 Hour' },
      'Motherboard/Not Turning On': { range: '₹2,800 - ₹6,800', time: '3 to 5 Hours' },
      'Water Damage': { range: '₹1,800 - ₹4,000', time: '2 to 4 Hours' },
      'Charging Port': { range: '₹800 - ₹1,800', time: '1 Hour' },
      'Software Unlocking': { range: '₹800 - ₹1,800', time: '1 to 2 Hours' }
    },
    'OnePlus': {
      'Broken Screen': { range: '₹4,000 - ₹12,000', time: '1 to 2 Hours' },
      'Dead Battery': { range: '₹1,600 - ₹2,900', time: '1 Hour' },
      'Motherboard/Not Turning On': { range: '₹3,000 - ₹7,500', time: '3 to 5 Hours' },
      'Water Damage': { range: '₹2,000 - ₹4,500', time: '2 to 4 Hours' },
      'Charging Port': { range: '₹900 - ₹2,000', time: '1 Hour' },
      'Software Unlocking': { range: '₹900 - ₹1,800', time: '1 to 2 Hours' }
    },
    'Xiaomi': {
      'Broken Screen': { range: '₹2,200 - ₹6,500', time: '1 to 2 Hours' },
      'Dead Battery': { range: '₹1,200 - ₹1,800', time: '1 Hour' },
      'Motherboard/Not Turning On': { range: '₹1,800 - ₹4,200', time: '3 to 5 Hours' },
      'Water Damage': { range: '₹1,200 - ₹2,500', time: '2 to 4 Hours' },
      'Charging Port': { range: 'rgba(255,255,255,0.05)', time: '1 Hour' }, // Fixed value
      'Software Unlocking': { range: '₹500 - ₹1,200', time: '1 to 2 Hours' }
    },
    'RealMe': {
      'Broken Screen': { range: '₹2,000 - ₹5,500', time: '1 to 2 Hours' },
      'Dead Battery': { range: '₹1,100 - ₹1,700', time: '1 Hour' },
      'Motherboard/Not Turning On': { range: '₹1,800 - ₹3,800', time: '3 to 5 Hours' },
      'Water Damage': { range: '₹1,200 - ₹2,400', time: '2 to 4 Hours' },
      'Charging Port': { range: '₹600 - ₹1,100', time: '1 Hour' },
      'Software Unlocking': { range: '₹500 - ₹1,200', time: '1 to 2 Hours' }
    },
    'Others': {
      'Broken Screen': { range: '₹1,800 - ₹5,000', time: '1 to 2 Hours' },
      'Dead Battery': { range: '₹1,000 - ₹1,600', time: '1 Hour' },
      'Motherboard/Not Turning On': { range: '₹1,500 - ₹3,500', time: '3 to 5 Hours' },
      'Water Damage': { range: '₹1,000 - ₹2,000', time: '2 to 4 Hours' },
      'Charging Port': { range: '₹500 - ₹1,000', time: '1 Hour' },
      'Software Unlocking': { range: '₹500 - ₹1,000', time: '1 to 2 Hours' }
    }
  };

  // Adjust charging port for Xiaomi row data value typo from previous edit
  pricingMatrix['Xiaomi']['Charging Port'] = { range: '₹600 - ₹1,200', time: '1 Hour' };

  const updateEstimate = () => {
    const selectedBrand = brandSelect.value;
    const selectedIssue = issueSelect.value;

    if (!selectedBrand) {
      issueSelect.disabled = true;
      outputContainer.classList.add('hidden');
      submitBtn.disabled = true;
      return;
    }

    issueSelect.disabled = false;

    if (selectedBrand && selectedIssue) {
      const data = pricingMatrix[selectedBrand]?.[selectedIssue];
      if (data) {
        priceValue.textContent = data.range;
        repairTime.textContent = data.time;
        outputContainer.classList.remove('hidden');
        submitBtn.disabled = false;
        
        const waText = `Hi Siddiq Phone Fix, I want to get my ${selectedBrand} repaired. The issue is ${selectedIssue}. Please claim my student discount and check booking slots.`;
        const encodedText = encodeURIComponent(waText);
        
        submitBtn.onclick = () => {
          window.open(`https://wa.me/919063465645?text=${encodedText}`, '_blank');
        };
      }
    }
  };

  if (brandSelect && issueSelect) {
    brandSelect.addEventListener('change', () => {
      issueSelect.value = "";
      updateEstimate();
    });
    issueSelect.addEventListener('change', updateEstimate);
  }

  /* ==========================================================================
     TESTIMONIALS CAROUSEL
     ========================================================================== */
  const slides = document.querySelectorAll('.testimonial-slide');
  const prevBtn = document.getElementById('carousel-prev-btn');
  const nextBtn = document.getElementById('carousel-next-btn');
  const indicators = document.querySelectorAll('.carousel-indicators .indicator');
  
  let currentSlide = 0;
  let carouselInterval = null;

  const goToSlide = (n) => {
    slides[currentSlide].classList.remove('active');
    indicators[currentSlide].classList.remove('active');
    
    currentSlide = (n + slides.length) % slides.length;
    
    slides[currentSlide].classList.add('active');
    indicators[currentSlide].classList.add('active');
  };

  const nextSlide = () => {
    goToSlide(currentSlide + 1);
  };

  const prevSlide = () => {
    goToSlide(currentSlide - 1);
  };

  const startAutoSlide = () => {
    stopAutoSlide();
    carouselInterval = setInterval(nextSlide, 6000);
  };

  const stopAutoSlide = () => {
    if (carouselInterval) {
      clearInterval(carouselInterval);
    }
  };

  if (slides.length > 0) {
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        nextSlide();
        startAutoSlide();
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        prevSlide();
        startAutoSlide();
      });
    }

    indicators.forEach((indicator) => {
      indicator.addEventListener('click', (e) => {
        const index = parseInt(e.target.getAttribute('data-index'), 10);
        goToSlide(index);
        startAutoSlide();
      });
    });

    const carouselWrapper = document.querySelector('.testimonials-carousel-wrapper');
    if (carouselWrapper) {
      carouselWrapper.addEventListener('mouseenter', stopAutoSlide);
      carouselWrapper.addEventListener('mouseleave', startAutoSlide);
    }

    startAutoSlide();
  }

});
