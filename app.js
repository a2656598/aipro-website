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
  inquiryForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const orgName = document.getElementById("orgName").value.trim();
    const serviceType = document.getElementById("serviceType").value;
    const summary = buildInquirySummary();
    const subject = encodeURIComponent(`[AIPro 詢價] ${orgName} - ${serviceType}`);
    const body = encodeURIComponent(summary);
    window.location.href = `mailto:a2656598@me.com?subject=${subject}&body=${body}`;
    formFeedback.textContent = "已為你開啟預設郵件程式，若未自動跳轉也可改點上方「複製需求摘要」直接寄送至 a2656598@me.com。";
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
