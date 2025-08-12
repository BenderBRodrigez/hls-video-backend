# Video converting API

This project is a basic NestJS-based backend for video uploading and converting to HLS format

## Requirements

- ffmpeg ([Documentation](https://ffmpeg.org/))
- redis ([Documentation](https://redis.io/))

## Installation

1. Clone the repository
2. Install dependencies:

```bash
yarn install
```

3. Copy `.env.example` to `.env` and update the values if needed:

```bash
cp .env.example .env
```

## Development

1. Start api server:

```bash
yarn start
```

2. Start video-converter microservice:

```bash
yarn start:converter
```

2. Access the API documentation at:

- Swagger UI: http://localhost:4000/docs
