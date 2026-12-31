import type { ReactNode } from 'react';
import { NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import {
  ROLE_OPTIONS,
  canRoleAccessTab,
  getDefaultPathForRole,
  getVisibleTabs,
  useViewAs,
} from './shared/viewAs';
import type { TabId } from './shared/viewAs';
import { TeamLeadPage } from './tabs/team-lead';
import { TrainerPage } from './tabs/trainer';
import { AgentPage } from './tabs/agent';
import { AdminPage } from './tabs/admin';

function RequireTabAccess({ tabId, children }: { tabId: TabId; children: ReactNode }) {
  const { role } = useViewAs();

  if (!canRoleAccessTab(role, tabId)) {
    return <Navigate to={getDefaultPathForRole(role)} replace />;
  }

  return <>{children}</>;
}

export function App() {
  const {
    role,
    setRole,
    selectedAgentId,
    setSelectedAgentId,
    agents,
    agentsLoading,
    actorName,
    setActorName,
  } = useViewAs();
  const location = useLocation();

  const visibleTabs = getVisibleTabs(role);
  const showAgentPicker = location.pathname === '/agent';

  return (
    <div className="min-h-screen bg-bg text-ink">
      <header className="glass-bar sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-4">
          {/* App title + role-filtered navigation */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="headline-house text-xl text-ink sm:text-2xl">
              CX Agent Back Office
            </span>

            <nav
              aria-label="Main navigation"
              className="flex flex-wrap items-center gap-2 rounded-full bg-bg/90 p-1.5"
            >
              {visibleTabs.map((tab) => (
                <NavLink
                  key={tab.id}
                  to={tab.path}
                  className={({ isActive }) =>
                    [
                      'rounded-full px-5 py-2 text-sm font-black uppercase tracking-tight transition-all',
                      isActive
                        ? 'bg-action text-ink shadow-[0_0_18px_rgba(52,239,114,0.45)]'
                        : 'text-ink/80 hover:bg-mint/70 hover:text-ink',
                    ].join(' ')
                  }
                >
                  {tab.label}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* View-as bar */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-[24px] bg-bg/85 px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-ink/60">
                View as
              </span>
              <div
                role="group"
                aria-label="Role switch"
                className="flex flex-wrap items-center gap-1.5"
              >
                {ROLE_OPTIONS.map((option) => {
                  const isSelected = role === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setRole(option.id)}
                      aria-pressed={isSelected}
                      className={[
                        'cursor-pointer rounded-full px-4 py-1.5 text-xs font-black uppercase tracking-tight transition-all',
                        isSelected
                          ? 'bg-neon text-ink shadow-[0_0_18px_rgba(52,239,114,0.45)]'
                          : 'bg-surface text-ink/80 hover:bg-mint hover:text-ink',
                      ].join(' ')}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {showAgentPicker && (
              <label className="flex items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-ink/60">
                  Agent
                </span>
                <select
                  value={selectedAgentId}
                  onChange={(event) => setSelectedAgentId(event.target.value)}
                  disabled={agentsLoading || agents.length === 0}
                  className="cursor-pointer rounded-[24px] bg-surface px-4 py-1.5 text-sm font-medium text-ink shadow-[0_10px_30px_-10px_rgba(45,49,45,0.1)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {agents.length === 0 ? (
                    <option value="">
                      {agentsLoading ? 'Loading agents…' : 'No agents found (run seed)'}
                    </option>
                  ) : (
                    agents.map((agent) => (
                      <option key={agent.id} value={agent.id}>
                        {agent.firstName} {agent.lastName}
                      </option>
                    ))
                  )}
                </select>
              </label>
            )}

            <label className="flex items-center gap-2 sm:ml-auto">
              <span className="text-xs font-black uppercase tracking-wider text-ink/60">
                Your name
              </span>
              <input
                type="text"
                value={actorName}
                onChange={(event) => setActorName(event.target.value)}
                placeholder="Type your name"
                className="w-48 rounded-[24px] bg-surface px-4 py-1.5 text-sm font-medium text-ink placeholder:text-ink/40 shadow-[0_10px_30px_-10px_rgba(45,49,45,0.1)]"
              />
            </label>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-10">
        <Routes>
          <Route path="/" element={<Navigate to={getDefaultPathForRole(role)} replace />} />
          <Route
            path="/team-lead"
            element={
              <RequireTabAccess tabId="team-lead">
                <TeamLeadPage />
              </RequireTabAccess>
            }
          />
          <Route
            path="/trainer"
            element={
              <RequireTabAccess tabId="trainer">
                <TrainerPage />
              </RequireTabAccess>
            }
          />
          <Route
            path="/agent"
            element={
              <RequireTabAccess tabId="agent">
                <AgentPage />
              </RequireTabAccess>
            }
          />
          <Route
            path="/admin"
            element={
              <RequireTabAccess tabId="admin">
                <AdminPage />
              </RequireTabAccess>
            }
          />
          <Route path="*" element={<Navigate to={getDefaultPathForRole(role)} replace />} />
        </Routes>
      </main>
    </div>
  );
}
