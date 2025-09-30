import { CreditCard } from '../credit-card';

export default function CreditCardExample() {
  return (
    <div className="grid gap-4 max-w-sm">
      <CreditCard
        tokenId="CC001"
        areaId="001"
        type="CC"
        issueYear={2024}
        expiryDate="2034-12-31"
        owner="0x742d35Cc6635C0532925a3b8D44b1c8f7D3e8CF1"
        onTransfer={() => console.log('Transfer credit')}
        onView={() => console.log('View credit details')}
      />
      <CreditCard
        tokenId="GC002"
        areaId="002"
        type="GC"
        issueYear={2023}
        expiryDate="2025-12-31"
        owner="0x123456789abcdef123456789abcdef123456789a"
        isExpired={true}
      />
    </div>
  );
}