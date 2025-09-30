# Decentralized Carbon Credit System

## Overview

This is a decentralized carbon credit system built on blockchain technology with a hybrid architecture. The system enables land owners to register carbon areas, authorities to verify claims through AI-powered consensus, and participants to trade carbon credits. The application uses blockchain as the single source of truth for anchoring registrations, verifications, and credit issuances, while maintaining off-chain data storage through IPFS and P2P networks for scalability and sovereignty.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite for build tooling
- **UI Framework**: Shadcn/ui components with Radix UI primitives and Tailwind CSS
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for client-side routing
- **Theme System**: Dark/light mode toggle with CSS custom properties
- **Role-based Interfaces**: Separate UI flows for users (land owners) and authorities (verifiers)

### Backend Architecture
- **Runtime**: Node.js with Express server
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **API Design**: RESTful endpoints with JSON responses
- **Session Management**: Express sessions with PostgreSQL store
- **Validation**: Zod schemas for runtime type validation

### Data Storage Solutions
- **On-chain**: Blockchain stores only hashes, CIDs, and minimal metadata as anchors
- **Off-chain**: IPFS for distributed file storage of full payloads and documents
- **Database**: PostgreSQL for local indexing, caching, and query optimization
- **P2P Layer**: OrbitDB over IPFS/libp2p for decentralized state sharing between participants

### Authentication and Authorization
- **Wallet Integration**: MetaMask connection for blockchain identity
- **Role-based Access**: Six role types (USER, AUTH0-AUTH4, MANAGER) with different permissions
- **Ethereum Addresses**: Used as primary identity mechanism
- **Public Key Cryptography**: For signing transactions and verifying participant announcements

### Blockchain Integration
- **Smart Contracts**: Registry, Manager, and CreditToken contracts for core operations
- **Event System**: On-chain events for state changes (RequestSubmitted, AreaRegistered, AreaVerified, CreditIssued)
- **Multi-signature**: Governance operations require multi-sig consensus
- **Token Standard**: ERC-721 compatible carbon credits with metadata

### P2P Network Architecture
- **IPFS Integration**: Each participant runs local IPFS node for content addressing
- **Peer Discovery**: Participants announce connection metadata on-chain
- **Heartbeat System**: Real-time connection monitoring and health checks
- **Capability Negotiation**: Role-based service discovery and endpoint routing

### Verification Workflow
- **Multi-stage Process**: Initial review → Registration → AI verification → Credit issuance
- **Authority Consensus**: AUTH2 operators reach off-chain consensus before on-chain anchoring
- **AI/ML Integration**: Dummy implementation for prototype with modular architecture for real AI
- **Document Verification**: IPFS hash verification against on-chain anchors

## External Dependencies

### Database Services
- **Neon Database**: PostgreSQL hosting with serverless scaling
- **Connection Pooling**: Built-in connection management for production deployment

### Blockchain Infrastructure
- **Ethereum Network**: Primary blockchain for smart contract deployment
- **MetaMask**: Web3 wallet integration for user authentication and transaction signing
- **Web3 Libraries**: Standard Ethereum tooling for blockchain interactions

### IPFS and P2P
- **IPFS Protocol**: Distributed file system for off-chain data storage
- **libp2p**: Peer-to-peer networking stack for direct participant communication
- **OrbitDB**: Distributed database over IPFS for shared state management

### UI and Design System
- **Radix UI**: Headless component primitives for accessibility and behavior
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide React**: Icon library with consistent visual language
- **Google Fonts**: Inter for UI text, JetBrains Mono for technical data

### Development and Build Tools
- **TypeScript**: Type safety across frontend and backend
- **Vite**: Fast development server and optimized production builds
- **Drizzle Kit**: Database migration and schema management
- **ESBuild**: Fast JavaScript bundling for server-side code

### Third-party Services
- **TanStack Query**: Server state management with caching and synchronization
- **React Hook Form**: Form handling with validation
- **Date-fns**: Date manipulation and formatting utilities
- **Class Variance Authority**: Type-safe CSS class composition