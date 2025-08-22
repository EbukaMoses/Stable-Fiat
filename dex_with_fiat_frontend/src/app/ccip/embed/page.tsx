'use client';

import '@chainlink/ccip-react-components/dist/style.css';
import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';
import { networkConfig, ccipTheme } from '@/lib/ccip/networkConfig';
import type { NetworkConfig, CCIPTheme } from '@/lib/ccip/networkConfig';

type CCIPWidgetProps = { config: CCIPTheme; networkConfig: NetworkConfig };
const CCIPWidget = dynamic<CCIPWidgetProps>(
  () => import('@chainlink/ccip-react-components').then(m => m.CCIPWidget as unknown as ComponentType<CCIPWidgetProps>),
  { ssr: false }
);

export default function CCIPEmbed() {
  return (
    <div style={{ padding: 8 }}>
      <CCIPWidget config={ccipTheme} networkConfig={networkConfig} />
    </div>
  );
}
