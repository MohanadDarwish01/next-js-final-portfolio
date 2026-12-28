'use client';

import { createContext, useCallback, useContext, useState } from 'react';
import { createNavigationGuardController } from '../projects/builder/blockMutations';

const NavigationGuardContext = createContext({
  registerGuard: () => () => {},
  confirmNavigation: () => true,
});

export function NavigationGuardProvider({ children }) {
  const [controller] = useState(() => createNavigationGuardController());

  const registerGuard = useCallback(
    (fn) => controller.register(fn),
    [controller]
  );

  const confirmNavigation = useCallback(
    (event, targetHref = null, currentPathname = null) =>
      controller.confirm(event, targetHref, currentPathname),
    [controller]
  );

  return (
    <NavigationGuardContext.Provider value={{ registerGuard, confirmNavigation }}>
      {children}
    </NavigationGuardContext.Provider>
  );
}

export function useNavigationGuard() {
  return useContext(NavigationGuardContext);
}
