import { IpfsHashVerify } from '../ipfs-hash-verify';

export default function IpfsHashVerifyExample() {
  return (
    <IpfsHashVerify 
      areaId="001"
      onVerify={(result) => console.log('Verification result:', result)}
    />
  );
}