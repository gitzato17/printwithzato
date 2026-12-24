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

function calculateQuote() {
  const selected = service.value;
  const pageCount = Math.max(1, Number(pages.value) || 1);
  const copyCount = Math.max(1, Number(copies.value) || 1);
  const side = sides.value;
  const isPhotocopy = selected === "photocopy";
  sides.disabled = isPhotocopy;
  sidesWrap.style.opacity = isPhotocopy ? ".45" : "1";

  if (isPhotocopy) {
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

const modal = document.getElementById("orderModal");
const form = document.getElementById("orderForm");
form.addEventListener("submit", event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const file = fileInput.files[0];
  if (!file) { alert("Please upload your document."); return; }
  const ref = "PZ-PREVIEW-" + Math.random().toString(36).slice(2, 7).toUpperCase();
  document.getElementById("previewOrderId").textContent = ref;
  document.getElementById("previewTotal").textContent =
    service.value === "photocopy" ? "Price to confirm" : quoteFinal.textContent;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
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
