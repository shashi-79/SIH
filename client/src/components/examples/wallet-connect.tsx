import { WalletConnect } from '../wallet-connect';

export default function WalletConnectExample() {
  return (
    <div className="p-4">
      <WalletConnect 
        onConnect={(address, role) => console.log('Connected:', address, role)} 
      />
    </div>
  );
}