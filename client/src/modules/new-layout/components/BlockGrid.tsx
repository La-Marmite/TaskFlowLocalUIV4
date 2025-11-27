import { ReactNode } from "react";

interface BlockGridProps {
  children: ReactNode;
  columns?: 1 | 2 | 3;
}

export function BlockGrid({ children, columns = 2 }: BlockGridProps) {
  const gridClass = 
    columns === 3 ? 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3' :
    columns === 2 ? 'grid-cols-1 md:grid-cols-2' :
    'grid-cols-1';

  return (
    <div className={`grid gap-2 sm:gap-4 p-2 sm:p-4 ${gridClass}`}>
      {children}
    </div>
  );
}
