import React from 'react';

/**
 * Skeleton row component representing an entry in the FIDS table
 */
export const FidsRowSkeleton = () => (
  <tr className="border-b border-aviation-border/60 animate-pulse">
    <td className="px-4 py-4"><div className="h-6 w-20 bg-aviation-border rounded"></div></td>
    <td className="px-4 py-4"><div className="h-4 w-16 bg-aviation-border rounded"></div></td>
    <td className="px-4 py-4">
      <div className="h-4 w-28 bg-aviation-border rounded mb-1"></div>
      <div className="h-3 w-16 bg-aviation-border/40 rounded"></div>
    </td>
    <td className="px-4 py-4">
      <div className="h-4 w-12 bg-aviation-border rounded mb-1 font-technical"></div>
      <div className="h-3 w-20 bg-aviation-border/40 rounded"></div>
    </td>
    <td className="px-4 py-4">
      <div className="h-4 w-12 bg-aviation-border rounded mb-1 font-technical"></div>
      <div className="h-3 w-20 bg-aviation-border/40 rounded"></div>
    </td>
    <td className="px-4 py-4"><div className="h-4 w-14 bg-aviation-border rounded font-technical"></div></td>
    <td className="px-4 py-4"><div className="h-4 w-10 bg-aviation-border rounded font-technical"></div></td>
    <td className="px-4 py-4"><div className="h-4 w-8 bg-aviation-border rounded font-technical"></div></td>
    <td className="px-4 py-4 text-right"><div className="h-8 w-20 bg-aviation-border rounded inline-block"></div></td>
  </tr>
);

/**
 * Full FIDS table skeleton container
 */
export const FidsTableSkeleton = ({ rowsCount = 6 }) => (
  <div className="w-full overflow-x-auto border border-aviation-border rounded-lg bg-aviation-card/25">
    <table className="w-full text-left border-collapse">
      <thead>
        <tr className="border-b border-aviation-border bg-aviation-card/50 text-[10px] tracking-wider text-aviation-muted font-technical">
          <th className="px-4 py-3">STATUS</th>
          <th className="px-4 py-3">FLIGHT</th>
          <th className="px-4 py-3">AIRLINE</th>
          <th className="px-4 py-3">ORIGIN</th>
          <th className="px-4 py-3">DESTINATION</th>
          <th className="px-4 py-3">DEP TIME</th>
          <th className="px-4 py-3">TERM</th>
          <th className="px-4 py-3">GATE</th>
          <th className="px-4 py-3 text-right">ACTION</th>
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rowsCount }).map((_, idx) => (
          <FidsRowSkeleton key={idx} />
        ))}
      </tbody>
    </table>
  </div>
);

/**
 * Skeleton card for the Airport Directory
 */
export const AirportCardSkeleton = () => (
  <div className="bg-aviation-card border border-aviation-border rounded-lg p-5 animate-pulse">
    <div className="flex justify-between items-start mb-4">
      <div>
        <div className="h-5 w-40 bg-aviation-border rounded mb-2"></div>
        <div className="h-3.5 w-20 bg-aviation-border/40 rounded"></div>
      </div>
      <div className="h-6 w-12 bg-aviation-border rounded"></div>
    </div>
    <div className="grid grid-cols-2 gap-4 border-y border-aviation-border/60 py-3 mb-4">
      <div>
        <div className="h-3 w-16 bg-aviation-border/30 rounded mb-1"></div>
        <div className="h-4 w-12 bg-aviation-border rounded"></div>
      </div>
      <div>
        <div className="h-3 w-16 bg-aviation-border/30 rounded mb-1"></div>
        <div className="h-4 w-12 bg-aviation-border rounded"></div>
      </div>
    </div>
    <div className="h-9 w-full bg-aviation-border rounded"></div>
  </div>
);

/**
 * Airport grid skeleton container
 */
export const AirportGridSkeleton = ({ count = 4 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
    {Array.from({ length: count }).map((_, idx) => (
      <AirportCardSkeleton key={idx} />
    ))}
  </div>
);

/**
 * Skeleton for the Detailed Flight view
 */
export const FlightDetailSkeleton = () => (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-pulse">
    <div className="lg:col-span-2 space-y-6">
      <div className="bg-aviation-card border border-aviation-border rounded-lg p-6">
        <div className="h-8 w-48 bg-aviation-border rounded mb-4"></div>
        <div className="h-3.5 w-72 bg-aviation-border/40 rounded mb-6"></div>
        <div className="flex gap-4 items-center justify-between py-6 border-y border-aviation-border/60">
          <div>
            <div className="h-5 w-20 bg-aviation-border rounded mb-1"></div>
            <div className="h-8 w-24 bg-aviation-border rounded"></div>
          </div>
          <div className="h-10 w-10 bg-aviation-border rounded-full"></div>
          <div className="text-right">
            <div className="h-5 w-20 bg-aviation-border rounded mb-1 ml-auto"></div>
            <div className="h-8 w-24 bg-aviation-border rounded"></div>
          </div>
        </div>
      </div>
      <div className="h-80 bg-aviation-card border border-aviation-border rounded-lg"></div>
    </div>
    <div className="space-y-6">
      <div className="bg-aviation-card border border-aviation-border rounded-lg p-6 h-96"></div>
    </div>
  </div>
);
