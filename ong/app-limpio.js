
document.addEventListener("DOMContentLoaded", () => {

  // 1. Slider del Hero
  const wrapper = document.getElementById("heroSlidesWrapper");
  const dots = document.querySelectorAll(".hero-dot");

  if (wrapper && dots.length > 0) {
    let currentSlide = 0;
    const totalSlides = dots.length;
    let autoPlay;

    function goToSlide(index) {
      currentSlide = ((index % totalSlides) + totalSlides) % totalSlides;

      const targetXPercent = -currentSlide * 50;

      if (typeof gsap !== "undefined") {
        gsap.killTweensOf(wrapper);

        gsap.to(wrapper, {
          xPercent: targetXPercent,
          duration: 0.75,
          ease: "power2.inOut",
          overwrite: true
        });
      } else {
        wrapper.style.transform = `translateX(${targetXPercent}%)`;
      }

      dots.forEach((dot, i) => {
        dot.classList.toggle("is-active", i === currentSlide);
        dot.setAttribute("aria-pressed", i === currentSlide);
      });
    }

    function startAutoPlay() {
      clearInterval(autoPlay);

      autoPlay = setInterval(() => {
        goToSlide(currentSlide + 1);
      }, 4000);
    }

    if (typeof gsap !== "undefined") {
      gsap.set(wrapper, { xPercent: 0 });
    } else {
      wrapper.style.transform = "translateX(0%)";
    }

    startAutoPlay();

    dots.forEach((dot, index) => {
      dot.addEventListener("click", () => {
        goToSlide(index);
        startAutoPlay();
      });
    });
  }


  
  const loginForm = document.getElementById("loginForm");

  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const email = document.getElementById("email");
      const password = document.getElementById("password");

      if (!email || !password) return;

      const usuario = email.value.trim();
      const clave = password.value;

      if (usuario === "demo@terra.com" && clave === "terra123") {
        window.location.href = "dashboard.html";
      } else {
        alert("Correo o contraseña incorrectos");
      }
    });
  }



  const toggleBtn = document.getElementById("togglePass");
  const passInput = document.getElementById("password");

  if (toggleBtn && passInput) {
    toggleBtn.addEventListener("click", () => {
      const oculta = passInput.type === "password";

      passInput.type = oculta ? "text" : "password";
      toggleBtn.textContent = oculta ? "Ocultar" : "Mostrar";

      toggleBtn.setAttribute("aria-pressed", oculta);
    });
  }


  
  if (typeof gsap === "undefined") return;

  if (typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
  }


  
  if (document.querySelector(".gs-hero")) {
    gsap.fromTo(
      ".gs-hero > *",
      { opacity: 0, y: 20 },
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out"
      }
    );

    gsap.fromTo(
      ".gs-hero-visual",
      { opacity: 0, y: 24 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        delay: 0.12,
        ease: "power3.out"
      }
    );
  }


  
  if (typeof ScrollTrigger !== "undefined") {
    gsap.utils.toArray(".gs-section").forEach((section) => {
      gsap.fromTo(
        section,
        { opacity: 0.2, y: 36 },
        {
          opacity: 1,
          y: 0,
          duration: 0.75,
          ease: "power2.out",
          scrollTrigger: {
            trigger: section,
            start: "top 85%",
            end: "top 40%",
            scrub: 0.6
          }
        }
      );
    });


    
    gsap.utils.toArray(".counter").forEach((counter) => {
      const target = parseInt(counter.dataset.target, 10) || 0;
      const state = { value: 0 };

      gsap.to(state, {
        value: target,
        duration: 1.5,
        ease: "power2.out",
        scrollTrigger: {
          trigger: "#dashboard",
          start: "top 80%",
          once: true
        },
        onUpdate: () => {
          counter.textContent = Math.round(state.value).toLocaleString("es-AR");
        }
      });
    });
  }



  if (document.querySelector(".gs-login-shell")) {
    gsap.fromTo(
      ".gs-login-left > *, .gs-login-right > *",
      { opacity: 0, y: 18 },
      {
        opacity: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out"
      }
    );
  }

});
