const modal = document.querySelector(".image-modal");
const modalImage = modal?.querySelector(".image-modal__img");
const closeButton = modal?.querySelector(".image-modal__close");

const IMAGE_LINK_RE = /\.(avif|gif|jpe?g|png|svg|webp)(\?.*)?$/i;

function openModal(img) {
  if (!modal || !modalImage || typeof modal.showModal !== "function") {
    return;
  }
  modalImage.src = img.currentSrc || img.src;
  modalImage.alt = img.alt || "";
  modal.showModal();
}

function isModalCandidate(img) {
  if (!(img instanceof HTMLImageElement)) {
    return false;
  }
  if (
    img.closest(".image-modal") ||
    img.closest(".post-grid__media") ||
    img.classList.contains("work-card__logo") ||
    img.classList.contains("svg-icon")
  ) {
    return false;
  }
  const link = img.closest("a");
  if (link) {
    const href = link.getAttribute("href") || "";
    if (!IMAGE_LINK_RE.test(href)) {
      return false;
    }
  }
  return Boolean(img.currentSrc || img.src);
}

if (modal && modalImage && typeof modal.showModal === "function") {
  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }

    const heroTrigger = target.closest(".post-hero__trigger");
    if (heroTrigger) {
      const heroImg = heroTrigger.querySelector("img");
      if (heroImg) {
        openModal(heroImg);
      }
      return;
    }

    const img = target.closest("main img");
    if (img && isModalCandidate(img)) {
      const link = img.closest("a");
      if (link) {
        event.preventDefault();
      }
      openModal(img);
    }
  });

  closeButton?.addEventListener("click", () => {
    modal.close();
  });

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      modal.close();
    }
  });

  modal.addEventListener("close", () => {
    modalImage.removeAttribute("src");
    modalImage.alt = "";
  });
}
