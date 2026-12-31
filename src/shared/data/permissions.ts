import type { Role } from './types';

export const ROLE_LABELS: Record<Role, string> = {
  agent: 'Agent',
  team_lead: 'Team Lead',
  trainer: 'Trainer',
  admin: 'Admin',
};

// AGENTS.md section 5 permission checks
export function canViewAllAgents(role: Role): boolean {
  return role === 'team_lead' || role === 'trainer' || role === 'admin';
}

export function canEditAgentProgress(role: Role): boolean {
  return role === 'team_lead' || role === 'trainer' || role === 'admin';
}

export function canOffboardAgent(role: Role): boolean {
  return role === 'team_lead' || role === 'trainer' || role === 'admin';
}

export function canManageAgentDetails(role: Role): boolean {
  return role === 'admin';
}

export function canManageCatalogues(role: Role): boolean {
  return role === 'admin';
}

export function assertPermission(allowed: boolean, message: string): void {
  if (!allowed) {
    throw new Error(message);
  }
}
