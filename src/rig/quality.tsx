import React, {createContext, useContext} from 'react';

export type Quality = 'default' | 'flat';

const Ctx = createContext<Quality>('default');
export const QualityProvider: React.FC<{value?: Quality; children: React.ReactNode}> = ({value = 'default', children}) => (
  <Ctx.Provider value={value}>{children}</Ctx.Provider>
);
export const useQuality = () => useContext(Ctx);
