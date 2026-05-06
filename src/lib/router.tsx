import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

interface RouterState {
  path: string;
  params: Record<string, string>;
}

interface RouterContextType {
  path: string;
  params: Record<string, string>;
  navigate: (path: string) => void;
}

const RouterContext = createContext<RouterContextType | undefined>(undefined);

export function RouterProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<RouterState>(() => {
    const path = window.location.pathname || '/';
    return { path, params: parseParams(path) };
  });

  const navigate = useCallback((newPath: string) => {
    window.history.pushState({}, '', newPath);
    setState({ path: newPath, params: parseParams(newPath) });
  }, []);

  return (
    <RouterContext.Provider value={{ ...state, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const context = useContext(RouterContext);
  if (!context) throw new Error('useRouter must be used within RouterProvider');
  return context;
}

function parseParams(path: string): Record<string, string> {
  const params: Record<string, string> = {};
  if (path.startsWith('/company/')) {
    params.inn = path.replace('/company/', '');
  }
  return params;
}

export function Route({ pattern, component: Component }: { pattern: string; component: React.ComponentType }) {
  const { path } = useRouter();
  const match = matchRoute(pattern, path);
  if (!match) return null;
  return <Component />;
}

function matchRoute(pattern: string, path: string): boolean {
  if (pattern === path) return true;
  const patternParts = pattern.split('/');
  const pathParts = path.split('/');
  if (patternParts.length !== pathParts.length) return false;
  return patternParts.every((part, i) => part.startsWith(':') || part === pathParts[i]);
}
