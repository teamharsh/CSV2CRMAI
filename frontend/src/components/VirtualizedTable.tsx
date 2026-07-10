"use client";

import React, { useState, useRef, useEffect, UIEvent, ReactNode } from "react";

interface VirtualizedTableProps<T> {
  items: T[];
  headers: ReactNode[];
  rowHeight?: number;
  viewportHeight?: number;
  id?: string;
  renderRow: (item: T, index: number) => ReactNode;
}

export default function VirtualizedTable<T>({
  items,
  headers,
  rowHeight = 44,
  viewportHeight = 420,
  id,
  renderRow,
}: VirtualizedTableProps<T>) {
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const totalRows = items.length;
  const buffer = 5;

  const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - buffer);
  const endIndex = Math.min(totalRows, Math.ceil((scrollTop + viewportHeight) / rowHeight) + buffer);

  const topPadding = startIndex * rowHeight;
  const bottomPadding = (totalRows - endIndex) * rowHeight;
  const visibleItems = items.slice(startIndex, endIndex);

  const handleScroll = (e: UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
      setScrollTop(0);
    }
  }, [items]);

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      style={{
        maxHeight: `${viewportHeight}px`,
        overflowY: "auto",
        overflowX: "auto",
        WebkitOverflowScrolling: "touch",
      }}
    >
      <table
        id={id}
        className="w-full text-sm border-collapse"
      >
        <thead className="sticky top-0 z-10 bg-muted/80 backdrop-blur-sm">
          <tr>
            {headers}
          </tr>
        </thead>
        <tbody>
          {topPadding > 0 && (
            <tr>
              <td colSpan={headers.length} style={{ height: `${topPadding}px`, padding: 0, border: "none" }} />
            </tr>
          )}

          {visibleItems.map((item, index) => {
            const actualIndex = startIndex + index;
            const row = renderRow(item, actualIndex) as React.ReactElement<React.HTMLAttributes<HTMLTableRowElement>>;
            // Inject consistent row styling
            return React.cloneElement(row, {
              className: `border-b last:border-0 hover:bg-muted/40 transition-colors ${row.props?.className ?? ""}`,
            });
          })}

          {bottomPadding > 0 && (
            <tr>
              <td colSpan={headers.length} style={{ height: `${bottomPadding}px`, padding: 0, border: "none" }} />
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
