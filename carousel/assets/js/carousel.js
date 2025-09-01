document.addEventListener('DOMContentLoaded', () => {
  const carousel = document.querySelector('.carousel');
  const slides = document.querySelectorAll('.slide');
  const prevBtn = document.querySelector('.btn-prev');
  const nextBtn = document.querySelector('.btn-next');
  const startBtn = document.querySelector('[data-action="start"]');
  const stopBtn = document.querySelector('[data-action="stop"]');

  let currentIndex = 0;
  let autoplayInterval;

  // Live region pour annoncer les changements
  const liveregion = document.createElement('div');
  liveregion.setAttribute('aria-live', 'polite');
  liveregion.setAttribute('aria-atomic', 'true');
  liveregion.className = 'liveregion visuallyhidden';
  carousel.appendChild(liveregion);

  // Fonction principale : afficher une diapo
  function showSlide(oldIndex, newIndex, dir = null, announceItem = true) {
    // Réinitialiser toutes les diapos
    slides.forEach(slide => {
      slide.className = 'slide';
      slide.setAttribute('aria-hidden', 'true');
      slide.setAttribute('tabindex', '-1');
    });

    // Ancienne diapo encore visible (pendant sortie)
    slides[oldIndex].className = 'slide current';
    slides[oldIndex].removeAttribute('aria-hidden');

    // Nouvelle diapo en entrée
    const enteringClass = (dir === 'prev') ? 'prev' : 'next';
    slides[newIndex].className = `slide ${enteringClass}`;
    slides[newIndex].setAttribute('aria-hidden', 'true');

    // Déclencher la transition
    requestAnimationFrame(() => {
      slides[newIndex].classList.add('in-transition');
      slides[oldIndex].classList.add('in-transition');
      if (dir === 'prev') {
        slides[oldIndex].classList.add('reverse'); // sort vers la droite
      }
    });

    // Annonce dans la live region
    if (announceItem) {
      liveregion.textContent = `Diapo ${newIndex + 1} sur ${slides.length} affichée`;
    }

    // Mise à jour du slidenav
    document.querySelectorAll('.slidenav button').forEach((btn, i) => {
      if (i === newIndex) {
        btn.setAttribute('aria-current', 'true');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    // En fin de transition : finalise les états ARIA et focus
    const onEnd = () => {
      slides[oldIndex].classList.remove('in-transition', 'reverse');
      slides[newIndex].classList.remove('in-transition');

      slides[oldIndex].className = `slide ${(dir === 'prev') ? 'next' : 'prev'}`;
      slides[oldIndex].setAttribute('aria-hidden', 'true');
      slides[oldIndex].setAttribute('tabindex', '-1');

      slides[newIndex].className = 'slide current';
      slides[newIndex].removeAttribute('aria-hidden');
      slides[newIndex].setAttribute('tabindex', '0');
      slides[newIndex].focus();

      slides[newIndex].removeEventListener('transitionend', onEnd);
    };
    slides[newIndex].addEventListener('transitionend', onEnd);
  }

  // Fonctions de navigation
  function prevSlide(announce = true) {
    const old = currentIndex;
    currentIndex = (currentIndex > 0) ? currentIndex - 1 : slides.length - 1;
    showSlide(old, currentIndex, 'prev', announce);
  }

  function nextSlide(announce = true) {
    const old = currentIndex;
    currentIndex = (currentIndex < slides.length - 1) ? currentIndex + 1 : 0;
    showSlide(old, currentIndex, 'next', announce);
  }

  // --- Autoplay ---
  function startAnimation() {
    stopAnimation(); // éviter doublons
    autoplayInterval = setInterval(() => nextSlide(false), 5000);

    startBtn.setAttribute('aria-pressed', 'true');
    stopBtn.setAttribute('aria-pressed', 'false');
  }

  function suspendAnimation() {
    stopAnimation();
    startBtn.setAttribute('aria-pressed', 'false');
    stopBtn.setAttribute('aria-pressed', 'true');
  }

  function stopAnimation() {
    if (autoplayInterval) {
      clearInterval(autoplayInterval);
      autoplayInterval = null;
    }
  }

  // Événements de pause/reprise
  carousel.addEventListener('mouseenter', suspendAnimation);
  carousel.addEventListener('mouseleave', startAnimation);

  carousel.addEventListener('focusin', (event) => {
    if (!event.target.classList.contains('slide')) {
      suspendAnimation();
    }
  });
  carousel.addEventListener('focusout', () => {
    setTimeout(() => {
      if (!carousel.contains(document.activeElement)) {
        startAnimation();
      }
    }, 0);
  });

  // Navigation clavier
  function onKeydown(e) {
    if (e.key === 'ArrowLeft') prevSlide();
    if (e.key === 'ArrowRight') nextSlide();
  }
  carousel.addEventListener('keydown', onKeydown);
  document.querySelector('.carousel-footer')?.addEventListener('keydown', onKeydown);

  // Boutons préc./suiv.
  prevBtn.addEventListener('click', prevSlide);
  nextBtn.addEventListener('click', nextSlide);

  // Boutons start/stop
  stopBtn.addEventListener('click', suspendAnimation);
  startBtn.addEventListener('click', startAnimation);

  // Gestion des boutons slidenav
  document.querySelectorAll('.slidenav button').forEach((btn, i) => {
    btn.addEventListener('click', () => {
      if (i === currentIndex) return;
      const old = currentIndex;
      const dir = (i > old || (old === slides.length - 1 && i === 0)) ? 'next' : 'prev';
      currentIndex = i;
      showSlide(old, currentIndex, dir, true);
    });
  });

  // Initialisation
  showSlide(0, 0, null, false); // place la 1ère diapo sans animation
  startAnimation();

  // Gérer aussi le footer (pause au focus/survol)
  const footer = document.querySelector('.carousel-footer');
  if (footer) {
    footer.addEventListener('mouseenter', suspendAnimation);
    footer.addEventListener('mouseleave', startAnimation);
    footer.addEventListener('focusin', suspendAnimation);
    footer.addEventListener('focusout', () => {
      setTimeout(() => {
        if (!footer.contains(document.activeElement) && !carousel.contains(document.activeElement)) {
          startAnimation();
        }
      }, 0);
    });
  }
});
