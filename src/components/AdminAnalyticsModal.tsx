import React, { useState, useEffect, useCallback } from 'react';
import { X, ShieldCheck, Lock, Users, Activity, BarChart3, LogIn, LogOut, AlertCircle, RefreshCw } from 'lucide-react';
import { auth, db } from '../firebase';
import { GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore';

interface AdminAnalyticsModalProps {
  onClose: () => void;
}

interface AnalyticsEventDoc {
  id: string;
  sessionId: string;
  eventType: string;
  actionName?: string;
  metadata?: string;
  timestamp: number;
}

type AccessState = 'idle' | 'checking' | 'authorized' | 'denied' | 'error';

export const AdminAnalyticsModal: React.FC<AdminAnalyticsModalProps> = ({ onClose }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(auth.currentUser);
  const [loadingAuth, setLoadingAuth] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [accessState, setAccessState] = useState<AccessState>(auth.currentUser ? 'checking' : 'idle');
  const [error, setError] = useState<string | null>(null);
  const [events, setEvents] = useState<AnalyticsEventDoc[]>([]);

  const fetchAnalyticsData = useCallback(async (isRefresh = false) => {
    if (!isRefresh) {
      setAccessState('checking');
    }
    setLoadingData(true);
    setError(null);

    try {
      const q = query(collection(db, 'analytics_events'), orderBy('timestamp', 'desc'), limit(250));
      const snapshot = await getDocs(q);

      const list: AnalyticsEventDoc[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        list.push({
          id: docSnap.id,
          sessionId: data.sessionId || 'unknown',
          eventType: data.eventType || 'visitor_session',
          actionName: data.actionName,
          metadata: data.metadata,
          timestamp: data.timestamp || Date.now(),
        });
      });

      setEvents(list);
      setAccessState('authorized');
    } catch (err: any) {
      const code = String(err?.code || '').toLowerCase();
      const message = String(err?.message || '').toLowerCase();
      if (code.includes('permission-denied') || message.includes('permission') || message.includes('insufficient permissions')) {
        setEvents([]);
        setAccessState('denied');
      } else {
        console.error('Failed to load analytics:', err);
        setAccessState('error');
        setError('Unable to load analytics data right now. Please try again.');
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  // Monitor auth state and let Firestore Security Rules verify owner access
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user) {
        fetchAnalyticsData(false);
      } else {
        setEvents([]);
        setAccessState('idle');
      }
    });
    return () => unsubscribe();
  }, [fetchAnalyticsData]);

  const handleGoogleLogin = async () => {
    setLoadingAuth(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error('Auth error:', err);
      setError('Failed to sign in with Google. Please try again.');
    } finally {
      setLoadingAuth(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setCurrentUser(null);
      setEvents([]);
      setAccessState('idle');
      setError(null);
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  // Calculate metrics
  const uniqueVisitors = new Set(events.map((e) => e.sessionId)).size;
  const totalActions = events.filter((e) => e.eventType === 'app_action').length;
  const totalSessions = events.filter((e) => e.eventType === 'visitor_session').length;

  const actionBreakdown: Record<string, number> = {};
  events
    .filter((e) => e.eventType === 'app_action' && e.actionName)
    .forEach((e) => {
      const name = e.actionName || 'unknown';
      actionBreakdown[name] = (actionBreakdown[name] || 0) + 1;
    });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-950/75 dark:bg-neutral-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-4xl bg-white dark:bg-neutral-900 border border-stone-200 dark:border-neutral-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-stone-200 dark:border-neutral-800 flex items-center justify-between bg-stone-50 dark:bg-neutral-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 dark:bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-neutral-900 dark:text-white font-heading">Secure Admin Analytics Dashboard</h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">Private owner portal powered by Firebase Firestore &amp; Auth</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-stone-200/70 dark:hover:bg-neutral-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!currentUser ? (
            /* Unauthenticated State */
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-4 max-w-md mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/15 dark:bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 mb-2">
                <Lock className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-neutral-900 dark:text-white font-heading">Owner Authentication Required</h3>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                This dashboard contains private telemetry and visitor usage metrics restricted strictly to the application owner via Firestore Security Rules.
              </p>
              {error && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-700 dark:text-red-300 flex items-center gap-2 w-full">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-500 dark:text-red-400" />
                  <span>{error}</span>
                </div>
              )}
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loadingAuth}
                className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-sm transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <LogIn className="w-4 h-4" />
                <span>{loadingAuth ? 'Signing in...' : 'Sign in with Google'}</span>
              </button>
            </div>
          ) : accessState === 'checking' ? (
            /* Verifying Permissions via Firestore */
            <div className="py-16 flex flex-col items-center justify-center text-center space-y-3">
              <RefreshCw className="w-8 h-8 text-amber-500 dark:text-amber-400 animate-spin" />
              <p className="text-sm font-medium text-neutral-600 dark:text-neutral-300">
                Verifying owner permissions with Firestore...
              </p>
            </div>
          ) : accessState === 'denied' ? (
            /* Access Denied State (Enforced by Firestore permission-denied) */
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-4 max-w-md mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500 dark:text-red-400 mb-2">
                <AlertCircle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-neutral-900 dark:text-white font-heading">Access Denied</h3>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed">
                Your signed-in account ({currentUser.email || 'current user'}) does not have administrative permissions for this application.
              </p>
              <div className="pt-2 flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-4 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold transition-colors"
                >
                  Sign Out
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-neutral-950 dark:hover:bg-neutral-900 text-neutral-600 dark:text-neutral-400 text-xs font-medium transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          ) : accessState === 'error' ? (
            /* Transient Error State */
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-4 max-w-md mx-auto">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 dark:text-amber-400">
                <AlertCircle className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-neutral-900 dark:text-white font-heading">Could Not Load Analytics</h3>
              <p className="text-sm text-neutral-500 dark:text-neutral-400">{error}</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fetchAnalyticsData(false)}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold transition-colors"
                >
                  Retry
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-4 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold transition-colors"
                >
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            /* Authorized Owner Dashboard */
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-stone-200 dark:border-neutral-800 flex-wrap gap-2">
                <div className="flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Authenticated as Owner ({currentUser.email})</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fetchAnalyticsData(true)}
                    disabled={loadingData}
                    className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-red-600 dark:text-red-400 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>

              {/* Metrics Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-stone-50 dark:bg-neutral-950/60 border border-stone-200 dark:border-neutral-800 p-5 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                    <span className="text-xs font-semibold uppercase tracking-wider">Unique Visitors</span>
                    <Users className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                  </div>
                  <div className="text-3xl font-extrabold text-neutral-900 dark:text-white font-heading">{uniqueVisitors}</div>
                  <p className="text-[11px] text-neutral-500">Distinct visitor sessions recorded</p>
                </div>

                <div className="bg-stone-50 dark:bg-neutral-950/60 border border-stone-200 dark:border-neutral-800 p-5 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                    <span className="text-xs font-semibold uppercase tracking-wider">Total Actions Run</span>
                    <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div className="text-3xl font-extrabold text-neutral-900 dark:text-white font-heading">{totalActions}</div>
                  <p className="text-[11px] text-neutral-500">Core studio features successfully executed</p>
                </div>

                <div className="bg-stone-50 dark:bg-neutral-950/60 border border-stone-200 dark:border-neutral-800 p-5 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                    <span className="text-xs font-semibold uppercase tracking-wider">Visitor Sessions</span>
                    <BarChart3 className="w-4 h-4 text-orange-500 dark:text-orange-400" />
                  </div>
                  <div className="text-3xl font-extrabold text-neutral-900 dark:text-white font-heading">{totalSessions}</div>
                  <p className="text-[11px] text-neutral-500">Mount events tracked</p>
                </div>
              </div>

              {/* Usage Distribution Breakdown */}
              <div className="bg-stone-50 dark:bg-neutral-950/60 border border-stone-200 dark:border-neutral-800 rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white font-heading flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                  <span>Feature Usage Distribution</span>
                </h3>
                {Object.keys(actionBreakdown).length === 0 ? (
                  <p className="text-xs text-neutral-500 py-3">No core actions recorded yet.</p>
                ) : (
                  <div className="space-y-2">
                    {Object.entries(actionBreakdown).map(([actionName, count]) => (
                      <div key={actionName} className="flex items-center justify-between bg-white dark:bg-neutral-900/80 px-4 py-2.5 rounded-xl border border-stone-200 dark:border-neutral-800 text-xs">
                        <span className="font-medium text-neutral-800 dark:text-neutral-200 font-mono">{actionName}</span>
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 font-bold border border-amber-500/20">
                          {count} {count === 1 ? 'run' : 'runs'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Activity Logs */}
              <div className="bg-stone-50 dark:bg-neutral-950/60 border border-stone-200 dark:border-neutral-800 rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-bold text-neutral-900 dark:text-white font-heading flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>Recent Activity &amp; Telemetry Logs</span>
                </h3>
                {events.length === 0 ? (
                  <p className="text-xs text-neutral-500 py-4 text-center">No telemetry events found in Firestore.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs text-neutral-700 dark:text-neutral-300">
                      <thead className="border-b border-stone-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 font-semibold uppercase tracking-wider">
                        <tr>
                          <th className="py-2.5 px-3">Timestamp</th>
                          <th className="py-2.5 px-3">Event Type</th>
                          <th className="py-2.5 px-3">Action</th>
                          <th className="py-2.5 px-3">Session ID</th>
                          <th className="py-2.5 px-3">Metadata</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-200/70 dark:divide-neutral-800/60 font-mono">
                        {events.map((ev) => (
                          <tr key={ev.id} className="hover:bg-stone-100/70 dark:hover:bg-neutral-900/50 transition-colors">
                            <td className="py-2.5 px-3 text-neutral-500 dark:text-neutral-400 whitespace-nowrap">
                              {new Date(ev.timestamp).toLocaleTimeString()}
                            </td>
                            <td className="py-2.5 px-3">
                              <span
                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                  ev.eventType === 'visitor_session'
                                    ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20'
                                    : 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20'
                                }`}
                              >
                                {ev.eventType}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-neutral-900 dark:text-white">{ev.actionName || '-'}</td>
                            <td className="py-2.5 px-3 text-neutral-500">{ev.sessionId.substring(0, 12)}...</td>
                            <td className="py-2.5 px-3 text-neutral-500 dark:text-neutral-400 truncate max-w-xs" title={ev.metadata}>
                              {ev.metadata || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
