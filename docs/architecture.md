# HoneyChain architecture

```mermaid
flowchart LR
  Farmer[Farmer portal] --> API[NestJS API services]
  Consumer[QR verification] --> API
  API --> PG[(Supabase PostgreSQL)]
  API --> Redis[(Redis)]
  API --> Fabric[Hyperledger Fabric]
  API --> AI[FastAPI AI service]
  ESP32[Future ESP32 / MQTT] -. sensor data .-> API
```

The web portal is a React/Vite client. Backend services own business capabilities and publish REST endpoints behind the `/api/v1` boundary. The current AI service returns deterministic mock inference, while its API contracts are ready for trained scikit-learn and YOLO models. Fabric and IPFS integrations are deliberately adapter boundaries: mock implementations can be used locally without changing domain services.
