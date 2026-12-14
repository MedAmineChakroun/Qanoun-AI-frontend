import {
  IconBriefcase,
  IconCurrencyDollar,
  IconEPassport,
  IconFileInvoice,
  IconGavel,
  IconHeartBroken,
  IconHome,
  IconTie,
} from '@tabler/icons-react';
import React from 'react';

// Les textes des questions sont dans src/libs/i18n/locales (chat.samples.<id>), en français et en arabe.
export const questionSamples = [
  {
    id: 0,
    icon: <IconGavel className="text-red-300" />,
  },
  {
    id: 1,
    icon: <IconHeartBroken className="text-cyan-300" />,
  },
  {
    id: 2,
    icon: <IconBriefcase className="text-green-700" />,
  },
  {
    id: 3,
    icon: <IconHome className="text-blue-300" />,
  },
  {
    id: 4,
    icon: <IconFileInvoice className="text-purple-400" />,
  },
  {
    id: 5,
    icon: <IconTie className="text-orange-300" />,
  },
  {
    id: 6,
    icon: <IconEPassport className="text-yellow-400" />,
  },
  {
    id: 7,
    icon: <IconCurrencyDollar className="text-violet-500" />,
  },
];
