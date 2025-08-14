import PricesCard from './components/PricesCard';
import SatsConverter from './components/SatsConverter';

export default function ConversorPage() {
  return (
    <div className="flex flex-col gap-4 p-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">Conversor</h1>
        <p className="text-sm text-muted-foreground">Converta seus sats para USD e BTC.</p>
      </div>
      <PricesCard />
      <SatsConverter />
    </div>
  );
}
