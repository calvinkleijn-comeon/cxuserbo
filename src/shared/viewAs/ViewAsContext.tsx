import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { useAgents } from '../data';
import type { Actor, Agent, Role } from '../data';
import { ROLE_OPTIONS } from './roles';

const STORAGE_ROLE_KEY = 'cxbo.viewAs.role';
const STORAGE_AGENT_KEY = 'cxbo.viewAs.agentId';
const STORAGE_NAME_KEY = 'cxbo.viewAs.actorName';

export interface ViewAsContextValue {
  role: Role;
  setRole: (role: Role) => void;
  selectedAgentId: string;
  setSelectedAgentId: (agentId: string) => void;
  selectedAgent: Agent | null;
  agents: Agent[];
  agentsLoading: boolean;
  actorName: string;
  setActorName: (name: string) => void;
  actor: Actor;
}

const ViewAsContext = createContext<ViewAsContextValue | null>(null);

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors (e.g. private browsing restrictions)
  }
}

function getInitialRole(): Role {
  const saved = readStorage(STORAGE_ROLE_KEY);
  const valid = ROLE_OPTIONS.some((option) => option.id === saved);
  return valid ? (saved as Role) : 'team_lead';
}

export function ViewAsProvider({ children }: { children: ReactNode }) {
  const { data: agents, loading: agentsLoading } = useAgents();
  const [role, setRoleState] = useState<Role>(getInitialRole);
  const [selectedAgentId, setSelectedAgentIdState] = useState<string>(
    () => readStorage(STORAGE_AGENT_KEY) ?? '',
  );
  const [actorName, setActorNameState] = useState<string>(
    () => readStorage(STORAGE_NAME_KEY) ?? '',
  );

  useEffect(() => {
    writeStorage(STORAGE_ROLE_KEY, role);
  }, [role]);

  useEffect(() => {
    if (selectedAgentId) {
      writeStorage(STORAGE_AGENT_KEY, selectedAgentId);
    }
  }, [selectedAgentId]);

  useEffect(() => {
    writeStorage(STORAGE_NAME_KEY, actorName);
  }, [actorName]);

  // Keep selectedAgentId valid once real agents load from Firestore.
  useEffect(() => {
    if (agents.length === 0) return;
    const exists = agents.some((agent) => agent.id === selectedAgentId);
    if (!exists) {
      setSelectedAgentIdState(agents[0].id);
    }
  }, [agents, selectedAgentId]);

  const selectedAgent = useMemo(
    () => agents.find((agent) => agent.id === selectedAgentId) ?? agents[0] ?? null,
    [agents, selectedAgentId],
  );

  const actor = useMemo<Actor>(
    () => ({ role, name: actorName }),
    [role, actorName],
  );

  const value = useMemo<ViewAsContextValue>(
    () => ({
      role,
      setRole: setRoleState,
      selectedAgentId: selectedAgent?.id ?? selectedAgentId,
      setSelectedAgentId: setSelectedAgentIdState,
      selectedAgent,
      agents,
      agentsLoading,
      actorName,
      setActorName: setActorNameState,
      actor,
    }),
    [role, selectedAgentId, selectedAgent, agents, agentsLoading, actorName, actor],
  );

  return <ViewAsContext.Provider value={value}>{children}</ViewAsContext.Provider>;
}

export function useViewAs(): ViewAsContextValue {
  const context = useContext(ViewAsContext);
  if (!context) {
    throw new Error('useViewAs must be used inside a ViewAsProvider');
  }
  return context;
}
