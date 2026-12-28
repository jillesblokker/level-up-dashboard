import { redirect } from 'next/navigation';
import { defaultInventoryItems } from '@/app/lib/default-inventory';

export default function TestDefaults() {
  if (process.env.NODE_ENV === 'production') {
    redirect('/');
  }
  return <div>Defaults length: {defaultInventoryItems ? defaultInventoryItems.length : 'UNDEFINED'}</div>;
}
