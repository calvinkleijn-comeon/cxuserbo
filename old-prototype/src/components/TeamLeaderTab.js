import { employeeStore } from "../data/employeeStore.js";
import {
  ACCESS_DEFINITIONS,
  escapeHtml,
  formatDate,
  formatShortTimestamp,
  getAccessStats,
  getChecklistStats,
  getWorkflowBadgeHtml
} from "./shared/uiHelpers.js";

/**
 * Team Leader Tab Component (Developer A boundary).
 * Reads and mutates ONLY via `employeeStore`. Never imports `TrainerTab.js`.
 */
export function mountTeamLeaderTab(container) {
  const root = document.createElement("div");
  root.className = "bo-workspace tl-workspace";
  container.replaceChildren(root);

  let workflowFilter = "all";
  let searchQuery = "";

  function getFilteredEmployees(employees) {
    const query = searchQuery.trim().toLowerCase();
    return employees.filter((emp) => {
      const matchesPhase = workflowFilter === "all" || emp.workflowType === workflowFilter;
      const matchesQuery =
        !query ||
        emp.name.toLowerCase().includes(query) ||
        emp.role.toLowerCase().includes(query) ||
        emp.team.toLowerCase().includes(query);
      return matchesPhase && matchesQuery;
    });
  }

  function renderEmployeeCard(emp, isSelected) {
    const tlStats = getChecklistStats(emp, "team_leader");
    const accessStats = getAccessStats(emp);

    return `
      <button
        type="button"
        class="bo-emp-card ${isSelected ? "is-selected" : ""}"
        data-action="select-employee"
        data-employee-id="${escapeHtml(emp.id)}"
      >
        <div class="bo-emp-card__top">
          <span class="bo-emp-card__name">${escapeHtml(emp.name)}</span>
          ${getWorkflowBadgeHtml(emp.workflowType)}
        </div>
        <div class="bo-emp-card__meta">${escapeHtml(emp.role)} · ${escapeHtml(emp.team)}</div>
        <div class="bo-emp-card__stats">
          <span>TL Tasks: <strong>${tlStats.completed}/${tlStats.total}</strong></span>
          <span>Access: <strong>${accessStats.granted}/${accessStats.total}</strong></span>
        </div>
        <div class="bo-progress-track">
          <div class="bo-progress-fill" style="width: ${tlStats.percent}%"></div>
        </div>
      </button>
    `;
  }

  function renderChecklistSection(employee) {
    const tlStats = getChecklistStats(employee, "team_leader");
    const phaseLabel = employee.workflowType === "onboarding" ? "Onboarding" : "Offboarding";

    return `
      <section class="bo-card">
        <div class="bo-card__header">
          <div>
            <h3 class="bo-card__title">Team Leader ${phaseLabel} Checklist</h3>
            <p class="bo-card__subtitle">Manager approvals, hardware logistics & operational sign-off</p>
          </div>
          <span class="bo-pill">${tlStats.completed} / ${tlStats.total} done</span>
        </div>
        <div class="bo-progress-track bo-progress-track--lg">
          <div class="bo-progress-fill" style="width: ${tlStats.percent}%"></div>
        </div>
        <ul class="bo-checklist">
          ${
            tlStats.items.length === 0
              ? `<li class="bo-empty-inline">No Team Leader tasks defined for this phase.</li>`
              : tlStats.items
                  .map(
                    (item) => `
                  <li class="bo-check-item ${item.completed ? "is-completed" : ""}">
                    <label class="bo-check-label">
                      <input
                        type="checkbox"
                        class="bo-checkbox"
                        data-action="toggle-checklist"
                        data-employee-id="${escapeHtml(employee.id)}"
                        data-item-id="${escapeHtml(item.id)}"
                        ${item.completed ? "checked" : ""}
                      />
                      <span class="bo-check-text">${escapeHtml(item.title)}</span>
                    </label>
                    ${
                      item.completed && item.completedAt
                        ? `<span class="bo-timestamp">Done ${escapeHtml(formatShortTimestamp(item.completedAt))}</span>`
                        : `<span class="bo-timestamp bo-timestamp--pending">Pending</span>`
                    }
                  </li>
                `
                  )
                  .join("")
          }
        </ul>
      </section>
    `;
  }

  function renderAccessControls(employee) {
    const accessStats = getAccessStats(employee);
    const hint =
      employee.workflowType === "offboarding"
        ? "Offboarding active: revoke all system permissions before final sign-off."
        : "Onboarding active: grant required systems; changes sync immediately with Trainer.";

    return `
      <section class="bo-card">
        <div class="bo-card__header">
          <div>
            <h3 class="bo-card__title">System Access Controls</h3>
            <p class="bo-card__subtitle">${escapeHtml(hint)}</p>
          </div>
          <span class="bo-pill">${accessStats.granted} active · ${accessStats.revoked} revoked</span>
        </div>
        <div class="bo-access-grid">
          ${ACCESS_DEFINITIONS.map((def) => {
            const enabled = Boolean(employee.access[def.key]);
            return `
              <div class="bo-access-row ${enabled ? "is-granted" : "is-revoked"}">
                <div class="bo-access-row__info">
                  <div class="bo-access-row__name">${escapeHtml(def.label)}</div>
                  <div class="bo-access-row__desc">${escapeHtml(def.description)}</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked="${enabled ? "true" : "false"}"
                  class="bo-switch ${enabled ? "is-on" : ""}"
                  data-action="toggle-access"
                  data-employee-id="${escapeHtml(employee.id)}"
                  data-access-key="${escapeHtml(def.key)}"
                >
                  <span class="bo-switch__thumb"></span>
                  <span class="bo-switch__label">${enabled ? "Granted" : "Revoked"}</span>
                </button>
              </div>
            `;
          }).join("")}
        </div>
      </section>
    `;
  }

  function renderTrainerReadOnlySync(employee) {
    const trainerStats = getChecklistStats(employee, "trainer");

    return `
      <section class="bo-card bo-card--muted">
        <div class="bo-card__header">
          <div>
            <h3 class="bo-card__title">Trainer Progress (Shared Live View)</h3>
            <p class="bo-card__subtitle">Assigned Trainer: <strong>${escapeHtml(employee.trainer)}</strong> · Updated from Trainer tab</p>
          </div>
          <span class="bo-pill">${trainerStats.completed} / ${trainerStats.total} (${trainerStats.percent}%)</span>
        </div>
        <ul class="bo-sync-list">
          ${trainerStats.items
            .map(
              (item) => `
              <li class="bo-sync-item ${item.completed ? "is-done" : ""}">
                <span class="bo-sync-dot" aria-hidden="true"></span>
                <span>${escapeHtml(item.title)}</span>
                <span class="bo-sync-state">${item.completed ? "Completed" : "Pending"}</span>
              </li>
            `
            )
            .join("")}
        </ul>
      </section>
    `;
  }

  function render() {
    const activeElement = document.activeElement;
    const shouldRestoreSearchFocus = activeElement && activeElement.dataset?.role === "tl-search";
    const selectionStart = shouldRestoreSearchFocus ? activeElement.selectionStart : null;
    const selectionEnd = shouldRestoreSearchFocus ? activeElement.selectionEnd : null;

    const employees = employeeStore.getEmployees();
    const filtered = getFilteredEmployees(employees);
    const selectedId = employeeStore.getSelectedEmployeeId();
    const selectedEmployee =
      filtered.find((emp) => emp.id === selectedId) ||
      employees.find((emp) => emp.id === selectedId) ||
      filtered[0] ||
      null;

    const overallStats = selectedEmployee ? getChecklistStats(selectedEmployee) : null;
    const nextWorkflow =
      selectedEmployee?.workflowType === "onboarding" ? "offboarding" : "onboarding";

    root.innerHTML = `
      <aside class="bo-sidebar">
        <div class="bo-sidebar__controls">
          <input
            type="search"
            class="bo-search"
            data-role="tl-search"
            placeholder="Search employee, role, or team..."
            value="${escapeHtml(searchQuery)}"
            aria-label="Search employees in Team Leader view"
          />
          <div class="bo-filter-row" role="group" aria-label="Filter by workflow">
            ${["all", "onboarding", "offboarding"]
              .map(
                (filter) => `
                <button
                  type="button"
                  class="bo-filter-btn ${workflowFilter === filter ? "is-active" : ""}"
                  data-action="set-filter"
                  data-filter="${filter}"
                >${filter === "all" ? "All" : filter === "onboarding" ? "Onboarding" : "Offboarding"}</button>
              `
              )
              .join("")}
          </div>
        </div>
        <div class="bo-emp-list">
          ${
            filtered.length > 0
              ? filtered
                  .map((emp) => renderEmployeeCard(emp, selectedEmployee?.id === emp.id))
                  .join("")
              : `<div class="bo-empty-state">No employees match your filter.</div>`
          }
        </div>
      </aside>

      <section class="bo-detail">
        ${
          selectedEmployee
            ? `
            <header class="bo-detail-header">
              <div>
                <div class="bo-detail-header__title-row">
                  <h2>${escapeHtml(selectedEmployee.name)}</h2>
                  ${getWorkflowBadgeHtml(selectedEmployee.workflowType)}
                </div>
                <p class="bo-detail-header__meta">
                  ${escapeHtml(selectedEmployee.role)} · ${escapeHtml(selectedEmployee.team)} ·
                  Target Date: <strong>${formatDate(selectedEmployee.targetDate)}</strong> ·
                  TL: <strong>${escapeHtml(selectedEmployee.teamLeader)}</strong>
                </p>
              </div>
              <div class="bo-detail-header__actions">
                <div class="bo-overall-badge">
                  Overall Readiness: <strong>${overallStats.percent}%</strong> (${overallStats.completed}/${overallStats.total})
                </div>
                <button
                  type="button"
                  class="bo-btn bo-btn--secondary"
                  data-action="switch-workflow"
                  data-employee-id="${escapeHtml(selectedEmployee.id)}"
                  data-next-workflow="${nextWorkflow}"
                >
                  Switch to ${nextWorkflow === "onboarding" ? "Onboarding" : "Offboarding"}
                </button>
              </div>
            </header>

            <div class="bo-detail-grid">
              ${renderChecklistSection(selectedEmployee)}
              ${renderAccessControls(selectedEmployee)}
              ${renderTrainerReadOnlySync(selectedEmployee)}
            </div>
          `
            : `<div class="bo-empty-state">Select an employee to manage onboarding or offboarding.</div>`
        }
      </section>
    `;

    if (shouldRestoreSearchFocus) {
      const nextInput = root.querySelector('[data-role="tl-search"]');
      if (nextInput) {
        nextInput.focus();
        if (selectionStart !== null && selectionEnd !== null) {
          nextInput.setSelectionRange(selectionStart, selectionEnd);
        }
      }
    }
  }

  function handleClick(event) {
    const target = event.target.closest("[data-action]");
    if (!target) return;

    const action = target.dataset.action;
    if (action === "select-employee") {
      employeeStore.setSelectedEmployeeId(target.dataset.employeeId);
    } else if (action === "set-filter") {
      workflowFilter = target.dataset.filter;
      render();
    } else if (action === "toggle-access") {
      employeeStore.toggleAccess(target.dataset.employeeId, target.dataset.accessKey);
    } else if (action === "switch-workflow") {
      employeeStore.setWorkflowType(target.dataset.employeeId, target.dataset.nextWorkflow);
    }
  }

  function handleChange(event) {
    const target = event.target;
    if (target.dataset.action === "toggle-checklist") {
      employeeStore.toggleChecklistItem(target.dataset.employeeId, target.dataset.itemId);
    }
  }

  function handleInput(event) {
    const target = event.target;
    if (target.dataset.role === "tl-search") {
      searchQuery = target.value;
      render();
    }
  }

  root.addEventListener("click", handleClick);
  root.addEventListener("change", handleChange);
  root.addEventListener("input", handleInput);

  render();

  return {
    update: render,
    destroy() {
      root.removeEventListener("click", handleClick);
      root.removeEventListener("change", handleChange);
      root.removeEventListener("input", handleInput);
      root.remove();
    }
  };
}
