// ==========================================
// 1. TETAPAN SUPABASE & WHATSAPP
// ==========================================
const SUPABASE_URL = "https://otqtrxcrscvjlwlysexe.supabase.co";
const SUPABASE_KEY = "sb_publishable_s9FF-VQPjix_4s8OfYQlyw_tx7bDgZq";
const ADMIN_WHATSAPP = "601164645323";

// ==========================================
// 2. ELEMEN HTML
// ==========================================
const service = document.getElementById("service");
const sides = document.getElementById("sides");
const pages = document.getElementById("pages");
const copies = document.getElementById("copies");
const quoteTotal = document.getElementById("quoteTotal");
const quoteFinal = document.getElementById("quoteFinal");
const quoteCaption = document.getElementById("quoteCaption");
const quoteService = document.getElementById("quoteService");
const quoteRate = document.getElementById("quoteRate");
const quoteCopies = document.getElementById("quoteCopies");
const quoteAlert = document.getElementById("quoteAlert");
const sidesWrap = document.getElementById("sidesWrap");
const fileInput = document.getElementById("document");
const fileName = document.getElementById("fileName");

const rates = {
  bw: { single: 0.20, double: 0.35, label: "B&W Printing" },
  colour: { single: 0.50, double: 0.90, label: "Colour Printing" }
};
const money = amount => "RM" + amount.toFixed(2);

let currentTotalNumeric = 0;

function calculateQuote() {
  const selected = service.value;
  const pageCount = Math.max(1, Number(pages.value) || 1);
  const copyCount = Math.max(1, Number(copies.value) || 1);
  const side = sides.value;
  const isPhotocopy = selected === "photocopy";
  sides.disabled = isPhotocopy;
  sidesWrap.style.opacity = isPhotocopy ? ".45" : "1";

  if (isPhotocopy) {
    currentTotalNumeric = 0;
    quoteTotal.textContent = "To confirm";
    quoteFinal.textContent = "To confirm";
    quoteCaption.textContent = `${pageCount} pages · ${copyCount} copies`;
    quoteService.textContent = "Photocopy";
    quoteRate.textContent = "Price confirmation";
    quoteCopies.textContent = copyCount;
    quoteAlert.textContent = "Photocopy pricing will be confirmed by the admin before payment. Do not pay based on an estimate.";
    return;
  }
  const rate = rates[selected][side];
  const total = pageCount * copyCount * rate;
  currentTotalNumeric = total;
  quoteTotal.textContent = money(total);
  quoteFinal.textContent = money(total);
  quoteCaption.textContent = `${pageCount} pages · ${copyCount} ${copyCount === 1 ? "copy" : "copies"} · ${side === "single" ? "Single-sided" : "Double-sided"}`;
  quoteService.textContent = rates[selected].label;
  quoteRate.textContent = `${money(rate)} / ${side === "single" ? "page" : "sheet"}`;
  quoteCopies.textContent = copyCount;
  quoteAlert.textContent = "Final amount is subject to document and order verification.";
}
[service, sides, pages, copies].forEach(el => el.addEventListener("input", calculateQuote));
calculateQuote();

fileInput.addEventListener("change", () => {
  const file = fileInput.files[0];
  if (!file) { fileName.textContent = "Choose a file"; return; }
  const max = 20 * 1024 * 1024;
  if (file.size > max) {
    alert("This prototype accepts files up to 20MB.");
    fileInput.value = "";
    fileName.textContent = "Choose a file";
    return;
  }
  fileName.textContent = `Selected: ${file.name}`;
});

document.querySelectorAll("[data-service]").forEach(link => {
  link.addEventListener("click", () => {
    service.value = link.dataset.service;
    calculateQuote();
  });
});

// ==========================================
// 3. UPLOAD FAIL, SIMPAN KE SUPABASE & WHATSAPP
// ==========================================
const modal = document.getElementById("orderModal");
const form = document.getElementById("orderForm");

form.addEventListener("submit", async event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const file = fileInput.files[0];
  if (!file) { alert("Please upload your document."); return; }

  const nameInput = form.querySelector('input[type="text"], input[name*="name" i], input[id*="name" i]');
  const phoneInput = form.querySelector('input[type="tel"], input[name*="phone" i], input[id*="phone" i]');
  const customerName = nameInput ? nameInput.value.trim() : "Customer";
  const customerPhone = phoneInput ? phoneInput.value.trim() : "-";

  const ref = "PZ-" + Math.random().toString(36).slice(2, 7).toUpperCase();
  const printLabel = service.value === "photocopy" ? "Photocopy" : `${rates[service.value].label} (${sides.value})`;
  const displayTotal = service.value === "photocopy" ? "To confirm" : money(currentTotalNumeric);
  const pageCount = Math.max(1, Number(pages.value) || 1);
  const copyCount = Math.max(1, Number(copies.value) || 1);

  document.getElementById("previewOrderId").textContent = ref;
  document.getElementById("previewTotal").textContent = displayTotal;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");

  // 1) Upload fail sebenar ke Supabase Storage (bucket: documents)
  let filePublicUrl = "Gagal upload fail";
  const safeFileName = `${ref}_${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  try {
    const uploadRes = await fetch(`${SUPABASE_URL}/storage/v1/object/documents/${safeFileName}`, {
      method: "POST",
      headers: {
        "apikey": SUPABASE_KEY,
        "Authorization": `Bearer ${SUPABASE_KEY}`,
        "Content-Type": file.type || "application/octet-stream"
      },
      body: file
    });

    if (uploadRes.ok) {
      filePublicUrl = `${SUPABASE_URL}/storage/v1/object/public/documents/${safeFileName}`;
    } else {
      const errText = await uploadRes.text();
      console.error("Gagal upload fail:", errText);
      alert("Ralat upload fail ke Storage: " + errText);
    }
  } catch (err) {
    console.error("Ralat rangkaian upload fail:", err);
  }

  // 2) Simpan order ke table orders di Supabase
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": SUPABASE_KEY,
        "Authorization": `Bearer ${SUPABASE_KEY}`,
        "Prefer": "return=minimal"
      },
      body: JSON.stringify({
        customer_name: customerName,
        phone: customerPhone,
        print_type: `${printLabel} | Ref: ${ref} | Link: ${filePublicUrl}`,
        pages: pageCount,
        copies: copyCount,
        total_price: currentTotalNumeric,
        status: "Pending"
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Gagal simpan ke Supabase:", errText);
      alert("Ralat simpan order ke Supabase: " + errText);
    }
  } catch (err) {
    console.error("Ralat rangkaian Supabase:", err);
    alert("Ralat rangkaian Supabase: " + err.message);
  }

  // 3) Buka WhatsApp dengan resit & link fail
  const waMessage =
    `*ORDER BARU - PRINTWITHZATO*\n` +
    `--------------------------\n` +
    `*Order ID:* ${ref}\n` +
    `*Nama:* ${customerName}\n` +
    `*Telefon:* ${customerPhone}\n` +
    `*Servis:* ${printLabel}\n` +
    `*Muka Surat:* ${pageCount} | *Salinan:* ${copyCount}\n` +
    `*Jumlah:* ${displayTotal}\n` +
    `*Link Fail:* ${filePublicUrl}\n` +
    `--------------------------`;

  const waUrl = `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(waMessage)}`;
  window.open(waUrl, "_blank");
});

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}
document.getElementById("closeModal").addEventListener("click", closeModal);
document.getElementById("doneModal").addEventListener("click", closeModal);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeModal(); });

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
menuToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  navLinks.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));
