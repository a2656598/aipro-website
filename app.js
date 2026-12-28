// Navbar scroll state
const navbar = document.getElementById("navbar");
window.addEventListener("scroll", () => {
  navbar.classList.toggle("is-scrolled", window.scrollY > 20);
});

// Mobile menu toggle
const menuToggle = document.getElementById("menuToggle");
const mobileMenu = document.getElementById("mobileMenu");
if (menuToggle && mobileMenu) {
  menuToggle.addEventListener("click", () => {
    const isOpen = !mobileMenu.hasAttribute("hidden");
    if (isOpen) {
      mobileMenu.setAttribute("hidden", "");
      menuToggle.setAttribute("aria-expanded", "false");
    } else {
      mobileMenu.removeAttribute("hidden");
      menuToggle.setAttribute("aria-expanded", "true");
    }
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.setAttribute("hidden", "");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Scroll reveal animation
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14 }
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// Hardware category filter tabs
const tabButtons = document.querySelectorAll(".tab-btn");
const productCards = document.querySelectorAll(".product-card");
tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.filter;
    tabButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    productCards.forEach((card) => {
      const match = filter === "all" || card.dataset.category === filter;
      card.classList.toggle("is-hidden", !match);
    });
  });
});

// Pre-select inquiry type when clicking product / compute links
const serviceSelect = document.getElementById("serviceType");
document.querySelectorAll("[data-inquiry]").forEach((link) => {
  link.addEventListener("click", () => {
    const targetValue = link.dataset.inquiry;
    if (serviceSelect && targetValue) {
      serviceSelect.value = targetValue;
    }
  });
});

// Inquiry form helper (mailto + clipboard copy)
const inquiryForm = document.getElementById("inquiryForm");
const copyBriefBtn = document.getElementById("copyBriefBtn");
const formFeedback = document.getElementById("formFeedback");

function buildInquirySummary() {
  const orgName = document.getElementById("orgName").value.trim() || "（未填寫）";
  const contactName = document.getElementById("contactName").value.trim() || "（未填寫）";
  const email = document.getElementById("email").value.trim() || "（未填寫）";
  const serviceType = document.getElementById("serviceType").value;
  const message = document.getElementById("message").value.trim() || "（未填寫）";

  return [
    `【AIPro 專案詢價需求】`,
    `單位／公司：${orgName}`,
    `聯絡人：${contactName}`,
    `回覆信箱：${email}`,
    `需求類別：${serviceType}`,
    `專案說明：`,
    message,
  ].join("\n");
}

if (inquiryForm) {
  inquiryForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitBtn = inquiryForm.querySelector('button[type="submit"]');
    const orgName = document.getElementById("orgName").value.trim();
    const contactName = document.getElementById("contactName").value.trim();
    const email = document.getElementById("email").value.trim();
    const serviceType = document.getElementById("serviceType").value;
    const message = document.getElementById("message").value.trim();
    const lang = document.documentElement.lang || "zh-Hant";

    const sendingText = {
      "zh-Hant": "傳送中...",
      "zh-Hans": "发送中...",
      en: "Sending...",
      ja: "送信中...",
      ko: "전송 중...",
    }[lang] || "傳送中...";

    const successText = {
      "zh-Hant": "✓ 已成功送出詢問！我們將盡快回覆至你的信箱。",
      "zh-Hans": "✓ 已成功发送询价！我们将尽快回复至你的邮箱。",
      en: "✓ Inquiry sent! We will reply to your email shortly.",
      ja: "✓ お問い合わせを送信しました。折り返しご連絡いたします。",
      ko: "✓ 문의가 성공적으로 전송되었습니다. 곧 회신드리겠습니다.",
    }[lang] || "✓ 已成功送出詢問！我們將盡快回覆至你的信箱。";

    const fallbackText = {
      "zh-Hant": "自動寄信服務暫時無法連線，已改為開啟郵件草稿；或請點「複製需求摘要」直接寄至 a2656598@me.com。",
      "zh-Hans": "自动发送服务暂时无法连接，已改为打开邮件草稿；或请点击「复制需求摘要」寄至 a2656598@me.com。",
      en: "Automatic delivery is temporarily unavailable. Opening your email draft instead (or copy the brief and send to a2656598@me.com).",
      ja: "自動送信に接続できないためメールアプリを開きます（または内容をコピーして a2656598@me.com へお送りください）。",
      ko: "자동 전송에 연결할 수 없어 메일 초안을 엽니다(또는 내용을 복사해 a2656598@me.com 으로 보내주세요).",
    }[lang] || "自動寄信服務暫時無法連線，已改為開啟郵件草稿。";

    const originalLabel = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = sendingText;
    }
    formFeedback.textContent = "";

    try {
      const response = await fetch("https://formsubmit.co/ajax/a2656598@me.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: `[AIPro 官網詢價] ${orgName} - ${serviceType}`,
          _template: "table",
          _captcha: "false",
          _replyto: email,
          單位與公司: orgName,
          聯絡人: contactName,
          回覆信箱: email,
          需求型號: serviceType,
          專案說明: message,
          來源語系: lang,
        }),
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      formFeedback.textContent = successText;
      inquiryForm.reset();
    } catch {
      const summary = buildInquirySummary();
      const subject = encodeURIComponent(`[AIPro 詢價] ${orgName} - ${serviceType}`);
      const body = encodeURIComponent(summary);
      window.location.href = `mailto:a2656598@me.com?subject=${subject}&body=${body}`;
      formFeedback.textContent = fallbackText;
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalLabel;
      }
    }
  });
}

if (copyBriefBtn) {
  copyBriefBtn.addEventListener("click", async () => {
    const summary = buildInquirySummary();
    try {
      await navigator.clipboard.writeText(summary);
      formFeedback.textContent = "✓ 需求摘要已複製到剪貼簿，可直接貼至信件或通訊軟體。";
    } catch {
      formFeedback.textContent = "瀏覽器限制無法自動複製，請手動複製內容並寄送至 a2656598@me.com。";
    }
  });
}

// Subtle interactive tensor-network canvas in Hero
const canvas = document.getElementById("computeCanvas");
if (canvas) {
  const ctx = canvas.getContext("2d");
  let nodes = [];
  const NODE_COUNT = 26;

  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    nodes = Array.from({ length: NODE_COUNT }, (_, i) => ({
      x: Math.random() * rect.width,
      y: Math.random() * rect.height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      accent: i % 5 === 0 ? "#F5F5F7" : "#86868B",
    }));
  }

  function render() {
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > rect.width) a.vx *= -1;
      if (a.y < 0 || a.y > rect.height) a.vy *= -1;

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 110) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - dist / 110) * 0.14})`;
          ctx.lineWidth = 0.8;
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.fillStyle = a.accent;
      ctx.globalAlpha = 0.7;
      ctx.arc(a.x, a.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    requestAnimationFrame(render);
  }

  resizeCanvas();
  render();
  window.addEventListener("resize", resizeCanvas);
}
