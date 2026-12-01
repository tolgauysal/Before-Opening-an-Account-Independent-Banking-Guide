const menuButton = document.querySelector(".menu-button");
const mobileNav = document.querySelector(".mobile-nav");

if (menuButton && mobileNav) {
  menuButton.addEventListener("click", () => {
    const open = mobileNav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
  });
}

async function loadData(file) {
  const response = await fetch(`assets/data/${file}.json`);
  if (!response.ok) throw new Error(`${file} kaynağı yüklenemedi`);
  return response.json();
}

function renderQuestions(items) {
  document.getElementById("questionGrid").innerHTML = items.map((item, index) => `
    <article class="question-card">
      <span>${String(index + 1).padStart(2, "0")}</span>
      <h3>${item.title}</h3>
      <p>${item.text}</p>
    </article>
  `).join("");
}

function renderAudiences(items) {
  document.getElementById("audienceGrid").innerHTML = items.map(item => `
    <article><span class="audience-priority">${item.priority}</span><h3>${item.title}</h3><p>${item.text}</p></article>
  `).join("");
}

function renderCampaigns(items) {
  document.getElementById("campaignGrid").innerHTML = items.map(item => `
    <article class="campaign-card"><h3>${item.title}</h3><p>${item.text}</p><strong>${item.check}</strong></article>
  `).join("");
}

function renderProblems(items) {
  document.getElementById("problemGrid").innerHTML = items.map((item, index) => `
    <article class="problem-card">
      <span>${String(index + 1).padStart(2, "0")}</span>
      <h3>${item.title}</h3>
      <p>${item.text}</p>
      <strong>Ne yapmalısın?</strong>
      <p>${item.action}</p>
    </article>
  `).join("");
}

function renderBanks(items) {
  document.getElementById("bankGrid").innerHTML = items.map(item => `
    <a class="bank-card" href="${item.page}">
      <span class="bank-mark ${item.class}">${item.mark}</span>
      <strong>${item.name}</strong>
      <small>${item.summary}</small>
    </a>
  `).join("");
}

function renderSources(items) {
  document.getElementById("sourceGrid").innerHTML = items.map(item => `
    <a href="${item.url}" target="_blank" rel="noopener noreferrer">
      <strong>${item.title}</strong><span>${item.text}</span>
    </a>
  `).join("");
}

Promise.all([
  loadData("questions"),
  loadData("audiences"),
  loadData("campaigns"),
  loadData("problems"),
  loadData("banks"),
  loadData("sources")
]).then(([questions, audiences, campaigns, problems, banks, sources]) => {
  renderQuestions(questions);
  renderAudiences(audiences);
  renderCampaigns(campaigns);
  renderProblems(problems);
  renderBanks(banks);
  renderSources(sources);
}).catch(error => {
  console.error(error);
  document.querySelectorAll("#questionGrid,#audienceGrid,#campaignGrid,#problemGrid,#bankGrid,#sourceGrid")
    .forEach(container => {
      container.innerHTML = "<p>Bu bölümün verileri yüklenemedi. Yerel web sunucusu veya internet bağlantısını kontrol edin.</p>";
    });
});

const createPlan = document.getElementById("createPlan");
const planOutput = document.getElementById("planOutput");
const planText = document.getElementById("planText");

if (createPlan && planOutput && planText) {
  createPlan.addEventListener("click", () => {
    const purpose = document.querySelector('input[name="purpose"]:checked');
    const needs = [...document.querySelectorAll(".check-row input:checked")]
      .map(input => input.value);
    const purposeText = purpose ? purpose.value : "belirlediğim temel bankacılık ihtiyacı";
    const needText = needs.length ? needs.join(", ") : "yalnızca temel hesap";

    planText.value =
      `Hesabımı ${purposeText} için açdırmak istiyorum. ` +
      `İhtiyacım şunlarla sınırlı: ${needText}. ` +
      "Hesap açmak için kredi kartı, sigorta, ek paket veya mobil işlem gerçekten zorunlu mu? " +
      "Tüm yıllık, aylık ve işlem ücretlerini; kampanya bitimindeki tarifeyi; " +
      "hesap, kart ve paketlerin iptal yöntemini yazılı olarak belirtir misiniz?";

    planOutput.classList.add("visible");
    planText.focus();
    planText.select();
  });
}

const copyPlan = document.getElementById("copyPlan");
if (copyPlan && planText) {
  copyPlan.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(planText.value);
      copyPlan.textContent = "Kopyalandı";
    } catch {
      copyPlan.textContent = "Metni seçip kopyala";
    }
  });
}

const calculateBudget = document.getElementById("calculateBudget");
if (calculateBudget) {
  calculateBudget.addEventListener("click", () => {
    const income = Math.max(0, Number(document.getElementById("income").value) || 0);
    const expenses = Math.max(0, Number(document.getElementById("expenses").value) || 0);
    const transfers = Math.max(0, Number(document.getElementById("transfers").value) || 0);
    const cardSpend = Math.max(0, Number(document.getElementById("cardSpend").value) || 0);
    const available = income - expenses;
    const title = document.getElementById("budgetTitle");
    const text = document.getElementById("budgetText");
    const advice = document.getElementById("budgetAdvice");

    if (income === 0) {
      title.textContent = "Önce aylık geliri gir";
      text.textContent = "Gelir girilmeden kart, kredi veya paket önerilemez.";
      advice.innerHTML = "";
      return;
    }

    if (available < 0) {
      title.textContent = "Gelir giderden düşük";
      text.textContent = `Aylık açık ${Math.abs(available).toLocaleString("tr-TR")} TL. Yeni kart veya kredi limiti almadan ödeme planını düzelt.`;
      advice.innerHTML = "<span>Kredi kartı: önerilmez</span><span>Ek paket: kapalı tut</span><span>Limit: düşük tut</span>";
    } else if (available < income * 0.2) {
      title.textContent = "Minimum ücretli temel hesap";
      text.textContent = `Kullanılabilir bütçe ${available.toLocaleString("tr-TR")} TL. Aidatsız ve aylık paketsiz seçenek önceliklidir.`;
      advice.innerHTML = `<span>Temel banka kartı</span><span>Yüksek limit isteme</span><span>${transfers} EFT/FAST ücretini karşılaştır</span>`;
    } else if (cardSpend > available * 0.4) {
      title.textContent = "Kart harcamasını bütçele";
      text.textContent = "Kart harcaması kullanılabilir bütçenin büyük bir kısmını oluşturuyor. Önce banka kartı limiti belirle.";
      advice.innerHTML = `<span>Aidatsız banka kartı</span><span>${available.toLocaleString("tr-TR")} TL kullanılabilir bütçe</span><span>Kredi kartı: yalnızca gerekirse</span>`;
    } else {
      title.textContent = "Temel hesap + kontrollü kart";
      text.textContent = `Aylık kullanılabilir bütçe ${available.toLocaleString("tr-TR")} TL. Kampanya yerine toplam aidat, EFT ve mobil işlem maliyetini karşılaştır.`;
      advice.innerHTML = "<span>Muaf temel hesap</span><span>Limit: harcama bütçene göre</span><span>Toplam masrafı yazılı al</span>";
    }
  });
}
