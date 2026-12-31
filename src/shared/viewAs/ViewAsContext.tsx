import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { DUMMY_AGENTS, ROLE_OPTIONS } from './roles';
import type { DummyAgent, Role } from './roles';

const STORAGE_ROLE_KEY = 'cxbo.viewAs.role';
const STORAGE_AGENT_KEY = 'cxbo.viewAs.agentId';
const STORAGE_NAME_KEY = 'cxbo.viewAs.actorName';

export interface ViewAsContextValue {
  role: Role;
  setRole: (role: Role) => void;
  selectedAgentId: string;
  setSelectedAgentId: (agentId: string) => void;
  selectedAgent: DummyAgent;
  actorName: string;
  setActorName: (name: string) => void;
  dummyAgents: readonly DummyAgent[];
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

function getInitialAgentId(): string {
  const saved = readStorage(STORAGE_AGENT_KEY);
  const valid = DUMMY_AGENTS.some((agent) => agent.id === saved);
  return valid && saved ? saved : DUMMY_AGENTS[0].id;
}

export function ViewAsProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>(getInitialRole);
  const [selectedAgentId, setSelectedAgentIdState] = useState<string>(getInitialAgentId);
  const [actorName, setActorNameState] = useState<string>(() => readStorage(STORAGE_NAME_KEY) ?? '');

  useEffect(() => {
    writeStorage(STORAGE_ROLE_KEY, role);
  }, [role]);

  useEffect(() => {
    writeStorage(STORAGE_AGENT_KEY, selectedAgentId);
  }, [selectedAgentId]);

  useEffect(() => {
    writeStorage(STORAGE_NAME_KEY, actorName);
  }, [actorName]);

  const selectedAgent = useMemo(
    () => DUMMY_AGENTS.find((agent) => agent.id === selectedAgentId) ?? DUMMY_AGENTS[0],
    [selectedAgentId],
  );

  const value = useMemo<ViewAsContextValue>(
    () => ({
      role,
      setRole: setRoleState,
      selectedAgentId,
      setSelectedAgentId: setSelectedAgentIdState,
      selectedAgent,
      actorName,
      setActorName: setActorNameState,
      dummyAgents: DUMMY_AGENTS,
    }),
    [role, selectedAgentId, selectedAgent, actorName],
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
