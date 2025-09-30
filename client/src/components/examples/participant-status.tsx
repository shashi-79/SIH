import { ParticipantStatus } from '../participant-status';

export default function ParticipantStatusExample() {
  // TODO: remove mock functionality
  const mockParticipants = [
    {
      address: "0x742d35Cc6635C0532925a3b8D44b1c8f7D3e8CF1",
      role: "AUTH1",
      peerId: "12D3KooWGRUhZTFT9x5vNmBhqQfTm7XfvYt7jVJ9KkgXcG7zQ1z2",
      isOnline: true,
      lastSeen: "now",
      capabilities: ["register", "verify"]
    },
    {
      address: "0x123456789abcdef123456789abcdef123456789a",
      role: "AUTH2",
      peerId: "12D3KooWHpPQmKk8K5Q2M5nYbNz4j8G3vH7bX9p2M4N6F8Y3Z1q",
      isOnline: true,
      lastSeen: "now",
      capabilities: ["verify", "issue"]
    },
    {
      address: "0x987654321abcdef987654321abcdef987654321b",
      role: "USER",
      peerId: undefined,
      isOnline: false,
      lastSeen: "2 hours ago",
      capabilities: ["submit"]
    }
  ];

  return (
    <ParticipantStatus 
      participants={mockParticipants}
      onConnect={(peerId) => console.log('Connecting to peer:', peerId)}
    />
  );
}