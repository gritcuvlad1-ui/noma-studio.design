import { createContext, useContext, type ReactNode } from 'react';
import { projects as staticProjects, type Project } from '../data/projects';

/* Portofoliul vine DOAR din `src/data/projects.ts` (2026-11-17). Înainte, contextul încerca să citească și din Supabase
   (admin), dar baza era oprită, deci site-ul cădea oricum pe datele statice. Admin-ul și citirea din DB au fost scoase
   (arhivă: ~/tools/arhiva-noma/admin-2026-11-17). Forma hook-ului a rămas aceeași, ca paginile să nu se schimbe. */

interface PortfolioContextValue {
  projects: Project[];
  loading: boolean;
  /** mereu false: datele sunt cele statice (ordinea inversă a listei, ca până acum) */
  fromDb: boolean;
}

const value: PortfolioContextValue = { projects: staticProjects, loading: false, fromDb: false };

const PortfolioContext = createContext<PortfolioContextValue>(value);

export const usePortfolio = () => useContext(PortfolioContext);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}
