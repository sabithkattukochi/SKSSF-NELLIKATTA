(function () {
  "use strict";

  const {
    POSTER_WIDTH,
    POSTER_HEIGHT,
    PHOTO_SLOT,
    THEMES,
    renderPoster,
  } = window.CampaignPoster;

  const state = {
    themeId: "emerald",
    supporterName: "",
    posterTitle: "പ്രവർത്തന ഫണ്ട് സമാഹരണം",
    campaignDate: "DECEMBER 15-31",
    badgeText: "ഞാനും പങ്കാളിയായി",
    photoImg: null,
    photo: {
      offsetX: 0,
      offsetY: 0,
      zoom: 1,
      rotation: 0,
      flipH: false,
    },
  };

  const assets = {
    flagImg: null,
  };

  let toastTimer = null;

  const el = {
    themePills: Array.from(document.querySelectorAll(".theme-pill")),
    previewThemeLabel: document.getElementById("previewThemeLabel"),
    btnTapCirclePrompt: document.getElementById("btnTapCirclePrompt"),
    previewCanvas: document.getElementById("previewCanvas"),
    inputSupporterName: document.getElementById("inputSupporterName"),
    inputPosterTitle: document.getElementById("inputPosterTitle"),
    inputCampaignDate: document.getElementById("inputCampaignDate"),
    inputBadgeText: document.getElementById("inputBadgeText"),
    detailsDateText: document.getElementById("detailsDateText"),
    detailsBadgeText: document.getElementById("detailsBadgeText"),
    presetChips: Array.from(document.querySelectorAll(".preset-chip")),
    photoDropZone: document.getElementById("photoDropZone"),
    photoInput: document.getElementById("photoInput"),
    photoUploadLabel: document.getElementById("photoUploadLabel"),
    photoAdjustPanel: document.getElementById("photoAdjustPanel"),
    photoStatus: document.getElementById("photoStatus"),
    btnRemovePhoto: document.getElementById("btnRemovePhoto"),
    zoomRange: document.getElementById("zoomRange"),
    zoomValue: document.getElementById("zoomValue"),
    rotateRange: document.getElementById("rotateRange"),
    rotateValue: document.getElementById("rotateValue"),
    btnFlipH: document.getElementById("btnFlipH"),
    btnCenterPhoto: document.getElementById("btnCenterPhoto"),
    btnDownload: document.getElementById("btnDownload"),
    btnWhatsappShare: document.getElementById("btnWhatsappShare"),
    btnTopShare: document.getElementById("btnTopShare"),
    toast: document.getElementById("toast"),
  };

  const ctx = el.previewCanvas.getContext("2d");

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.hidden = true;
    }, 3200);
  }

  function render() {
    const theme = THEMES[state.themeId] || THEMES.emerald;
    el.previewThemeLabel.textContent = `LIVE POSTER PREVIEW (${theme.label.toUpperCase()})`;
    el.previewCanvas.classList.toggle("has-photo", Boolean(state.photoImg));
    el.btnTapCirclePrompt.textContent = state.photoImg
      ? "ഫോട്ടോ മാറ്റുക (Change Photo)"
      : "വട്ടത്തിൽ തൊട്ട് ഫോട്ടോ ചേർക്കാം";
    renderPoster(ctx, state, assets, { isExport: false });
  }

  function resetPhotoTransforms() {
    state.photo.offsetX = 0;
    state.photo.offsetY = 0;
    state.photo.zoom = 1;
    state.photo.rotation = 0;
    state.photo.flipH = false;
    el.zoomRange.value = "1";
    el.zoomValue.textContent = "100%";
    el.rotateRange.value = "0";
    el.rotateValue.textContent = "0°";
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Could not read file."));
      reader.readAsDataURL(file);
    });
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Could not load image."));
      img.src = src;
    });
  }

  async function handlePhotoFile(file) {
    if (!file || !file.type.startsWith("image/")) {
      showToast("Please select a valid image file (JPG, PNG, WebP).");
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const img = await loadImage(dataUrl);
      state.photoImg = img;
      el.photoUploadLabel.textContent = file.name;
      el.photoStatus.textContent = `Photo Ready (${img.width}×${img.height})`;
      el.photoAdjustPanel.hidden = false;
      resetPhotoTransforms();
      render();
      showToast("Photo added! Drag inside the circle to adjust framing.");
    } catch (err) {
      showToast(err.message || "Unable to load selected photo.");
    }
  }

  function clearPhoto() {
    state.photoImg = null;
    el.photoInput.value = "";
    el.photoUploadLabel.textContent = "+ Choose from Gallery or Camera";
    el.photoAdjustPanel.hidden = true;
    resetPhotoTransforms();
    render();
  }

  function slugify(value) {
    return (value || "poster")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function renderExportBlob() {
    const offscreen = document.createElement("canvas");
    offscreen.width = POSTER_WIDTH;
    offscreen.height = POSTER_HEIGHT;
    const oCtx = offscreen.getContext("2d");
    renderPoster(oCtx, state, assets, { isExport: true });

    return new Promise((resolve) => {
      offscreen.toBlob((blob) => resolve(blob), "image/png", 1);
    });
  }

  async function downloadPoster() {
    const blob = await renderExportBlob();
    if (!blob) {
      showToast("Export failed. Please try again.");
      return;
    }
    const namePart = state.supporterName.trim()
      ? `-${slugify(state.supporterName)}`
      : "";
    const filename = `skssf-nellikatta-campaign${namePart}.png`;

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(`Downloaded ${filename}`);
  }

  function buildShareMessage() {
    const nameLine = state.supporterName.trim()
      ? `*${state.supporterName.trim()}* — `
      : "";
    return `${nameLine}*SKSSF NELLIKATTA UNIT — പ്രവർത്തന ഫണ്ട് സമാഹരണം (${state.campaignDate})*.\n\nഞാനും പങ്കാളിയായി! നിങ്ങളുടെ പോസ്റ്റർ ഇവിടെ നിർമ്മിക്കൂ:`;
  }

  function shareOnWhatsapp() {
    const pageUrl = window.location.protocol.startsWith("http")
      ? `\n${window.location.href}`
      : "";
    const text = encodeURIComponent(buildShareMessage() + pageUrl);
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  }

  async function topShare() {
    const blob = await renderExportBlob();
    const file = blob
      ? new File([blob], "skssf-nellikatta-campaign.png", { type: "image/png" })
      : null;

    if (navigator.share) {
      try {
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: "SKSSF Nellikatta Unit — പ്രവർത്തന ഫണ്ട് സമാഹരണം",
            text: buildShareMessage(),
            files: [file],
          });
          return;
        }
        await navigator.share({
          title: "SKSSF Nellikatta Unit — പ്രവർത്തന ഫണ്ട് സമാഹരണം",
          text: buildShareMessage(),
          url: window.location.href,
        });
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }

    if (navigator.clipboard && window.location.protocol.startsWith("http")) {
      try {
        await navigator.clipboard.writeText(window.location.href);
        showToast("Campaign link copied to clipboard!");
        return;
      } catch (_) {}
    }

    downloadPoster();
  }

  function isPointInsidePhotoCircle(clientX, clientY) {
    const rect = el.previewCanvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * POSTER_WIDTH;
    const y = ((clientY - rect.top) / rect.height) * POSTER_HEIGHT;
    const dx = x - PHOTO_SLOT.cx;
    const dy = y - PHOTO_SLOT.cy;
    return Math.hypot(dx, dy) <= PHOTO_SLOT.radius + 14;
  }

  function bindCanvasInteractions() {
    let isDragging = false;
    let moved = false;
    let lastX = 0;
    let lastY = 0;

    el.previewCanvas.addEventListener("pointerdown", (e) => {
      if (!state.photoImg) {
        if (isPointInsidePhotoCircle(e.clientX, e.clientY)) {
          el.photoInput.click();
        }
        return;
      }
      isDragging = true;
      moved = false;
      lastX = e.clientX;
      lastY = e.clientY;
      el.previewCanvas.setPointerCapture(e.pointerId);
    });

    el.previewCanvas.addEventListener("pointermove", (e) => {
      if (!isDragging || !state.photoImg) return;
      const rect = el.previewCanvas.getBoundingClientRect();
      const scaleX = POSTER_WIDTH / rect.width;
      const scaleY = POSTER_HEIGHT / rect.height;

      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) moved = true;

      state.photo.offsetX += dx * scaleX;
      state.photo.offsetY += dy * scaleY;
      lastX = e.clientX;
      lastY = e.clientY;
      render();
    });

    const endDrag = (e) => {
      if (!isDragging) return;
      isDragging = false;
      if (el.previewCanvas.hasPointerCapture(e.pointerId)) {
        el.previewCanvas.releasePointerCapture(e.pointerId);
      }
      if (!moved && isPointInsidePhotoCircle(e.clientX, e.clientY)) {
        // Gentle tap hint without blocking drag
      }
    };

    el.previewCanvas.addEventListener("pointerup", endDrag);
    el.previewCanvas.addEventListener("pointercancel", endDrag);

    el.previewCanvas.addEventListener(
      "wheel",
      (e) => {
        if (!state.photoImg) return;
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.06 : -0.06;
        state.photo.zoom = Math.min(3, Math.max(0.5, Number((state.photo.zoom + delta).toFixed(2))));
        el.zoomRange.value = String(state.photo.zoom);
        el.zoomValue.textContent = `${Math.round(state.photo.zoom * 100)}%`;
        render();
      },
      { passive: false }
    );

    // Drag-and-drop onto canvas or dropzone
    [el.photoDropZone, el.previewCanvas].forEach((target) => {
      target.addEventListener("dragover", (e) => {
        e.preventDefault();
        el.photoDropZone.classList.add("drag-over");
      });
      target.addEventListener("dragleave", () => {
        el.photoDropZone.classList.remove("drag-over");
      });
      target.addEventListener("drop", (e) => {
        e.preventDefault();
        el.photoDropZone.classList.remove("drag-over");
        const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (file) handlePhotoFile(file);
      });
    });
  }

  function bindEvents() {
    el.themePills.forEach((pill) => {
      pill.addEventListener("click", () => {
        state.themeId = pill.dataset.theme;
        el.themePills.forEach((p) => {
          const active = p === pill;
          p.classList.toggle("active", active);
          p.setAttribute("aria-selected", String(active));
        });
        render();
      });
    });

    el.inputSupporterName.addEventListener("input", (e) => {
      state.supporterName = e.target.value;
      render();
    });

    if (el.inputPosterTitle) {
      el.inputPosterTitle.addEventListener("input", (e) => {
        state.posterTitle = e.target.value;
        render();
      });
    }

    if (el.inputCampaignDate) {
      el.inputCampaignDate.addEventListener("input", (e) => {
        state.campaignDate = e.target.value;
        if (el.detailsDateText) {
          el.detailsDateText.textContent = state.campaignDate || "DECEMBER 15-31";
        }
        render();
      });
    }

    if (el.inputBadgeText) {
      el.inputBadgeText.addEventListener("input", (e) => {
        state.badgeText = e.target.value;
        if (el.detailsBadgeText) {
          el.detailsBadgeText.textContent = `"${state.badgeText || "ഞാനും പങ്കാളിയായി"}"`;
        }
        render();
      });
    }

    el.presetChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const val = chip.dataset.badge || "";
        state.badgeText = val;
        if (el.inputBadgeText) el.inputBadgeText.value = val;
        if (el.detailsBadgeText) el.detailsBadgeText.textContent = `"${val}"`;
        render();
      });
    });

    el.photoInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) handlePhotoFile(file);
    });

    el.btnTapCirclePrompt.addEventListener("click", () => {
      el.photoInput.click();
    });

    el.btnRemovePhoto.addEventListener("click", clearPhoto);

    el.zoomRange.addEventListener("input", (e) => {
      state.photo.zoom = Number(e.target.value);
      el.zoomValue.textContent = `${Math.round(state.photo.zoom * 100)}%`;
      render();
    });

    el.rotateRange.addEventListener("input", (e) => {
      state.photo.rotation = Number(e.target.value);
      el.rotateValue.textContent = `${state.photo.rotation}°`;
      render();
    });

    el.btnFlipH.addEventListener("click", () => {
      state.photo.flipH = !state.photo.flipH;
      render();
    });

    el.btnCenterPhoto.addEventListener("click", () => {
      state.photo.offsetX = 0;
      state.photo.offsetY = 0;
      render();
    });

    el.btnDownload.addEventListener("click", downloadPoster);
    el.btnWhatsappShare.addEventListener("click", shareOnWhatsapp);
    el.btnTopShare.addEventListener("click", topShare);
  }

  async function init() {
    if (el.inputPosterTitle && el.inputPosterTitle.value.trim()) {
      state.posterTitle = el.inputPosterTitle.value.trim();
    }
    if (el.inputCampaignDate && el.inputCampaignDate.value.trim()) {
      state.campaignDate = el.inputCampaignDate.value.trim();
    }
    if (el.inputBadgeText && el.inputBadgeText.value.trim()) {
      state.badgeText = el.inputBadgeText.value.trim();
    }

    bindCanvasInteractions();
    bindEvents();
    render();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => render()).catch(() => {});
    }

    if (window.SKSSF_FLAG_DATA_URL) {
      try {
        assets.flagImg = await loadImage(window.SKSSF_FLAG_DATA_URL);
        render();
      } catch (_) {
        // Fallback text badge draws if image fails
      }
    }
  }

  init();
})();
