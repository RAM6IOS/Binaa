import React from 'react';
import type {
  ActivityStatus,
  AttachementStatus,
  EquipmentItem,
  ProjectStatus,
  ReportStatus,
  SituationStatus,
} from '../types';

export const StatusLabel: React.FC<{
  status:
    | ProjectStatus
    | ActivityStatus
    | ReportStatus
    | AttachementStatus
    | SituationStatus
    | EquipmentItem['status'];
}> = ({ status }) => {
  let cls = 'bg-surface-container-high text-on-surface';

  if (status === 'مكتمل' || status === 'معتمد' || status === 'معتمد ميدانياً' || status === 'مصادق عليها' || status === 'نشط في الورشة') {
    cls = 'bg-success-container text-on-success-container';
  } else if (status === 'متأخر') {
    cls = 'bg-accent-container text-on-accent-container border border-accent';
  } else if (status === 'ملاحظات' || status === 'مقدمة للمراجعة' || status === 'في الصيانة') {
    cls = 'bg-accent-container text-on-accent-container';
  } else if (status === 'نشط' || status === 'قيد التنفيذ' || status === 'قيد المراجعة' || status === 'في التوريد') {
    cls = 'bg-secondary-container text-on-secondary-container';
  }

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-sm font-label text-[12px] font-medium whitespace-nowrap shrink-0 ${cls}`}
    >
      {status}
    </span>
  );
};
