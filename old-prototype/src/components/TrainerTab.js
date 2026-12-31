import { employeeStore } from "../data/employeeStore.js";
import {
  ACCESS_DEFINITIONS,
  escapeHtml,
  formatDate,
  formatShortTimestamp,
  getChecklistStats,
  getWorkflowBadgeHtml
} from "./shared/uiHelpers.js";

/**
 * Trainer Tab Component (Developer B boundary).
 * Reads and mutates ONLY via `employeeStore`. Never imports `TeamLeaderTab.js`.
 */
export function mountTrainerTab(container) {
  const root = document.createElement("div");
  root.className = "bo-workspace tr-workspace";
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

  function getTrainingToolsReadyCount(emp) {
    const requiredDefs = ACCESS_DEFINITIONS.filter((def) => def.trainingRequired);
    const active = requiredDefs.filter((def) => Boolean(emp.access[def.key])).length;
    return { active, total: requiredDefs.length };
  }

  function renderEmployeeCard(emp, isSelected) {
    const trainerStats = getChecklistStats(emp, "trainer");
    const tools = getTrainingToolsReadyCount(emp);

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
          <span>Training: <strong>${trainerStats.completed}/${trainerStats.total}</strong></span>
          <span>Training Tools: <strong>${tools.active}/${tools.total}</strong></span>
        </div>
        <div class="bo-progress-track">
          <div class="bo-progress-fill bo-progress-fill--trainer" style="width: ${trainerStats.percent}%"></div>
        </div>
      </button>
    `;
  }

  function renderTrainingChecklist(employee) {
    const trainerStats = getChecklistStats(employee, "trainer");
    const isOnboarding = employee.workflowType === "onboarding";

    return `
      <section class="bo-card">
        <div class="bo-card__header">
          <div>
            <h3 class="bo-card__title">
              ${isOnboarding ? "Trainer Onboarding Curriculum" : "Trainer Offboarding Handover"}
            </h3>
            <p class="bo-card__subtitle">
              ${
                isOnboarding
                  ? "LMS modules, live shadowing, and QA certification sign-off"
                  : "SOP transfer, coaching archive, and knowledge handover"
              }
            </p>
          </div>
          <span class="bo-pill">${trainerStats.completed} / ${trainerStats.total} done</span>
        </div>
        <div class="bo-progress-track bo-progress-track--lg">
          <div class="bo-progress-fill bo-progress-fill--trainer" style="width: ${trainerStats.percent}%"></div>
        </div>
        <ul class="bo-checklist">
          ${
            trainerStats.items.length === 0
              ? `<li class="bo-empty-inline">No Trainer tasks defined for this phase.</li>`
              : trainerStats.items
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

  function renderSharedAccessPrerequisites(employee) {
    const tools = getTrainingToolsReadyCount(employee);

    return `
      <section class="bo-card">
        <div class="bo-card__header">
          <div>
            <h3 class="bo-card__title">Training Tool & Sandbox Access</h3>
            <p class="bo-card__subtitle">
              Shared directly with Team Leader controls · ${tools.active}/${tools.total} training-critical tools active
            </p>
          </div>
          <span class="bo-pill">Synced Store</span>
        </div>
        <div class="bo-access-grid">
          ${ACCESS_DEFINITIONS.map((def) => {
            const enabled = Boolean(employee.access[def.key]);
            return `
              <div class="bo-access-row ${enabled ? "is-granted" : "is-revoked"}">
                <div class="bo-access-row__info">
                  <div class="bo-access-row__name">
                    ${escapeHtml(def.label)}
                    ${
                      def.trainingRequired
                        ? `<span class="bo-tag-mini">Training Req.</span>`
                        : ""
                    }
                  </div>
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
                  <span class="bo-switch__label">${enabled ? "Active" : "Off"}</span>
                </button>
              </div>
            `;
          }).join("")}
        </div>
      </section>
    `;
  }

  function renderTeamLeaderReadOnlySync(employee) {
    const tlStats = getChecklistStats(employee, "team_leader");

    return `
      <section class="bo-card bo-card--muted">
        <div class="bo-card__header">
          <div>
            <h3 class="bo-card__title">Team Leader Sign-offs (Shared Live View)</h3>
            <p class="bo-card__subtitle">Assigned Team Leader: <strong>${escapeHtml(employee.teamLeader)}</strong> · Updated from Team Leader tab</p>
          </div>
          <span class="bo-pill">${tlStats.completed} / ${tlStats.total} (${tlStats.percent}%)</span>
        </div>
        <ul class="bo-sync-list">
          ${tlStats.items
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
    const shouldRestoreSearchFocus = activeElement && activeElement.dataset?.role === "tr-search";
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

    const trainerStats = selectedEmployee ? getChecklistStats(selectedEmployee, "trainer") : null;

    root.innerHTML = `
      <aside class="bo-sidebar">
        <div class="bo-sidebar__controls">
          <input
            type="search"
            class="bo-search"
            data-role="tr-search"
            placeholder="Search trainee or departing agent..."
            value="${escapeHtml(searchQuery)}"
            aria-label="Search employees in Trainer view"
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
                  Trainer: <strong>${escapeHtml(selectedEmployee.trainer)}</strong>
                </p>
              </div>
              <div class="bo-detail-header__actions">
                <div class="bo-overall-badge">
                  Trainer Progress: <strong>${trainerStats.percent}%</strong> (${trainerStats.completed}/${trainerStats.total})
                </div>
              </div>
            </header>

            <div class="bo-detail-grid">
              ${renderTrainingChecklist(selectedEmployee)}
              ${renderSharedAccessPrerequisites(selectedEmployee)}
              ${renderTeamLeaderReadOnlySync(selectedEmployee)}
            </div>
          `
            : `<div class="bo-empty-state">Select an employee to manage training or handover tasks.</div>`
        }
      </section>
    `;

    if (shouldRestoreSearchFocus) {
      const nextInput = root.querySelector('[data-role="tr-search"]');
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
    if (target.dataset.role === "tr-search") {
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
