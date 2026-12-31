import { useEffect, useState } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  where,
} from 'firebase/firestore';
import type { FirestoreError } from 'firebase/firestore';
import { db } from './firebase';
import type {
  AccessItem,
  Agent,
  ChangeLogEntry,
  SkillItem,
  TeamItem,
  TrainingItem,
} from './types';

export interface DataState<T> {
  data: T;
  loading: boolean;
  error: FirestoreError | null;
}

function getReadableErrorMessage(error: FirestoreError | null): string | null {
  return error ? error.message : null;
}

export function useAgents(): DataState<Agent[]> {
  const [data, setData] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'agents'),
      (snapshot) => {
        const items = snapshot.docs
          .map((snap) => ({ id: snap.id, ...(snap.data() as Omit<Agent, 'id'>) }))
          .sort((a, b) =>
            `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`),
          );
        setData(items);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err);
        setLoading(false);
      },
    );
    return unsubscribe;
  }, []);

  return { data, loading, error };
}

export function useAgent(agentId: string | null | undefined): DataState<Agent | null> {
  const [data, setData] = useState<Agent | null>(null);
  const [loading, setLoading] = useState(Boolean(agentId));
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    if (!agentId) {
      setData(null);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    const unsubscribe = onSnapshot(
      doc(db, 'agents', agentId),
      (snap) => {
        setData(
          snap.exists() ? { id: snap.id, ...(snap.data() as Omit<Agent, 'id'>) } : null,
        );
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err);
        setLoading(false);
      },
    );
    return unsubscribe;
  }, [agentId]);

  return { data, loading, error };
}

export function useAccesses(includeArchived = true): DataState<AccessItem[]> {
  const [data, setData] = useState<AccessItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'accesses'),
      (snapshot) => {
        const items = snapshot.docs
          .map((snap) => ({ id: snap.id, ...(snap.data() as Omit<AccessItem, 'id'>) }))
          .filter((item) => includeArchived || !item.archived)
          .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
        setData(items);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err);
        setLoading(false);
      },
    );
    return unsubscribe;
  }, [includeArchived]);

  return { data, loading, error };
}

export function useSkills(includeArchived = true): DataState<SkillItem[]> {
  const [data, setData] = useState<SkillItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'skills'),
      (snapshot) => {
        const items = snapshot.docs
          .map((snap) => ({ id: snap.id, ...(snap.data() as Omit<SkillItem, 'id'>) }))
          .filter((item) => includeArchived || !item.archived)
          .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
        setData(items);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err);
        setLoading(false);
      },
    );
    return unsubscribe;
  }, [includeArchived]);

  return { data, loading, error };
}

export function useTrainings(includeArchived = true): DataState<TrainingItem[]> {
  const [data, setData] = useState<TrainingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'trainings'),
      (snapshot) => {
        const items = snapshot.docs
          .map((snap) => ({ id: snap.id, ...(snap.data() as Omit<TrainingItem, 'id'>) }))
          .filter((item) => includeArchived || !item.archived)
          .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name));
        setData(items);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err);
        setLoading(false);
      },
    );
    return unsubscribe;
  }, [includeArchived]);

  return { data, loading, error };
}

export function useTeams(includeArchived = true): DataState<TeamItem[]> {
  const [data, setData] = useState<TeamItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'teams'),
      (snapshot) => {
        const items = snapshot.docs
          .map((snap) => ({ id: snap.id, ...(snap.data() as Omit<TeamItem, 'id'>) }))
          .filter((item) => includeArchived || !item.archived)
          .sort((a, b) => a.name.localeCompare(b.name));
        setData(items);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err);
        setLoading(false);
      },
    );
    return unsubscribe;
  }, [includeArchived]);

  return { data, loading, error };
}

export function useChangeLog(agentId?: string): DataState<ChangeLogEntry[]> {
  const [data, setData] = useState<ChangeLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    const baseCollection = collection(db, 'changeLog');
    const q = agentId
      ? query(baseCollection, where('agentId', '==', agentId))
      : query(baseCollection, orderBy('at', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((snap) => ({
          id: snap.id,
          ...(snap.data() as Omit<ChangeLogEntry, 'id'>),
        }));
        if (agentId) {
          items.sort((a, b) => {
            const aTime = a.at?.toMillis?.() ?? 0;
            const bTime = b.at?.toMillis?.() ?? 0;
            return bTime - aTime;
          });
        }
        setData(items);
        setLoading(false);
        setError(null);
      },
      (err) => {
        setError(err);
        setLoading(false);
      },
    );
    return unsubscribe;
  }, [agentId]);

  return { data, loading, error };
}

export { getReadableErrorMessage };
