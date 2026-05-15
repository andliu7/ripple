// ── Form submit loading state ──────────────────────────────────
const form = document.getElementById('journalForm');
if (form) {
  form.addEventListener('submit', () => {
    const btn = document.getElementById('submitBtn');
    const btnText = btn.querySelector('.btn-text');
    const btnLoading = btn.querySelector('.btn-loading');
    if (btn && btnText && btnLoading) {
      btnText.classList.add('hidden');
      btnLoading.classList.remove('hidden');
      btn.classList.add('loading');
    }
  });
}

// ── Intersection Observer for card reveal animations ───────────
const cards = document.querySelectorAll('.fade-in-up');
if ('IntersectionObserver' in window && cards.length) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  cards.forEach(card => {
    // Start hidden (animation handles initial state via CSS)
    observer.observe(card);
  });
}
