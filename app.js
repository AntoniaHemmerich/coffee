const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const elements = {
  documentDescription: document.querySelector('meta[name="description"]'),
  brandLink: $("#brand-link"),
  brandMark: $("#brand-mark"),
  brandTitle: $("#brand-title"),
  brandSubtitle: $("#brand-subtitle"),
  topNav: $("#top-nav"),
  heroEyebrow: $("#hero-eyebrow"),
  heroTitle: $("#hero-title"),
  heroText: $("#hero-text"),
  heroPrimary: $("#hero-primary"),
  heroSecondary: $("#hero-secondary"),
  heroCard: $("#hero-card"),
  heroCardLabel: $("#hero-card-label"),
  heroFocusTitle: $("#hero-focus-title"),
  heroFocusText: $("#hero-focus-text"),
  heroStats: $("#hero-stats"),
  journeyEyebrow: $("#journey-eyebrow"),
  journeyTitle: $("#journey-title"),
  journeyText: $("#journey-text"),
  routeGraphic: $("#route-graphic"),
  stationMap: $("#station-map"),
  progressLabel: $("#progress-label"),
  progressFill: $("#progress-fill"),
  journeyPassLabel: $("#journey-pass-label"),
  beanScore: $("#bean-score"),
  stationKicker: $("#station-kicker"),
  stationTitle: $("#station-title"),
  stationText: $("#station-text"),
  stationFacts: $("#station-facts"),
  nextButton: $("#next-station"),
  detailButton: $("#open-detail"),
  dialog: $("#detail-dialog"),
  closeDialog: $("#close-detail"),
  dialogKicker: $("#dialog-kicker"),
  dialogTitle: $("#dialog-title"),
  dialogText: $("#dialog-text"),
  mapFrame: $("#google-map"),
  mapEyebrow: $("#map-eyebrow"),
  mapTitle: $("#map-title"),
  mapText: $("#map-text"),
  regionSelectLabel: $("#region-select-label"),
  regionButtons: $("#region-buttons"),
  regionTitle: $("#region-title"),
  regionText: $("#region-text"),
  fairtradeEyebrow: $("#fairtrade-eyebrow"),
  fairtradeTitle: $("#fairtrade-title"),
  fairtradeText: $("#fairtrade-text"),
  sealText: $("#seal-text"),
  sealWordTop: $("#seal-word-top"),
  sealWordBottom: $("#seal-word-bottom"),
  tabList: $("#tab-list"),
  tabPanel: $("#tab-panel"),
  quizEyebrow: $("#quiz-eyebrow"),
  quizTitle: $("#quiz-title"),
  quizQuestion: $("#quiz-question"),
  quizOptions: $("#quiz-options"),
  quizFeedback: $("#quiz-feedback"),
  decisionEyebrow: $("#decision-eyebrow"),
  decisionTitle: $("#decision-title"),
  decisionText: $("#decision-text"),
  decisionOptions: $("#decision-options"),
  decisionResultEyebrow: $("#decision-result-eyebrow"),
  decisionResultTitle: $("#decision-result-title"),
  decisionResultText: $("#decision-result-text"),
  reflectionEyebrow: $("#reflection-eyebrow"),
  reflectionTitle: $("#reflection-title"),
  reflectionGrid: $("#reflection-grid"),
  footerEyebrow: $("#footer-eyebrow"),
  footerTitle: $("#footer-title"),
  footerText: $("#footer-text"),
  footerBrandMark: $("#footer-brand-mark"),
  footerLinks: $("#footer-links"),
  footerMeta: $("#footer-meta"),
  toast: $("#toast")
};

let database;
let activeStation = 0;
let toastTimer;
const visitedStations = new Set();

function setText(element, text) {
  if (element && text !== undefined) element.textContent = text;
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function setToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => elements.toast.classList.remove("show"), 2400);
}

function formatTemplate(template, values) {
  return Object.entries(values).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, value),
    template
  );
}

function mapUrl(region) {
  return formatTemplate(database.map.providerUrl, {
    coords: region.coords,
    zoom: region.zoom
  });
}

