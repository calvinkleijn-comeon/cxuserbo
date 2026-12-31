import { SEED_EMPLOYEES } from "./seedEmployees.js";

const STORAGE_KEY = "cxuserbo.poc.employees.v1";
const SELECTED_KEY = "cxuserbo.poc.selectedEmployeeId.v1";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function loadInitialEmployees() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return clone(SEED_EMPLOYEES);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : clone(SEED_EMPLOYEES);
  } catch {
    return clone(SEED_EMPLOYEES);
  }
}

function loadInitialSelectedId(employees) {
  try {
    const saved = window.localStorage.getItem(SELECTED_KEY);
    if (saved && employees.some((emp) => emp.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage errors and fall back to first employee.
  }
  return employees[0]?.id ?? null;
}

class EmployeeStore {
  constructor() {
    this._employees = loadInitialEmployees();
    this._selectedEmployeeId = loadInitialSelectedId(this._employees);
    this._listeners = new Set();
  }

  _persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this._employees));
      if (this._selectedEmployeeId) {
        window.localStorage.setItem(SELECTED_KEY, this._selectedEmployeeId);
      }
    } catch {
      // Non-fatal in private browsing or restricted storage environments.
    }
  }

  _notify() {
    this._persist();
    for (const listener of this._listeners) {
      listener();
    }
  }

  subscribe(listener) {
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  getEmployees() {
    return clone(this._employees);
  }

  getEmployeeById(employeeId) {
    const found = this._employees.find((emp) => emp.id === employeeId);
    return found ? clone(found) : null;
  }

  getSelectedEmployeeId() {
    if (!this._employees.some((emp) => emp.id === this._selectedEmployeeId)) {
      this._selectedEmployeeId = this._employees[0]?.id ?? null;
    }
    return this._selectedEmployeeId;
  }

  setSelectedEmployeeId(employeeId) {
    if (this._employees.some((emp) => emp.id === employeeId)) {
      this._selectedEmployeeId = employeeId;
      this._notify();
    }
  }

  toggleChecklistItem(employeeId, itemId) {
    const employee = this._employees.find((emp) => emp.id === employeeId);
    if (!employee) return;

    const item = employee.checklist.find((entry) => entry.id === itemId);
    if (!item) return;

    item.completed = !item.completed;
    item.completedAt = item.completed ? new Date().toISOString() : null;
    this._notify();
  }

  toggleAccess(employeeId, accessKey) {
    const employee = this._employees.find((emp) => emp.id === employeeId);
    if (!employee || !(accessKey in employee.access)) return;

    employee.access[accessKey] = !employee.access[accessKey];
    this._notify();
  }

  setWorkflowType(employeeId, workflowType) {
    if (workflowType !== "onboarding" && workflowType !== "offboarding") return;
    const employee = this._employees.find((emp) => emp.id === employeeId);
    if (!employee || employee.workflowType === workflowType) return;

    employee.workflowType = workflowType;
    this._notify();
  }

  resetData() {
    this._employees = clone(SEED_EMPLOYEES);
    this._selectedEmployeeId = this._employees[0]?.id ?? null;
    this._notify();
  }
}

export const employeeStore = new EmployeeStore();
