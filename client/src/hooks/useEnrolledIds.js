import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

// Returns a Set of course ids the logged-in student already owns (empty for guests/admins).
export default function useEnrolledIds() {
  const { user } = useAuth();
  const [ids, setIds] = useState(new Set());

  const refresh = useCallback(() => {
    if (!user || user.role !== 'student') {
      setIds(new Set());
      return;
    }
    api
      .myEnrollments()
      .then((r) => setIds(new Set(r.enrollments.map((e) => e.course._id))))
      .catch(() => {});
  }, [user]);

  useEffect(refresh, [refresh]);
  return { enrolledIds: ids, refreshEnrolled: refresh };
}