async function loadDatabase() {
  const response = await fetch("data/database.json", { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Load error: ${response.status}`);
  }
  return response.json();
}

function renderHero() {
  const { meta, hero } = database;

  document.title = meta.pageTitle;
  elements.documentDescription.setAttribute("content", meta.description);
  elements.brandLink.setAttribute("aria-label", database.ui.accessibility.brandHome);
  elements.topNav.setAttribute("aria-label", database.ui.accessibility.topNavigation);
  elements.heroCard.setAttribute("aria-label", database.ui.accessibility.projectFocus);
  setText(elements.brandMark, database.ui.brandLetter);
  setText(elements.brandTitle, meta.projectName);
  setText(elements.brandSubtitle, meta.subtitle);
  setText(elements.heroEyebrow, hero.eyebrow);
  setText(elements.heroTitle, hero.title);
  setText(elements.heroText, hero.text);
  setText(elements.heroPrimary, hero.primaryAction);
  setText(elements.heroSecondary, hero.secondaryAction);
  setText(elements.heroCardLabel, database.ui.focusLabel);
  setText(elements.heroFocusTitle, hero.focusTitle);
  setText(elements.heroFocusText, hero.focusText);

  elements.heroStats.replaceChildren(
    ...hero.stats.map((item) => {
      const wrapper = createElement("span");
      wrapper.append(createElement("strong", "", item.value), document.createTextNode(` ${item.label}`));
      return wrapper;
    })
  );
}

function renderNavigation() {
  const links = database.navigation.map((item) => {
    const anchor = createElement("a", "", item.label);
    anchor.href = item.href;
    return anchor;
  });

  elements.topNav.replaceChildren(...links);
}

function renderJourneyIntro() {
  const intro = database.journeyIntro;
  elements.stationMap.setAttribute("aria-label", database.ui.accessibility.stationMap);
  setText(elements.journeyEyebrow, intro.eyebrow);
  setText(elements.journeyTitle, intro.title);
  setText(elements.journeyText, intro.text);
  elements.routeGraphic.src = database.assets.routeGraphic.src;
  elements.routeGraphic.alt = database.assets.routeGraphic.alt;
  setText(elements.journeyPassLabel, database.ui.journeyPassLabel);
  setText(elements.nextButton, database.ui.nextStationLabel);
  setText(elements.detailButton, database.ui.detailButtonLabel);
  elements.closeDialog.setAttribute("aria-label", database.ui.dialogCloseLabel);
  setText(elements.closeDialog, database.ui.dialogCloseIcon);
  setText(elements.dialogKicker, database.ui.dialogFallbackKicker);
  setText(elements.dialogTitle, database.ui.dialogFallbackTitle);
}

function renderStations() {
  const buttons = database.stations.map((station, index) => {
    const button = createElement("button", "station");
    button.type = "button";
    button.dataset.station = String(index);

    button.append(
      createElement("span", "", station.number),
      createElement("strong", "", station.name),
      createElement("small", "", station.short)
    );

    return button;
  });

  elements.stationMap.replaceChildren(...buttons);
  elements.stationMap.addEventListener("click", (event) => {
    const button = event.target.closest("[data-station]");
    if (!button) return;
    renderStation(Number(button.dataset.station));
    setToast(formatTemplate(database.ui.toastStationSelected, {
      station: button.querySelector("strong").textContent
    }));
  });
}

function renderJourneyPass() {
  setText(elements.beanScore, formatTemplate(database.ui.scoreTemplate, {
    visited: visitedStations.size,
    total: database.stations.length
  }));
}

function renderStation(index) {
  activeStation = index;
  const station = database.stations[index];
  visitedStations.add(station.id);

  $$("[data-station]").forEach((button) => {
    button.classList.toggle("active", Number(button.dataset.station) === index);
    button.classList.toggle("visited", visitedStations.has(database.stations[Number(button.dataset.station)].id));
  });

  setText(elements.progressLabel, formatTemplate(database.ui.progressTemplate, {
    current: index + 1,
    total: database.stations.length
  }));
  elements.progressFill.style.width = `${((index + 1) / database.stations.length) * 100}%`;
  setText(elements.stationKicker, station.kicker);
  setText(elements.stationTitle, station.title);
  setText(elements.stationText, station.text);

  elements.stationFacts.replaceChildren(
    ...station.facts.map((fact) => createElement("li", "", fact))
  );

  setRegion(station.region);
  renderJourneyPass();
}

function renderMapSection() {
  setText(elements.mapEyebrow, database.mapSection.eyebrow);
  setText(elements.mapTitle, database.mapSection.title);
  setText(elements.mapText, database.mapSection.text);
  setText(elements.regionSelectLabel, database.ui.regionSelectLabel);
  elements.mapFrame.title = database.map.title;
  elements.mapFrame.loading = database.map.loading;
  elements.mapFrame.referrerPolicy = database.map.referrerPolicy;
}

function renderRegions() {
  const buttons = database.regions.map((region) => {
    const button = createElement("button", "", region.label);
    button.type = "button";
    button.dataset.region = region.name;
    return button;
  });

  elements.regionButtons.replaceChildren(...buttons);
  elements.regionButtons.addEventListener("click", (event) => {
    const button = event.target.closest("[data-region]");
    if (!button) return;
    setRegion(button.dataset.region);
    setToast(formatTemplate(database.ui.toastRegionOpened, {
      region: button.textContent
    }));
  });
}

function setRegion(regionName) {
  const region = database.regions.find((item) => item.name === regionName) || database.regions[0];
  elements.mapFrame.src = mapUrl(region);
  setText(elements.regionTitle, region.label);
  setText(elements.regionText, region.text);

  $$("[data-region]").forEach((button) => {
    button.classList.toggle("active", button.dataset.region === region.name);
  });
}

function renderFairtrade() {
  const fairtrade = database.fairtrade;
  elements.tabList.setAttribute("aria-label", database.ui.accessibility.fairtradeTopics);
  setText(elements.fairtradeEyebrow, fairtrade.eyebrow);
  setText(elements.fairtradeTitle, fairtrade.title);
  setText(elements.fairtradeText, fairtrade.text);
  setText(elements.sealText, fairtrade.sealText);
  setText(elements.sealWordTop, fairtrade.sealWords[0]);
  setText(elements.sealWordBottom, fairtrade.sealWords[1]);

  const buttons = fairtrade.tabs.map((tab, index) => {
    const button = createElement("button", `tab${index === 0 ? " active" : ""}`, tab.label);
    button.type = "button";
    button.role = "tab";
    button.dataset.tab = tab.id;
    button.setAttribute("aria-selected", String(index === 0));
    return button;
  });

  elements.tabList.replaceChildren(...buttons);
  elements.tabList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-tab]");
    if (!button) return;
    setFairtradeTab(button.dataset.tab);
  });

  setFairtradeTab(fairtrade.tabs[0].id);
}

function setFairtradeTab(tabId) {
  const tab = database.fairtrade.tabs.find((item) => item.id === tabId);
  if (!tab) return;

  $$("[data-tab]").forEach((button) => {
    const selected = button.dataset.tab === tabId;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-selected", String(selected));
  });

  elements.tabPanel.replaceChildren(
    createElement("h3", "", tab.title),
    createElement("p", "", tab.text)
  );
}

function renderQuiz() {
  const quiz = database.quiz;
  setText(elements.quizEyebrow, quiz.eyebrow);
  setText(elements.quizTitle, quiz.title);
  setText(elements.quizQuestion, quiz.question);

  const buttons = quiz.options.map((option) => {
    const button = createElement("button", "", option.text);
    button.type = "button";
    button.dataset.correct = String(option.correct);
    return button;
  });

  elements.quizOptions.replaceChildren(...buttons);
  elements.quizOptions.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    const isCorrect = button.dataset.correct === "true";
    elements.quizOptions.querySelectorAll("button").forEach((item) => {
      item.classList.remove("correct", "wrong");
    });

    button.classList.add(isCorrect ? "correct" : "wrong");
    setText(elements.quizFeedback, isCorrect ? quiz.success : quiz.error);
  });
}

function renderDecision() {
  const decision = database.decision;
  setText(elements.decisionEyebrow, decision.eyebrow);
  setText(elements.decisionTitle, decision.title);
  setText(elements.decisionText, decision.text);
  setText(elements.decisionResultEyebrow, database.ui.decisionResultEyebrow);
  setText(elements.decisionResultTitle, database.ui.decisionDefaultTitle);
  setText(elements.decisionResultText, database.ui.decisionDefaultText);

  const buttons = decision.options.map((option, index) => {
    const button = createElement("button", "", option.label);
    button.type = "button";
    button.dataset.decision = String(index);
    return button;
  });

  elements.decisionOptions.replaceChildren(...buttons);
  elements.decisionOptions.addEventListener("click", (event) => {
    const button = event.target.closest("[data-decision]");
    if (!button) return;
    setDecision(Number(button.dataset.decision));
  });
}

function setDecision(index) {
  const option = database.decision.options[index];
  if (!option) return;

  $$("[data-decision]").forEach((button) => {
    button.classList.toggle("active", Number(button.dataset.decision) === index);
  });

  setText(elements.decisionResultTitle, option.resultTitle);
  setText(elements.decisionResultText, option.resultText);
}

function renderReflection() {
  const reflection = database.reflection;
  setText(elements.reflectionEyebrow, reflection.eyebrow);
  setText(elements.reflectionTitle, reflection.title);

  const cards = reflection.items.map((item) => {
    const article = createElement("article");
    article.append(createElement("h3", "", item.title), createElement("p", "", item.text));
    return article;
  });

  elements.reflectionGrid.replaceChildren(...cards);
}

function renderFooter() {
  const footer = database.footer;
  elements.footerLinks.setAttribute("aria-label", database.ui.accessibility.footerNavigation);
  setText(elements.footerBrandMark, database.ui.brandLetter);
  setText(elements.footerEyebrow, footer.eyebrow);
  setText(elements.footerTitle, footer.title);
  setText(elements.footerText, footer.text);

  const links = footer.links.map((link) => {
    const anchor = createElement("a", "", link.label);
    anchor.href = link.href;
    return anchor;
  });

  const meta = footer.meta.map((item) => createElement("span", "", item));

  elements.footerLinks.replaceChildren(...links);
  elements.footerMeta.replaceChildren(...meta);
}

function setupControls() {
  elements.nextButton.addEventListener("click", () => {
    renderStation((activeStation + 1) % database.stations.length);
  });

  elements.detailButton.addEventListener("click", () => {
    const station = database.stations[activeStation];
    setText(elements.dialogKicker, station.kicker);
    setText(elements.dialogTitle, station.title);
    setText(elements.dialogText, `${station.text}${database.ui.factSeparator}${station.facts.join(database.ui.factSeparator)}`);
    elements.dialog.showModal();
  });

  elements.closeDialog.addEventListener("click", () => elements.dialog.close());

  document.addEventListener("keydown", (event) => {
    if (event.key === database.ui.keyboard.next) {
      renderStation((activeStation + 1) % database.stations.length);
    }

    if (event.key === database.ui.keyboard.previous) {
      renderStation((activeStation - 1 + database.stations.length) % database.stations.length);
    }
  });
}

function updateBackgroundPosition() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
  document.documentElement.style.setProperty("--journey-y", `${Math.round(progress * 100)}%`);
}

function renderPage() {
  renderHero();
  renderNavigation();
  renderJourneyIntro();
  renderStations();
  renderMapSection();
  renderRegions();
  renderFairtrade();
  renderQuiz();
  renderDecision();
  renderReflection();
  renderFooter();
  setupControls();
  renderStation(0);
  setDecision(1);
  updateBackgroundPosition();
}

async function init() {
  try {
    database = await loadDatabase();
    renderPage();
  } catch (error) {
    console.error(error);
    setToast(database?.ui?.loadError || error.message);
  }
}

window.addEventListener("scroll", updateBackgroundPosition, { passive: true });
window.addEventListener("resize", updateBackgroundPosition);

init();
