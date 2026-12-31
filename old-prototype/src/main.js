import { employeeStore } from "./data/employeeStore.js";
import { mountTeamLeaderTab } from "./components/TeamLeaderTab.js";
import { mountTrainerTab } from "./components/TrainerTab.js";
import { getChecklistStats } from "./components/shared/uiHelpers.js";

const TAB_STORAGE_KEY = "cxuserbo.poc.activeTab.v1";

const tabRoot = document.getElementById("tab-root");
const kpiStrip = document.getElementById("kpi-strip");
const resetBtn = document.getElementById("reset-demo-btn");
const tabButtons = Array.from(document.querySelectorAll("[data-tab]"));

const TAB_FACTORIES = {
  "team-leader": mountTeamLeaderTab,
  trainer: mountTrainerTab
};

let activeTabKey = loadInitialTab();
let mountedTab = null;

function loadInitialTab() {
  try {
    const saved = window.localStorage.getItem(TAB_STORAGE_KEY);
    if (saved && saved in TAB_FACTORIES) {
      return saved;
    }
  } catch {
    // Ignore storage read errors.
  }
  return "team-leader";
}

function saveActiveTab(tabKey) {
  try {
    window.localStorage.setItem(TAB_STORAGE_KEY, tabKey);
  } catch {
    // Ignore storage write errors.
  }
}

function renderKpiStrip() {
  const employees = employeeStore.getEmployees();
  const onboardingCount = employees.filter((e) => e.workflowType === "onboarding").length;
  const offboardingCount = employees.filter((e) => e.workflowType === "offboarding").length;

  let totalTasks = 0;
  let completedTasks = 0;
  for (const emp of employees) {
    const stats = getChecklistStats(emp);
    totalTasks += stats.total;
    completedTasks += stats.completed;
  }
  const overallPercent = totalTasks === 0 ? 100 : Math.round((completedTasks / totalTasks) * 100);

  kpiStrip.innerHTML = `
    <span class="bo-kpi">Onboarding: <strong>${onboardingCount}</strong></span>
    <span class="bo-kpi">Offboarding: <strong>${offboardingCount}</strong></span>
    <span class="bo-kpi">Tasks Done: <strong>${completedTasks}/${totalTasks} (${overallPercent}%)</strong></span>
  `;
}

function updateTabButtons() {
  for (const button of tabButtons) {
    const isActive = button.dataset.tab === activeTabKey;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-selected", isActive ? "true" : "false");
  }
}

function switchTab(nextTabKey) {
  if (!(nextTabKey in TAB_FACTORIES)) return;
  activeTabKey = nextTabKey;
  saveActiveTab(activeTabKey);
  updateTabButtons();

  if (mountedTab) {
    mountedTab.destroy();
    mountedTab = null;
  }

  mountedTab = TAB_FACTORIES[activeTabKey](tabRoot);
}

for (const button of tabButtons) {
  button.addEventListener("click", () => {
    const nextTab = button.dataset.tab;
    if (nextTab !== activeTabKey) {
      switchTab(nextTab);
    }
  });
}

resetBtn.addEventListener("click", () => {
  employeeStore.resetData();
});

employeeStore.subscribe(() => {
  renderKpiStrip();
  if (mountedTab) {
    mountedTab.update();
  }
});

renderKpiStrip();
switchTab(activeTabKey);
