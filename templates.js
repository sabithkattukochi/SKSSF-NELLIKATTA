(function (global) {
  "use strict";

  const POSTER_WIDTH = 1080;
  const POSTER_HEIGHT = 1350;
  const FONT_STACK = '"Noto Sans Malayalam", "Anek Malayalam", "Malayalam Sangam MN", "Kohinoor Malayalam", "Nirmala UI", "Segoe UI", Roboto, sans-serif';

  // Circular photo slot geometry (shared with hit-testing in app.js)
  const PHOTO_SLOT = {
    cx: 540,
    cy: 790,
    radius: 204,
  };

  const THEMES = {
    emerald: {
      id: "emerald",
      label: "Emerald Grand",
      bgTop: "#022c22",
      bgMid: "#064e3b",
      bgBottom: "#047857",
      glow: "rgba(52, 211, 153, 0.24)",
      goldLight: "#fef08a",
      goldMain: "#facc15",
      goldDeep: "#ca8a04",
      pillBg: "#064e3b",
      pillBorder: "#facc15",
      mandalaColor: "rgba(167, 243, 208, 0.22)",
      archColor: "rgba(253, 224, 71, 0.24)",
      footerBg: "#022c22",
      nameColor: "#064e3b",
    },
    royal: {
      id: "royal",
      label: "Royal Teal",
      bgTop: "#071d36",
      bgMid: "#0f3a5d",
      bgBottom: "#0d9488",
      glow: "rgba(45, 212, 191, 0.22)",
      goldLight: "#fde68a",
      goldMain: "#fbbf24",
      goldDeep: "#b45309",
      pillBg: "#0f3a5d",
      pillBorder: "#fbbf24",
      mandalaColor: "rgba(153, 246, 228, 0.2)",
      archColor: "rgba(251, 191, 36, 0.24)",
      footerBg: "#071d36",
      nameColor: "#0f3a5d",
    },
    golden: {
      id: "golden",
      label: "Golden Heritage",
      bgTop: "#1f0d05",
      bgMid: "#451a03",
      bgBottom: "#78350f",
      glow: "rgba(251, 191, 36, 0.24)",
      goldLight: "#fef9c3",
      goldMain: "#fde047",
      goldDeep: "#d97706",
      pillBg: "#451a03",
      pillBorder: "#fde047",
      mandalaColor: "rgba(253, 230, 138, 0.2)",
      archColor: "rgba(253, 224, 71, 0.28)",
      footerBg: "#291004",
      nameColor: "#451a03",
    },
  };

  function measureVisualTextWidth(ctx, text) {
    const m = ctx.measureText(text);
    if (
      typeof m.actualBoundingBoxLeft === "number" &&
      typeof m.actualBoundingBoxRight === "number"
    ) {
      return Math.max(m.width, m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
    }
    return m.width;
  }

  function fitFontSize(ctx, text, maxWidth, weight, startSize, minSize) {
    let size = startSize;
    while (size > minSize) {
      ctx.font = `${weight} ${size}px ${FONT_STACK}`;
      if (measureVisualTextWidth(ctx, text) <= maxWidth) {
        return size;
      }
      size -= 2;
    }
    ctx.font = `${weight} ${minSize}px ${FONT_STACK}`;
    return minSize;
  }

  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }

  function drawIslamicMandala(ctx, cx, cy, outerR, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = color;

    // Outer & inner concentric rings
    [1, 0.84, 0.66, 0.48, 0.3].forEach((scale, idx) => {
      ctx.lineWidth = idx === 0 ? 3 : 2;
      ctx.beginPath();
      ctx.arc(0, 0, outerR * scale, 0, Math.PI * 2);
      ctx.stroke();
    });

    // 16-fold Islamic star petals
    const petals = 16;
    for (let i = 0; i < petals; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI * 2) / petals);

      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -outerR * 0.3);
      ctx.quadraticCurveTo(outerR * 0.12, -outerR * 0.58, 0, -outerR * 0.84);
      ctx.quadraticCurveTo(-outerR * 0.12, -outerR * 0.58, 0, -outerR * 0.3);
      ctx.stroke();

      // Small diamond tip
      ctx.beginPath();
      ctx.moveTo(0, -outerR * 0.86);
      ctx.lineTo(outerR * 0.045, -outerR * 0.93);
      ctx.lineTo(0, -outerR);
      ctx.lineTo(-outerR * 0.045, -outerR * 0.93);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    // Interlocking 8-point star (Rub el Hizb style)
    for (let j = 0; j < 2; j++) {
      ctx.save();
      ctx.rotate((j * Math.PI) / 4);
      const side = outerR * 0.56;
      ctx.lineWidth = 2.2;
      ctx.strokeRect(-side / 2, -side / 2, side, side);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawHangingLantern(ctx, x, chainTopY, lanternY, scale, theme) {
    ctx.save();

    // Warm radial lantern glow
    const halo = ctx.createRadialGradient(x, lanternY + 46 * scale, 4, x, lanternY + 46 * scale, 96 * scale);
    halo.addColorStop(0, "rgba(253, 224, 71, 0.52)");
    halo.addColorStop(0.5, "rgba(250, 204, 21, 0.16)");
    halo.addColorStop(1, "rgba(250, 204, 21, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(x, lanternY + 46 * scale, 96 * scale, 0, Math.PI * 2);
    ctx.fill();

    // Hanging chain
    ctx.strokeStyle = theme.goldMain;
    ctx.lineWidth = 2.5 * scale;
    ctx.beginPath();
    ctx.moveTo(x, chainTopY);
    ctx.lineTo(x, lanternY);
    ctx.stroke();

    ctx.translate(x, lanternY);
    ctx.scale(scale, scale);

    // Top ring & dome
    ctx.strokeStyle = theme.goldLight;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 5, 5, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = theme.goldDeep;
    ctx.beginPath();
    ctx.moveTo(-18, 26);
    ctx.quadraticCurveTo(0, 6, 18, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lantern glass body
    const bodyGrad = ctx.createLinearGradient(0, 26, 0, 74);
    bodyGrad.addColorStop(0, "#fef9c3");
    bodyGrad.addColorStop(0.6, "#fde047");
    bodyGrad.addColorStop(1, "#f59e0b");
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-20, 26);
    ctx.lineTo(20, 26);
    ctx.lineTo(14, 74);
    ctx.lineTo(-14, 74);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = theme.goldDeep;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Lattice bars
    ctx.beginPath();
    ctx.moveTo(-7, 26);
    ctx.lineTo(-5, 74);
    ctx.moveTo(7, 26);
    ctx.lineTo(5, 74);
    ctx.stroke();

    // Bottom finial
    ctx.fillStyle = theme.goldDeep;
    ctx.beginPath();
    ctx.moveTo(-14, 74);
    ctx.lineTo(14, 74);
    ctx.lineTo(0, 90);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawFourPointStar(ctx, x, y, r, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.quadraticCurveTo(0, 0, 0, r);
    ctx.quadraticCurveTo(0, 0, -r, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCrescentIcon(ctx, cx, cy, r, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(cx + r * 0.36, cy - r * 0.14, r * 0.84, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawSkssfCrest(ctx, flagImg, theme) {
    const cx = 928;
    const cy = 142;
    const r = 88;

    ctx.save();
    // Soft outer golden glow
    const glow = ctx.createRadialGradient(cx, cy, r * 0.6, cx, cy, r + 26);
    glow.addColorStop(0, "rgba(253, 224, 71, 0.35)");
    glow.addColorStop(1, "rgba(253, 224, 71, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 26, 0, Math.PI * 2);
    ctx.fill();

    // White circular crest backdrop so the SKSSF flag integrates cleanly
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 4, 0, Math.PI * 2);
    ctx.clip();

    if (flagImg) {
      const pad = 10;
      const box = (r - pad) * 2;
      const scale = Math.min(box / flagImg.width, box / flagImg.height) * 1.12;
      const dw = flagImg.width * scale;
      const dh = flagImg.height * scale;
      ctx.drawImage(flagImg, cx - dw / 2 + 2, cy - dh / 2 + 4, dw, dh);
    } else {
      ctx.fillStyle = "#047857";
      ctx.font = '800 28px "Segoe UI", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("SKSSF", cx, cy);
    }
    ctx.restore();

    // Ornate double gold ring
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.lineWidth = 6;
    ctx.strokeStyle = theme.goldMain;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, r + 7, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = theme.goldLight;
    ctx.stroke();

    ctx.restore();
  }

  function drawIslamicArchFrame(ctx, w, h, theme) {
    ctx.save();
    ctx.strokeStyle = theme.archColor;
    ctx.lineWidth = 3;

    // Outer pointed mihrab arch frame
    ctx.beginPath();
    ctx.moveTo(52, h - 42);
    ctx.lineTo(52, 235);
    ctx.quadraticCurveTo(52, 68, w / 2, 34);
    ctx.quadraticCurveTo(w - 52, 68, w - 52, 235);
    ctx.lineTo(w - 52, h - 42);
    ctx.stroke();

    // Inner subtle hairline arch
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(68, h - 56);
    ctx.lineTo(68, 245);
    ctx.quadraticCurveTo(68, 84, w / 2, 50);
    ctx.quadraticCurveTo(w - 68, 84, w - 68, 245);
    ctx.lineTo(w - 68, h - 56);
    ctx.stroke();
    ctx.restore();
  }

  function drawBottomWaveAndBanner(ctx, w, h, theme, state, isExport) {
    const supporterName = state.supporterName;
    const badgeText = (state.badgeText || "ഞാനും പങ്കാളിയായി").trim();

    // Golden outer wave ribbon
    ctx.save();
    const goldWave = ctx.createLinearGradient(0, 960, w, 1320);
    goldWave.addColorStop(0, theme.goldDeep);
    goldWave.addColorStop(0.5, theme.goldMain);
    goldWave.addColorStop(1, theme.goldDeep);
    ctx.fillStyle = goldWave;

    ctx.beginPath();
    ctx.moveTo(0, 1020);
    ctx.bezierCurveTo(w * 0.28, 935, w * 0.72, 1085, w, 985);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Ivory / pearl wave foreground
    const creamGrad = ctx.createLinearGradient(0, 980, 0, h);
    creamGrad.addColorStop(0, "#ffffff");
    creamGrad.addColorStop(1, "#f1f5f9");
    ctx.fillStyle = creamGrad;

    ctx.beginPath();
    ctx.moveTo(0, 1038);
    ctx.bezierCurveTo(w * 0.29, 956, w * 0.71, 1106, w, 1008);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Bottom dark footer strip
    ctx.fillStyle = theme.footerBg;
    ctx.fillRect(0, h - 68, w, 68);
    ctx.fillStyle = theme.goldMain;
    ctx.fillRect(0, h - 72, w, 4);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    fitFontSize(ctx, "SKSSF NELLIKATTA UNIT  •  പ്രവർത്തന ഫണ്ട് സമാഹരണം", 960, 700, 22, 16);
    ctx.fillStyle = theme.goldLight;
    ctx.fillText("SKSSF NELLIKATTA UNIT  •  പ്രവർത്തന ഫണ്ട് സമാഹരണം", w / 2, h - 34);

    // Ornamental badge pill directly below the photo circle
    const maxPillW = 860;
    const minPillW = 540;
    const starReserve = 128; // space for left & right stars + inner padding
    const fittedBadgeSize = fitFontSize(ctx, badgeText, maxPillW - starReserve, 800, 34, 22);
    const visualBadgeW = measureVisualTextWidth(ctx, badgeText);
    const pillW = Math.min(maxPillW, Math.max(minPillW, Math.ceil(visualBadgeW + starReserve + 28)));
    const pillH = 84;
    const pillX = w / 2 - pillW / 2;
    const pillY = 1012;

    ctx.shadowColor = "rgba(0, 0, 0, 0.22)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 5;

    drawRoundedRectPath(ctx, pillX, pillY, pillW, pillH, 999);
    ctx.fillStyle = theme.pillBg;
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    ctx.lineWidth = 4;
    ctx.strokeStyle = theme.pillBorder;
    ctx.stroke();

    // Inner accent stars beside text
    drawFourPointStar(ctx, pillX + 36, pillY + pillH / 2, 10, theme.goldLight);
    drawFourPointStar(ctx, pillX + pillW - 36, pillY + pillH / 2, 10, theme.goldLight);

    // Clip text strictly inside the inner safe box of the pill so glyphs can never spill out
    ctx.save();
    drawRoundedRectPath(ctx, pillX + 54, pillY + 4, pillW - 108, pillH - 8, 999);
    ctx.clip();
    ctx.font = `800 ${fittedBadgeSize}px ${FONT_STACK}`;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(badgeText, w / 2, pillY + pillH / 2 + 2);
    ctx.restore();

    // Supporter Name directly beneath the badge
    const trimmedName = (supporterName || "").trim();
    if (trimmedName) {
      const displayName = trimmedName.toUpperCase();
      fitFontSize(ctx, displayName, 880, 800, 46, 26);
      ctx.fillStyle = theme.nameColor;
      ctx.fillText(displayName, w / 2, 1166);

      // Subtle decorative divider & label
      ctx.fillStyle = theme.goldDeep;
      ctx.fillRect(w / 2 - 90, 1208, 180, 3);

      ctx.font = `700 20px ${FONT_STACK}`;
      ctx.fillStyle = "#475569";
      ctx.fillText("CAMPAIGN SUPPORTER", w / 2, 1238);
    } else if (!isExport) {
      fitFontSize(ctx, "നിങ്ങളുടെ പേര് ഇവിടെ കാണാം (YOUR NAME)", 880, 700, 30, 20);
      ctx.fillStyle = "rgba(15, 23, 42, 0.28)";
      ctx.fillText("നിങ്ങളുടെ പേര് ഇവിടെ കാണാം (YOUR NAME)", w / 2, 1170);
    }

    ctx.restore();
  }

  function drawPhotoCircle(ctx, photoImg, photoState, theme) {
    const { cx, cy, radius } = PHOTO_SLOT;

    ctx.save();
    // Ambient halo behind photo circle
    const halo = ctx.createRadialGradient(cx, cy, radius * 0.85, cx, cy, radius + 34);
    halo.addColorStop(0, "rgba(253, 224, 71, 0.35)");
    halo.addColorStop(1, "rgba(253, 224, 71, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 34, 0, Math.PI * 2);
    ctx.fill();

    // Clip to photo circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    if (photoImg) {
      const targetSize = radius * 2;
      const baseScale = Math.max(targetSize / photoImg.width, targetSize / photoImg.height);
      const drawW = photoImg.width * baseScale;
      const drawH = photoImg.height * baseScale;

      ctx.fillStyle = "#0f172a";
      ctx.fillRect(cx - radius, cy - radius, targetSize, targetSize);

      ctx.translate(cx + photoState.offsetX, cy + photoState.offsetY);
      ctx.rotate((photoState.rotation * Math.PI) / 180);
      ctx.scale(photoState.zoom * (photoState.flipH ? -1 : 1), photoState.zoom);
      ctx.drawImage(photoImg, -drawW / 2, -drawH / 2, drawW, drawH);
    } else {
      // Soft mint-ivory placeholder matching reference poster
      const phGrad = ctx.createRadialGradient(cx, cy - 30, 20, cx, cy, radius);
      phGrad.addColorStop(0, "#ffffff");
      phGrad.addColorStop(1, "#d1fae5");
      ctx.fillStyle = phGrad;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

      // Camera icon
      ctx.strokeStyle = theme.bgMid;
      ctx.lineWidth = 5;
      drawRoundedRectPath(ctx, cx - 36, cy - 42, 72, 54, 12);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - 13, 14, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = theme.bgMid;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `800 24px ${FONT_STACK}`;
      ctx.fillText("ഫോട്ടോ ചേർക്കാം", cx, cy + 44);
      ctx.font = `600 20px ${FONT_STACK}`;
      ctx.fillStyle = "#475569";
      ctx.fillText("Tap to Add Photo", cx, cy + 80);
    }
    ctx.restore();

    // Double golden ring around circle
    const ringGrad = ctx.createLinearGradient(cx - radius, cy - radius, cx + radius, cy + radius);
    ringGrad.addColorStop(0, theme.goldLight);
    ringGrad.addColorStop(0.5, theme.goldMain);
    ringGrad.addColorStop(1, theme.goldDeep);

    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.lineWidth = 12;
    ctx.strokeStyle = ringGrad;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, radius + 11, 0, Math.PI * 2);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
    ctx.stroke();

    ctx.restore();
  }

  function renderPoster(ctx, state, assets, options) {
    const opts = options || {};
    const theme = THEMES[state.themeId] || THEMES.emerald;
    const w = POSTER_WIDTH;
    const h = POSTER_HEIGHT;

    ctx.clearRect(0, 0, w, h);

    // 1. Rich gradient backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, theme.bgTop);
    bgGrad.addColorStop(0.45, theme.bgMid);
    bgGrad.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Center ambient radial spotlight
    const spot = ctx.createRadialGradient(w / 2, 370, 20, w / 2, 370, 520);
    spot.addColorStop(0, theme.glow);
    spot.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h);

    // 2. Side Islamic Mandalas & Arch Frame
    drawIslamicMandala(ctx, 18, 610, 235, theme.mandalaColor);
    drawIslamicMandala(ctx, w - 18, 610, 235, theme.mandalaColor);
    drawIslamicArchFrame(ctx, w, h, theme);

    // Subtle decorative stars
    drawFourPointStar(ctx, 290, 128, 10, theme.goldLight);
    drawFourPointStar(ctx, 760, 160, 8, theme.goldLight);
    drawFourPointStar(ctx, 165, 420, 9, theme.goldLight);
    drawFourPointStar(ctx, 920, 445, 9, theme.goldLight);

    // 3. Hanging Islamic Lanterns (top-left)
    drawHangingLantern(ctx, 105, 0, 130, 1.05, theme);
    drawHangingLantern(ctx, 182, 0, 88, 0.78, theme);

    // 4. Top-Right SKSSF Flag Crest (3rd Uploaded Image)
    drawSkssfCrest(ctx, assets && assets.flagImg, theme);

    // 5. Bismillah Header
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = theme.goldLight;
    ctx.font = '600 34px "Segoe UI", "Traditional Arabic", serif';
    ctx.fillText("بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ", w / 2, 122);

    // 6. Organization Pill: SKSSF NELLIKATTA UNIT
    const unitText = "SKSSF NELLIKATTA UNIT";
    ctx.font = '800 26px "Segoe UI", Roboto, sans-serif';
    const unitW = ctx.measureText(unitText).width + 76;
    drawRoundedRectPath(ctx, w / 2 - unitW / 2, 198, unitW, 54, 999);
    ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = theme.goldMain;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.fillText(unitText, w / 2, 226);

    // 7. Main Campaign Title & Campaign Date Badge (supports Malayalam + English)
    const mainTitle = (state.posterTitle || "പ്രവർത്തന ഫണ്ട് സമാഹരണം").trim();
    const campaignDate = (state.campaignDate || "DECEMBER 15-31").trim();

    const titleGrad = ctx.createLinearGradient(0, 275, 0, 380);
    titleGrad.addColorStop(0, "#ffffff");
    titleGrad.addColorStop(0.55, theme.goldLight);
    titleGrad.addColorStop(1, theme.goldMain);

    ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = titleGrad;
    fitFontSize(ctx, mainTitle, w - 130, 800, 68, 40);
    ctx.fillText(mainTitle, w / 2, 330);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Curved golden swash under title
    ctx.strokeStyle = theme.goldMain;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(w / 2 - 220, 388);
    ctx.quadraticCurveTo(w / 2, 412, w / 2 + 220, 380);
    ctx.stroke();

    // Campaign Date Pill with vector calendar icon
    if (campaignDate) {
      const fittedDateSize = fitFontSize(ctx, campaignDate, 580, 800, 32, 22);
      const dateTextW = measureVisualTextWidth(ctx, campaignDate);
      const datePillW = Math.min(720, Math.max(380, Math.ceil(dateTextW + 124)));
      const datePillH = 58;
      const datePillX = w / 2 - datePillW / 2;
      const datePillY = 426;

      drawRoundedRectPath(ctx, datePillX, datePillY, datePillW, datePillH, 16);
      ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = theme.goldMain;
      ctx.stroke();

      // Vector calendar icon
      const calX = datePillX + 26;
      const calY = datePillY + 14;
      ctx.strokeStyle = theme.goldLight;
      ctx.lineWidth = 2.5;
      drawRoundedRectPath(ctx, calX, calY + 4, 26, 24, 5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(calX, calY + 12);
      ctx.lineTo(calX + 26, calY + 12);
      ctx.moveTo(calX + 7, calY);
      ctx.lineTo(calX + 7, calY + 6);
      ctx.moveTo(calX + 19, calY);
      ctx.lineTo(calX + 19, calY + 6);
      ctx.stroke();

      ctx.font = `800 ${fittedDateSize}px ${FONT_STACK}`;
      ctx.fillStyle = "#ffffff";
      ctx.fillText(campaignDate, w / 2 + 16, datePillY + datePillH / 2 + 1);
    }

    // Islamic Charity Message below date
    fitFontSize(ctx, "“Sadaqah Does Not Decrease Wealth”", w - 160, 600, 24, 18);
    ctx.fillStyle = theme.goldLight;
    ctx.fillText("“Sadaqah Does Not Decrease Wealth”", w / 2, 524);
    ctx.restore();

    // 8. Bottom Ivory & Gold Wave + Badge + Supporter Name
    drawBottomWaveAndBanner(ctx, w, h, theme, state, opts.isExport);

    // 9. Circular Supporter Photo Frame (drawn above wave overlap cleanly)
    drawPhotoCircle(ctx, state.photoImg, state.photo, theme);
  }

  global.CampaignPoster = {
    POSTER_WIDTH,
    POSTER_HEIGHT,
    PHOTO_SLOT,
    THEMES,
    renderPoster,
  };
})(window);
