import React from 'react';
import { PlaneTakeoff, PlaneLanding, Clock, AlertTriangle, Ban, Bell } from 'lucide-react';

/**
 * Accessible status badge for flight states.
 * Uses soft semantic colors, subtle borders, and distinct icons to ensure premium design and readability.
 */
export const FlightStatusBadge = ({ status }) => {
  const getBadgeStyle = () => {
    switch (status?.toLowerCase()) {
      case 'active':
      case 'en_route':
      case 'en-route':
        return {
          bgClass: 'bg-green-500/[0.04] text-green-600 border-green-500/[0.12]',
          label: 'EN ROUTE',
          icon: <PlaneTakeoff size={11} className="transform -rotate-12" />
        };
      case 'landed':
      case 'arrived':
        return {
          bgClass: 'bg-blue-500/[0.04] text-blue-600 border-blue-500/[0.12]',
          label: 'ARRIVED',
          icon: <PlaneLanding size={11} className="transform rotate-12" />
        };
      case 'cancelled':
        return {
          bgClass: 'bg-red-500/[0.04] text-red-600 border-red-500/[0.12]',
          label: 'CANCELLED',
          icon: <Ban size={10} />
        };
      case 'boarding':
        return {
          bgClass: 'bg-amber-500/[0.04] text-amber-600 border-amber-500/[0.12]',
          label: 'BOARDING',
          icon: <Bell size={10} className="animate-pulse" />
        };
      case 'gate_closed':
      case 'gate-closed':
        return {
          bgClass: 'bg-slate-500/[0.04] text-slate-600 border-slate-500/[0.12]',
          label: 'GATE CLOSED',
          icon: <AlertTriangle size={10} />
        };
      case 'check_in':
      case 'check-in':
        return {
          bgClass: 'bg-cyan-500/[0.04] text-cyan-600 border-cyan-500/[0.12]',
          label: 'CHECK-IN',
          icon: <Clock size={10} />
        };
      case 'scheduled':
      default:
        return {
          bgClass: 'bg-slate-400/[0.04] text-slate-500 border-slate-400/[0.12]',
          label: 'SCHEDULED',
          icon: <Clock size={10} />
        };
    }
  };

  const { bgClass, label, icon } = getBadgeStyle();

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-sans font-semibold tracking-wider border select-none ${bgClass}`}
      aria-label={`Flight Status: ${label}`}
    >
      {icon}
      {label}
    </span>
  );
};

