document.addEventListener('DOMContentLoaded', () => {
    const carousel = document.querySelector('.carousel');
    const slides = document.querySelectorAll('.slide');
    const prevBtn = document.querySelector('.btn-prev');
    const nextBtn = document.querySelector('.btn-next');
    const startBtn = document.querySelector('[data-action="start"]');
    const stopBtn = document.querySelector('[data-action="stop"]');

    let currentIndex = 0;
    let autoplayInterval;

    // Cible la région vivante directement dans le HTML
    const liveregion = document.querySelector('.slides-container');

    // Afficher un slide
    function showSlide(new_current, transition = null, announceItem = true, setFocus = true) {
      const new_prev = (new_current > 0) ? new_current - 1 : slides.length - 1;
      const new_next = (new_current < slides.length - 1) ? new_current + 1 : 0;

      // Réinitialiser toutes les diapos
      slides.forEach((slide) => {
        slide.className = 'slide';
        slide.setAttribute('aria-hidden', 'true'); // masquer par défaut
        slide.setAttribute('tabindex', '-1');      // pas focusable
      });

      // Appliquer les rôles
      slides[new_prev].className = 'prev slide';
      slides[new_prev].setAttribute('aria-hidden', 'true');

      slides[new_next].className = 'next slide';
      slides[new_next].setAttribute('aria-hidden', 'true');

      slides[new_current].className = 'current slide';
      slides[new_current].removeAttribute('aria-hidden'); // seul visible
      if (setFocus) {
        slides[new_current].setAttribute('tabindex', '0');
        slides[new_current].focus();
      }

      // Gérer les transitions
      if (transition === 'next') {
        slides[new_next].classList.add('in-transition');
        slides[new_current].classList.add('in-transition');
      }
      if (transition === 'prev') {
        slides[new_prev].classList.add('in-transition');
        slides[new_current].classList.add('in-transition', 'reverse');
      }

      // Live region pour annoncer le changement
      if (announceItem) {
        liveregion.textContent = `Diapo ${new_current + 1} sur ${slides.length} affichée`;
      }

      // Mise à jour du slidenav
      document.querySelectorAll('.slidenav button').forEach((btn, i) => {
        if (i === new_current) {
          btn.setAttribute('aria-current', 'true');
        } else {
          btn.removeAttribute('aria-current');
        }
      });
    }

    // Fonctions de navigation
    function prevSlide(announce = true, setFocus = true) {
        currentIndex = currentIndex > 0 ? currentIndex - 1 : slides.length - 1;
        showSlide(currentIndex, 'prev', announce, setFocus);
    }

    function nextSlide(announce = true, setFocus = true) {
        currentIndex = currentIndex < slides.length - 1 ? currentIndex + 1 : 0;
        showSlide(currentIndex, 'next', announce, setFocus);
    }

    // --- Autoplay ---
    function startAnimation() {
      stopAnimation(); // éviter doublons
      autoplayInterval = setInterval(() => nextSlide(false, false), 5000);

      // mettre à jour aria-pressed
      startBtn.setAttribute('aria-pressed', 'true');
      stopBtn.setAttribute('aria-pressed', 'false');
    }

    function suspendAnimation() {
      stopAnimation();
      // mettre à jour aria-pressed
      startBtn.setAttribute('aria-pressed', 'false');
      stopBtn.setAttribute('aria-pressed', 'true');
    }

    function stopAnimation() {
      if (autoplayInterval) {
        clearInterval(autoplayInterval);
        autoplayInterval = null;
      }
    }

    // Événements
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

    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') prevSlide(true, true);
        if (e.key === 'ArrowRight') nextSlide(true, true);
    });

    prevBtn.addEventListener('click', () => prevSlide(true, true));
    nextBtn.addEventListener('click', () => nextSlide(true, true));

    document.querySelector('[data-action="stop"]').addEventListener('click', suspendAnimation);
    document.querySelector('[data-action="start"]').addEventListener('click', startAnimation);

  slides.forEach(slide => {
    slide.addEventListener('transitionend', () => {
      // Nettoyage des classes
      slide.classList.remove('in-transition', 'reverse');

      // Vérifier si la diapo est la courante
      if (slide.classList.contains('current')) {
        slide.removeAttribute('aria-hidden'); // exposée aux AT
      } else {
        slide.setAttribute('aria-hidden', 'true'); // masquée
      }
    });
  });

    // Gestion des boutons slidenav
    document.querySelectorAll('.slidenav button').forEach((btn, i) => {
        btn.addEventListener('click', () => {
            currentIndex = i;
            showSlide(currentIndex, null, true, true);
        });
    });

    // Initialisation
    showSlide(currentIndex, false, false, false);
    startAnimation();
});