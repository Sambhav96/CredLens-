import { 
  Clock, CheckCircle2, XCircle, AlertTriangle, 
  HelpCircle, RefreshCw, Activity, AlertOctagon 
} from 'lucide-react';

export const SCORE_TIERS = [
  { label: 'Poor', min: 300, max: 579, color: '#EF4444' },
  { label: 'Fair', min: 580, max: 669, color: '#F59E0B' },
  { label: 'Good', min: 670, max: 739, color: '#F59E0B' },
  { label: 'Very Good', min: 740, max: 799, color: '#10B981' },
  { label: 'Excellent', min: 800, max: 900, color: '#10B981' },
];

export const RISK_TIER_CONFIG = {
  low: {
    label: 'Low Risk',
    bgColor: 'bg-cs-green/10',
    textColor: 'text-cs-green-light',
    borderColor: 'border-cs-green/20'
  },
  medium: {
    label: 'Medium Risk',
    bgColor: 'bg-cs-amber/10',
    textColor: 'text-cs-amber',
    borderColor: 'border-cs-amber/20'
  },
  high: {
    label: 'High Risk',
    bgColor: 'bg-cs-red/10',
    textColor: 'text-cs-red',
    borderColor: 'border-cs-red/20'
  }
};

export const STATUS_CONFIG = {
  pending: {
    label: 'Pending',
    icon: Clock,
    bgColor: 'bg-cs-surface-mid',
    textColor: 'text-cs-text-secondary',
    borderColor: 'border-cs-border'
  },
  approved: {
    label: 'Approved',
    icon: CheckCircle2,
    bgColor: 'bg-cs-green/10',
    textColor: 'text-cs-green-light',
    borderColor: 'border-cs-green/20'
  },
  rejected: {
    label: 'Rejected',
    icon: XCircle,
    bgColor: 'bg-cs-red/10',
    textColor: 'text-cs-red',
    borderColor: 'border-cs-red/20'
  },
  flagged: {
    label: 'Flagged',
    icon: AlertOctagon,
    bgColor: 'bg-cs-pink/10',
    textColor: 'text-cs-pink',
    borderColor: 'border-cs-pink/20'
  },
  requires_info: {
    label: 'Requires Info',
    icon: HelpCircle,
    bgColor: 'bg-cs-amber/10',
    textColor: 'text-cs-amber',
    borderColor: 'border-cs-amber/20'
  },
  processing: {
    label: 'Processing',
    icon: RefreshCw,
    bgColor: 'bg-cs-cyan/10',
    textColor: 'text-cs-cyan-light',
    borderColor: 'border-cs-cyan/20'
  },
  active: {
    label: 'Active',
    icon: Activity,
    bgColor: 'bg-cs-violet/10',
    textColor: 'text-cs-violet-light',
    borderColor: 'border-cs-violet/20'
  },
  failed: {
    label: 'Failed',
    icon: AlertTriangle,
    bgColor: 'bg-cs-red/10',
    textColor: 'text-cs-red',
    borderColor: 'border-cs-red/20'
  }
};

export const EMPLOYMENT_TYPES = [
  'Full-time Employee',
  'Part-time Employee',
  'Self-employed',
  'Freelancer / Gig Worker',
  'Business Owner',
  'Unemployed',
  'Student',
  'Retired'
];

export const FEATURE_NAMES: Record<string, string> = {
  income_consistency: 'Income Consistency',
  utility_payments: 'Utility Payment History',
  digital_footprint: 'Digital Footprint Strength',
  gig_platform_rating: 'Gig Platform Rating',
  transaction_volume: 'Transaction Volume',
  savings_rate: 'Savings Rate',
  rent_payment_history: 'Rent Payment History',
  micro_loan_history: 'Micro-loan Repayment'
};

export const CHART_COLORS = [
  '#06B6D4', // cs-cyan
  '#7C3AED', // cs-violet
  '#10B981', // cs-green
  '#F59E0B', // cs-amber
  '#EC4899'  // cs-pink
];
