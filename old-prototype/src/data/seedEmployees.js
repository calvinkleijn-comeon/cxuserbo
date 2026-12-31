/**
 * Initial seed dataset for the CX User Back Office POC.
 * Contains employees in both onboarding and offboarding workflows,
 * with checklists split by owner ("team_leader" | "trainer") and shared access flags.
 */

export const SEED_EMPLOYEES = [
  {
    id: "emp-101",
    name: "Maya Lindqvist",
    role: "CX Specialist",
    team: "Nordics Support",
    workflowType: "onboarding",
    targetDate: "2026-12-01",
    teamLeader: "Henrik Vestergaard",
    trainer: "Sofia Alvarez",
    access: {
      zendesk: true,
      slack: true,
      jira: false,
      backofficeAdmin: false,
      vpn: true,
      lms: true
    },
    checklist: [
      {
        id: "chk-101-1",
        title: "Verify signed employment contract & NDA",
        phase: "onboarding",
        owner: "team_leader",
        completed: true,
        completedAt: "2026-11-24T09:15:00.000Z"
      },
      {
        id: "chk-101-2",
        title: "Confirm laptop, headset & security key delivery",
        phase: "onboarding",
        owner: "team_leader",
        completed: true,
        completedAt: "2026-11-25T14:20:00.000Z"
      },
      {
        id: "chk-101-3",
        title: "Approve Backoffice Admin & Jira role request",
        phase: "onboarding",
        owner: "team_leader",
        completed: false,
        completedAt: null
      },
      {
        id: "chk-101-4",
        title: "Schedule Day-1 welcome & 1:1 expectations sync",
        phase: "onboarding",
        owner: "team_leader",
        completed: false,
        completedAt: null
      },
      {
        id: "chk-101-5",
        title: "Complete CX Foundations & Tone of Voice LMS track",
        phase: "onboarding",
        owner: "trainer",
        completed: true,
        completedAt: "2026-11-26T11:00:00.000Z"
      },
      {
        id: "chk-101-6",
        title: "Run 4 hours of live Zendesk queue shadowing",
        phase: "onboarding",
        owner: "trainer",
        completed: false,
        completedAt: null
      },
      {
        id: "chk-101-7",
        title: "Pass KYC & escalation handling simulation",
        phase: "onboarding",
        owner: "trainer",
        completed: false,
        completedAt: null
      },
      {
        id: "chk-101-8",
        title: "Return company laptop & YubiKey to IT",
        phase: "offboarding",
        owner: "team_leader",
        completed: false,
        completedAt: null
      },
      {
        id: "chk-101-9",
        title: "Archive open training notes & QA scorecards",
        phase: "offboarding",
        owner: "trainer",
        completed: false,
        completedAt: null
      }
    ]
  },
  {
    id: "emp-102",
    name: "Liam O'Connor",
    role: "Senior VIP Support Agent",
    team: "UK & Ireland",
    workflowType: "onboarding",
    targetDate: "2026-12-07",
    teamLeader: "Claire Dubois",
    trainer: "Sofia Alvarez",
    access: {
      zendesk: true,
      slack: true,
      jira: true,
      backofficeAdmin: true,
      vpn: false,
      lms: true
    },
    checklist: [
      {
        id: "chk-102-1",
        title: "Verify signed employment contract & NDA",
        phase: "onboarding",
        owner: "team_leader",
        completed: true,
        completedAt: "2026-11-22T10:00:00.000Z"
      },
      {
        id: "chk-102-2",
        title: "Assign shift pattern & VIP queue rotation",
        phase: "onboarding",
        owner: "team_leader",
        completed: false,
        completedAt: null
      },
      {
        id: "chk-102-3",
        title: "Confirm VPN certificate provisioned",
        phase: "onboarding",
        owner: "team_leader",
        completed: false,
        completedAt: null
      },
      {
        id: "chk-102-4",
        title: "Complete VIP escalation & compliance modules",
        phase: "onboarding",
        owner: "trainer",
        completed: true,
        completedAt: "2026-11-26T16:10:00.000Z"
      },
      {
        id: "chk-102-5",
        title: "Complete Backoffice Admin sandbox walkthrough",
        phase: "onboarding",
        owner: "trainer",
        completed: true,
        completedAt: "2026-11-27T09:30:00.000Z"
      },
      {
        id: "chk-102-6",
        title: "Sign off initial 5-ticket QA calibration",
        phase: "onboarding",
        owner: "trainer",
        completed: false,
        completedAt: null
      },
      {
        id: "chk-102-7",
        title: "Revoke VIP Backoffice permissions & close queue",
        phase: "offboarding",
        owner: "team_leader",
        completed: false,
        completedAt: null
      },
      {
        id: "chk-102-8",
        title: "Hand over VIP client playbook notes",
        phase: "offboarding",
        owner: "trainer",
        completed: false,
        completedAt: null
      }
    ]
  },
  {
    id: "emp-103",
    name: "Noah Van Der Berg",
    role: "CX Team Coordinator",
    team: "Benelux Operations",
    workflowType: "offboarding",
    targetDate: "2026-11-30",
    teamLeader: "Henrik Vestergaard",
    trainer: "Marcus Chen",
    access: {
      zendesk: false,
      slack: true,
      jira: false,
      backofficeAdmin: false,
      vpn: true,
      lms: false
    },
    checklist: [
      {
        id: "chk-103-1",
        title: "Confirm resignation acknowledgment & exit date",
        phase: "offboarding",
        owner: "team_leader",
        completed: true,
        completedAt: "2026-11-18T13:45:00.000Z"
      },
      {
        id: "chk-103-2",
        title: "Schedule laptop & badge return courier",
        phase: "offboarding",
        owner: "team_leader",
        completed: true,
        completedAt: "2026-11-25T10:15:00.000Z"
      },
      {
        id: "chk-103-3",
        title: "Conduct exit interview & update roster",
        phase: "offboarding",
        owner: "team_leader",
        completed: false,
        completedAt: null
      },
      {
        id: "chk-103-4",
        title: "Revoke remaining Slack & VPN credentials on final day",
        phase: "offboarding",
        owner: "team_leader",
        completed: false,
        completedAt: null
      },
      {
        id: "chk-103-5",
        title: "Transfer Benelux SOP documentation ownership",
        phase: "offboarding",
        owner: "trainer",
        completed: true,
        completedAt: "2026-11-26T15:40:00.000Z"
      },
      {
        id: "chk-103-6",
        title: "Complete knowledge-transfer session with backup trainer",
        phase: "offboarding",
        owner: "trainer",
        completed: false,
        completedAt: null
      },
      {
        id: "chk-103-7",
        title: "Archive coaching logs in LMS",
        phase: "offboarding",
        owner: "trainer",
        completed: true,
        completedAt: "2026-11-26T17:05:00.000Z"
      },
      {
        id: "chk-103-8",
        title: "Verify signed employment contract & NDA",
        phase: "onboarding",
        owner: "team_leader",
        completed: true,
        completedAt: "2024-03-01T09:00:00.000Z"
      },
      {
        id: "chk-103-9",
        title: "Complete CX Foundations & Tone of Voice LMS track",
        phase: "onboarding",
        owner: "trainer",
        completed: true,
        completedAt: "2024-03-05T12:00:00.000Z"
      }
    ]
  },
  {
    id: "emp-104",
    name: "Elena Kowalski",
    role: "Payments & Fraud Analyst",
    team: "Central Risk CX",
    workflowType: "offboarding",
    targetDate: "2026-12-04",
    teamLeader: "Claire Dubois",
    trainer: "Marcus Chen",
    access: {
      zendesk: true,
      slack: true,
      jira: true,
      backofficeAdmin: true,
      vpn: true,
      lms: true
    },
    checklist: [
      {
        id: "chk-104-1",
        title: "Confirm resignation acknowledgment & exit date",
        phase: "offboarding",
        owner: "team_leader",
        completed: true,
        completedAt: "2026-11-26T08:50:00.000Z"
      },
      {
        id: "chk-104-2",
        title: "Reassign active chargeback & fraud escalations",
        phase: "offboarding",
        owner: "team_leader",
        completed: false,
        completedAt: null
      },
      {
        id: "chk-104-3",
        title: "Revoke Backoffice Admin & VPN access before final sign-off",
        phase: "offboarding",
        owner: "team_leader",
        completed: false,
        completedAt: null
      },
      {
        id: "chk-104-4",
        title: "Collect hardware token & company laptop",
        phase: "offboarding",
        owner: "team_leader",
        completed: false,
        completedAt: null
      },
      {
        id: "chk-104-5",
        title: "Document fraud rule edge cases in internal wiki",
        phase: "offboarding",
        owner: "trainer",
        completed: false,
        completedAt: null
      },
      {
        id: "chk-104-6",
        title: "Record handover walkthrough for AML alert triage",
        phase: "offboarding",
        owner: "trainer",
        completed: false,
        completedAt: null
      },
      {
        id: "chk-104-7",
        title: "Verify signed employment contract & NDA",
        phase: "onboarding",
        owner: "team_leader",
        completed: true,
        completedAt: "2025-01-10T09:00:00.000Z"
      },
      {
        id: "chk-104-8",
        title: "Complete AML & Fraud certification",
        phase: "onboarding",
        owner: "trainer",
        completed: true,
        completedAt: "2025-01-17T15:00:00.000Z"
      }
    ]
  }
];
