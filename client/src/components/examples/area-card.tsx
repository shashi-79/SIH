import { AreaCard } from '../area-card';

export default function AreaCardExample() {
  return (
    <div className="grid gap-4 max-w-sm">
      <AreaCard
        areaId="001"
        location="Amazon Rainforest, Brazil"
        size={1250}
        status="verified"
        registrar="0x123...abc"
        verifier="0x456...def"
        registrationDate="2024-01-15"
        maxSupply={25000}
        onViewDetails={() => console.log('View area details')}
      />
      <AreaCard
        areaId="002"
        location="Pacific Northwest, USA"
        size={850}
        status="pending"
        registrar="0x789...ghi"
        registrationDate="2024-02-20"
      />
    </div>
  );
}