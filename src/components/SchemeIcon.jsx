import { memo } from 'react';
import {
  GraduationCapIcon,
  HeartPulseIcon,
  HomeIcon,
  RupeeIcon,
  SproutIcon,
  ZapIcon,
  BriefcaseIcon,
  UsersIcon,
  ShieldCheckIcon,
  LandmarkIcon,
} from './Icons';

const CATEGORY_ICON_MAP = {
  Education: GraduationCapIcon,
  Healthcare: HeartPulseIcon,
  Housing: HomeIcon,
  'Financial Aid': RupeeIcon,
  Agriculture: SproutIcon,
  'Essential Services': ZapIcon,
  Employment: BriefcaseIcon,
  'Women & Child': UsersIcon,
  'Senior Citizens': ShieldCheckIcon,
};

const SchemeIcon = memo(function SchemeIcon({ category, size = 18, className = '' }) {
  const IconComponent = CATEGORY_ICON_MAP[category] || LandmarkIcon;
  return <IconComponent size={size} className={className} />;
});

export default SchemeIcon;
