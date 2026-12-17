import { useEffect, useState, type ReactNode } from 'react';
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, ALLOWED_EMAIL } from '../lib/firebase';

type AuthState =
  | { status: 'loading' }
  | { status: 'signedOut'; deniedEmail?: string; error?: string }
  | { status: 'allowed'; user: User };

function isAllowed(user: User): boolean {
  return user.emailVerified && user.email === ALLOWED_EMAIL;
}

export function AuthGate({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: 'loading' });
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    return onAuthStateChanged(auth, (user) => {
      if (!user) {
        setState((prev) => (prev.status === 'signedOut' ? prev : { status: 'signedOut' }));
        return;
      }
      if (isAllowed(user)) {
        setState({ status: 'allowed', user });
        return;
      }
      setState({ status: 'signedOut', deniedEmail: user.email ?? '(未提供 email)' });
      signOut(auth).catch((error: unknown) => console.error('登出失敗:', error));
    });
  }, []);

  const handleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (error: unknown) {
      const code = (error as { code?: string }).code;
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        console.error('Google 登入失敗:', error);
        setState({ status: 'signedOut', error: '登入失敗，請再試一次。' });
      }
    } finally {
      setSigningIn(false);
    }
  };

  if (state.status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 text-gray-500">
        載入中…
      </div>
    );
  }

  if (state.status === 'allowed') {
    return (
      <>
        <div className="bg-gray-900 text-gray-200 text-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-end gap-3">
            <span>{state.user.email}</span>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="px-3 py-1 rounded-md bg-white/10 hover:bg-white/20 active:scale-[0.97] transition"
            >
              登出
            </button>
          </div>
        </div>
        {children}
      </>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-lg p-8 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Claude Monitor</h1>
        <p className="mt-2 text-sm text-gray-500">請用 Google 帳號登入</p>

        {state.deniedEmail && (
          <p role="alert" className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            無權限：{state.deniedEmail} 不能使用這個儀表板，已登出。
          </p>
        )}
        {state.error && (
          <p role="alert" className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {state.error}
          </p>
        )}

        <button
          type="button"
          onClick={handleSignIn}
          disabled={signingIn}
          className="mt-6 w-full rounded-lg bg-primary-600 px-4 py-3 font-medium text-white hover:bg-primary-700 active:scale-[0.97] transition disabled:opacity-60"
        >
          {signingIn ? '登入中…' : '使用 Google 登入'}
        </button>
      </div>
    </div>
  );
}
