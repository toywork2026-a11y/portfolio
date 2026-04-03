const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const supportsIntersectionObserver = "IntersectionObserver" in window;

const revealItems = [...document.querySelectorAll(".reveal")];

revealItems.forEach((item, index) => {
  item.style.setProperty("--reveal-order", String(index % 4));
});

if (reduceMotion || !supportsIntersectionObserver) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  revealItems.forEach((item) => {
    item.classList.add("will-reveal");

    if (item.getBoundingClientRect().top < window.innerHeight * 0.88) {
      item.classList.add("is-visible");
    }
  });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.18 }
  );

  revealItems.forEach((item) => {
    if (item.classList.contains("is-visible")) {
      return;
    }

    revealObserver.observe(item);
  });
}

const counters = document.querySelectorAll(".count");

const setCounterValue = (counter, value) => {
  const prefix = counter.dataset.prefix || "";
  const suffix = counter.dataset.suffix || "";
  counter.textContent = `${prefix}${value}${suffix}`;
};

const animateCounter = (counter) => {
  const target = Number(counter.dataset.target || 0);

  if (reduceMotion) {
    setCounterValue(counter, target);
    return;
  }

  const duration = 1400;
  const start = performance.now();

  const step = (timestamp) => {
    const progress = Math.min((timestamp - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    setCounterValue(counter, Math.round(target * eased));

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  };

  requestAnimationFrame(step);
};

if (reduceMotion || !supportsIntersectionObserver) {
  counters.forEach((counter) => animateCounter(counter));
} else {
  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.7 }
  );

  counters.forEach((counter) => {
    counterObserver.observe(counter);
  });
}

if (!reduceMotion) {
  const buttons = document.querySelectorAll(".magnetic");

  buttons.forEach((button) => {
    button.addEventListener("pointermove", (event) => {
      const rect = button.getBoundingClientRect();
      const offsetX = event.clientX - (rect.left + rect.width / 2);
      const offsetY = event.clientY - (rect.top + rect.height / 2);

      button.style.transform = `translate(${offsetX * 0.08}px, ${offsetY * 0.08}px)`;
    });

    button.addEventListener("pointerleave", () => {
      button.style.transform = "";
    });
  });

  const shell = document.querySelector(".page-shell");
  const casinoScene = document.querySelector(".casino-scene");

  window.addEventListener("pointermove", (event) => {
    const { innerWidth, innerHeight } = window;
    const moveX = (event.clientX / innerWidth - 0.5) * 22;
    const moveY = (event.clientY / innerHeight - 0.5) * 22;

    if (casinoScene) {
      casinoScene.style.setProperty("--scene-x", `${moveX * 0.45}px`);
      casinoScene.style.setProperty("--scene-y", `${moveY * 0.45}px`);
    }

    if (shell) {
      shell.style.setProperty("--spotlight-x", `${event.clientX}px`);
      shell.style.setProperty("--spotlight-y", `${event.clientY}px`);
    }
  });
}
