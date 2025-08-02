# TicketHund

[![License: CC BY-NC 4.0](https://img.shields.io/badge/License-CC%20BY--NC%204.0-lightgrey.svg)](https://creativecommons.org/licenses/by-nc/4.0/)
[![Node.js](https://img.shields.io/badge/Node.js-16+-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-4.0+-blue.svg)](https://www.typescriptlang.org/)
[![Kubernetes](https://img.shields.io/badge/Kubernetes-ready-blue.svg)](https://kubernetes.io/)

A modern, scalable ticket marketplace built with microservices architecture. TicketHund allows users to buy and sell tickets with payment processing and real-time order management.

**This is a course project that I adapted for my own learning interests, see [Acknowledgements](#acknowledgements)**

## Features

- **User Authentication** - Secure JWT-based authentication and authorization
- **Ticket Management** - Create, edit, and browse available tickets
- **Order Processing** - Real-time order creation and management
- **Payment Integration** - Secure payments via Stripe
- **Order Expiration** - Automatic order expiration handling
- **Event-Driven Architecture** - Microservices communicate via NATS Streaming
- **Real-time Updates** - Live updates across all services

## Architecture

```text
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                                  TicketHund Architecture                            │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────┐
│   Web Browser   │ ──── HTTP ────┐
│ (tickethund.dev)│               │
└─────────────────┘               │
                                  │
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                           Kubernetes Cluster (minikube)                             │
│                                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────────────┐    │
│  │                     NGINX Ingress Controller                                │    │
│  │                    (Load Balancer + Routing)                                │    │
│  │                           Port: 80                                          │    │
│  │                                                                             │    │
│  │  Routes:                                                                    │    │
│  │  • /api/users/*     → Auth Service                                          │    │
│  │  • /api/tickets/*   → Tickets Service                                       │    │
│  │  • /api/orders/*    → Orders Service                                        │    │
│  │  • /api/payments/*  → Payments Service                                      │    │
│  │  • /*               → Client (Next.js)                                      │    │
│  └─────────────────────────────────────────────────────────────────────────────┘    │
│                                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────────────┐    │
│  │                           Frontend Layer                                    │    │
│  │  ┌─────────────────┐                                                        │    │
│  │  │   Client App    │                                                        │    │
│  │  │   (Next.js)     │                                                        │    │
│  │  │   Port: 3000    │                                                        │    │
│  │  └─────────────────┘                                                        │    │
│  └─────────────────────────────────────────────────────────────────────────────┘    │
│                                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────────────┐    │
│  │                        Microservices Layer                                  │    │
│  │                                                                             │    │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │    │
│  │  │    Auth     │  │   Tickets   │  │   Orders    │  │  Payments   │         │    │
│  │  │   Service   │  │   Service   │  │   Service   │  │   Service   │         │    │
│  │  │  Port: 3000 │  │  Port: 3000 │  │  Port: 3000 │  │  Port: 3000 │         │    │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘         │    │
│  │                                                                             │    │
│  │                         ┌─────────────┐                                     │    │
│  │                         │ Expiration  │                                     │    │
│  │                         │   Service   │                                     │    │
│  │                         │  Port: 3000 │                                     │    │
│  │                         └─────────────┘                                     │    │
│  └─────────────────────────────────────────────────────────────────────────────┘    │
│                                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────────────┐    │
│  │                        Event Streaming Layer                                │    │
│  │                                                                             │    │
│  │               ┌─────────────────────────────────────┐                       │    │
│  │               │        NATS Streaming               │                       │    │
│  │               │         Port: 4222                  │                       │    │
│  │               │                                     │                       │    │
│  │               │  Events:                            │                       │    │
│  │               │  • OrderCreated                     │                       │    │
│  │               │  • OrderCancelled                   │                       │    │
│  │               │  • TicketCreated                    │                       │    │
│  │               │  • TicketUpdated                    │                       │    │
│  │               │  • PaymentCreated                   │                       │    │
│  │               │  • ExpirationComplete               │                       │    │
│  │               └─────────────────────────────────────┘                       │    │
│  └─────────────────────────────────────────────────────────────────────────────┘    │
│                                                                                     │
│  ┌─────────────────────────────────────────────────────────────────────────────┐    │
│  │                         Database Layer                                      │    │
│  │                                                                             │    │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │    │
│  │  │   Auth      │  │   Tickets   │  │   Orders    │  │  Payments   │         │    │
│  │  │  MongoDB    │  │   MongoDB   │  │   MongoDB   │  │   MongoDB   │         │    │
│  │  │ Port: 27017 │  │ Port: 27017 │  │ Port: 27017 │  │ Port: 27017 │         │    │
│  │  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘         │    │
│  │                                                                             │    │
│  │                         ┌─────────────┐                                     │    │
│  │                         │    Redis    │                                     │    │
│  │                         │ (Job Queue) │                                     │    │
│  │                         │ Port: 6379  │                                     │    │
│  │                         └─────────────┘                                     │    │
│  └─────────────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              External Services                                      │
│                                                                                     │
│  ┌─────────────────┐                                                                │
│  │  Stripe API     │ ──── HTTPS ──── Payments Service                               │
│  │ (Payment Proc.) │                                                                │
│  └─────────────────┘                                                                │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

The application consists of:

- **Frontend**: Next.js client application
- **Microservices**:
  - `auth`: User authentication and authorization
  - `tickets`: Ticket creation and management
  - `orders`: Order processing and management
  - `payments`: Payment processing with Stripe
  - `expiration`: Order expiration handling
- **Infrastructure**:
  - MongoDB instances for data persistence
  - Redis for caching and job queues
  - NATS Streaming for inter-service communication
  - NGINX Ingress for request routing

## Built With

### Core Technologies

- **[Node.js](https://nodejs.org/)** - JavaScript runtime
- **[TypeScript](https://www.typescriptlang.org/)** - Type-safe JavaScript
- **[Express.js](https://expressjs.com/)** - Web framework for Node.js
- **[Next.js](https://nextjs.org/)** - React framework for production

### Database & Storage

- **[MongoDB](https://mongodb.com/)** - Document database
- **[Mongoose](https://www.npmjs.com/package/mongoose)** - MongoDB ODM
- **[Redis](https://redis.io/)** - In-memory data structure store

### Infrastructure & DevOps

- **[Docker](https://www.docker.com/)** - Containerization
- **[Kubernetes](https://kubernetes.io/)** - Container orchestration
- **[Skaffold](https://skaffold.dev/)** - Kubernetes development workflow
- **[NGINX](https://nginx.org/)** - Reverse proxy and load balancer

### Communication & Events

- **[NATS Streaming](https://docs.nats.io/nats-streaming-concepts/intro)** - Event streaming platform

### Security & Payments

- **[JWT](https://www.npmjs.com/package/jsonwebtoken)** - JSON Web Tokens for authentication
- **[bcryptjs](https://www.npmjs.com/package/bcryptjs)** - Password hashing
- **[Stripe](https://stripe.com/)** - Payment processing

### Development Tools

- **[Jest](https://jestjs.io/)** - Testing framework
- **[Supertest](https://www.npmjs.com/package/supertest)** - HTTP testing
- **[ESLint](https://eslint.org/)** - Code linting
- **[Axios](https://www.npmjs.com/package/axios)** - HTTP client

## Table of Contents

- [Features](#features)
- [Architecture](#architecture)
- [Built With](#built-with)
- [Quick Start](#quick-start)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Contributing](#contributing)
- [License](#license)
- [Acknowledgements](#acknowledgements)

## Quick Start

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop)
- [minikube](https://minikube.sigs.k8s.io/docs/start/) or `brew install minikube`
- [Skaffold](https://skaffold.dev/docs/install/)

### Development Setup

```bash
# 1. Start minikube cluster
minikube start -p tickethund --driver=docker --cpus=4 --memory=6144
minikube addons enable ingress -p tickethund

# 2. Start tunnel (keep running)
minikube tunnel -p tickethund

# 3. Create secrets
kubectl create secret generic jwt-secret --from-literal=JWT_KEY=your-jwt-secret-key
kubectl create secret generic stripe-secret --from-literal=STRIPE_KEY=your-stripe-secret-key

# 4. Configure hosts
echo "127.0.0.1 tickethund.dev" | sudo tee -a /etc/hosts

# 5. Start development
skaffold dev --profile dev
```

### Production Deployment

```bash
kubectl config use-context <PRODUCTION-CONTEXT>
skaffold run --profile production
```

## API Documentation

| Service | Endpoint | Description |
|---------|----------|-------------|
| **Auth** | `POST /api/users/signup` | Create account |
|  | `POST /api/users/signin` | Sign in |
|  | `POST /api/users/signout` | Sign out |
|  | `GET /api/users/currentuser` | Get current user |
| **Tickets** | `GET /api/tickets` | List tickets |
|  | `POST /api/tickets` | Create ticket |
|  | `GET /api/tickets/:id` | Get ticket |
|  | `PUT /api/tickets/:id` | Update ticket |
| **Orders** | `GET /api/orders` | List orders |
|  | `POST /api/orders` | Create order |
|  | `GET /api/orders/:id` | Get order |
|  | `DELETE /api/orders/:id` | Cancel order |
| **Payments** | `POST /api/payments` | Process payment |

## Testing

```bash
# Run tests for a service
cd <SERVICE-DIRECTORY> && npm test
```

## Troubleshooting

#### NATS Connection Issues

If services can't connect to NATS, restart the dependent services:

```bash
kubectl delete pod -l app=tickets
kubectl delete pod -l app=orders
kubectl delete pod -l app=payments
kubectl delete pod -l app=expiration
```

#### Port Conflicts

If you encounter port conflicts, ensure no other applications are using ports 80, 4222, or 27017-27020.

#### Clean Restart

```bash
# Stop Skaffold (Ctrl+C)
# Then clean up resources
kubectl delete all --all
# Restart with skaffold dev
```

## License

This project is licensed under the Creative Commons License - see the [LICENSE](LICENSE) file for details.

## Acknowledgements

- [Stephen Grider](https://github.com/StephenGrider) - Original course instructor
