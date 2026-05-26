/**
 * Hogan's Great Sandwiches — Main JavaScript
 * Lightweight, no framework dependency.
 */

document.addEventListener('DOMContentLoaded', function() {

  // --- Contact Form ---
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async function(e) {
      e.preventDefault();

      const responseEl = document.getElementById('form-response');
      const submitBtn = contactForm.querySelector('.form-submit');

      // Get form data
      const formData = {
        name: document.getElementById('name').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        email: document.getElementById('email').value.trim(),
        message: document.getElementById('message').value.trim()
      };

      // Validate
      if (!formData.email || !formData.message) {
        responseEl.className = 'form-response error';
        responseEl.textContent = 'Please fill in your email and message.';
        responseEl.style.display = 'block';
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        responseEl.className = 'form-response error';
        responseEl.textContent = 'Please enter a valid email address.';
        responseEl.style.display = 'block';
        return;
      }

      // Submit
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });

        const data = await res.json();

        if (res.ok) {
          responseEl.className = 'form-response success';
          responseEl.textContent = data.message || 'Thank you! We will get back to you soon. Go Gators! 🐊';
          responseEl.style.display = 'block';
          contactForm.reset();
        } else {
          responseEl.className = 'form-response error';
          responseEl.textContent = data.error || 'Something went wrong. Please call us at (352) 376-6224.';
          responseEl.style.display = 'block';
        }
      } catch (err) {
        responseEl.className = 'form-response error';
        responseEl.textContent = 'Could not send message. Please call us at (352) 376-6224 or email info@hogansgreatsandwiches.com.';
        responseEl.style.display = 'block';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Message';
      }
    });
  }

  // --- Mobile Menu Close on Link Click ---
  document.querySelectorAll('.nav-links a').forEach(function(link) {
    link.addEventListener('click', function() {
      document.querySelector('.nav-links').classList.remove('open');
    });
  });

  // --- Active Nav Highlight ---
  const currentPath = window.location.pathname;
  document.querySelectorAll('.nav-links a').forEach(function(link) {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '/' && href === '/')) {
      link.classList.add('active');
    }

    // Handle subpages
    if (currentPath !== '/' && href !== '/' && currentPath.startsWith(href)) {
      link.classList.add('active');
    }
  });

  // --- Smooth scroll for anchor links ---
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // --- Lazy load images ---
  if ('loading' in HTMLImageElement.prototype) {
    document.querySelectorAll('img[loading="lazy"]').forEach(function(img) {
      img.src = img.dataset.src || img.src;
    });
  }

});
