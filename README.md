# WebSocket Chat App with Docker & MySQL

## A real-time chat application with room support built using Socket.IO, Node.js, and containerized with Docker.

### Overview

This is a modern WebSocket-based chat application that supports multiple chat rooms, persistent message storage, and real-time communication. Originally built with SQLite, it has been upgraded to use MySQL database for better scalability and production readiness.

### Technologies Used

- **Backend**: Node.js with Express
- **Real-time Communication**: Socket.IO (WebSocket)
- **Database**: MySQL (previously SQLite)
- **Containerization**: Docker & Docker Compose
- **Development**: Watch mode with hot-reload
- **Frontend**: HTML/CSS/JavaScript

### Features

- 🏠 **Multiple Chat Rooms**: General, Tech, Random, News
- 💾 **Persistent Storage**: Messages stored in MySQL database
- 👤 **Custom Nicknames**: Users can set custom display names
- 🔄 **Real-time Updates**: Instant message delivery via WebSockets
- 📱 **Room History**: View previous messages when joining a room
- 🐳 **Dockerized**: Fully containerized for easy deployment
- 🔧 **Development Ready**: Hot-reload with Docker watch mode

### Database Migration

This application was initially built using SQLite for simplicity but has been migrated to MySQL for better performance and scalability:

- **Original**: SQLite with local file storage
- **Current**: MySQL 8.0 with Docker container
- **Benefits**: Better concurrency, ACID compliance, production-ready

### Prerequisites

- Docker and Docker Compose installed
- Node.js (for local development)

### Setup & Installation

#### Using Docker (Recommended)

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd docker
   ```

2. **Install dependencies** (for local development)

   ```bash
   npm install
   ```

3. **Start the application with Docker**

   ```bash
   docker compose up --watch
   ```

   The `--watch` flag enables hot-reload for development.

4. **Access the application**
   - Open your browser and go to: `http://localhost:3000`

#### Docker Services

The application runs two containers:

- **server**: Node.js application (port 3000)
- **mysql**: MySQL 8.0 database (port 3306)

#### Environment Configuration

The application uses environment variables for database configuration:

```yaml
DB_TYPE: mysql # Database type (mysql/sqlite)
DB_HOST: mysql # MySQL container hostname
DB_PORT: 3306 # MySQL port
DB_USER: chatapp # MySQL username
DB_PASSWORD: chatpassword # MySQL password
DB_NAME: chatdb # MySQL database name
HOST: 0.0.0.0 # Server binding address
```

### Development

#### Watch Mode

For development with automatic reloading:

```bash
docker compose up --watch
```

This will:

- Sync file changes in `./src` to the container
- Restart the application when files change
- Rebuild on `package.json` changes

#### Database Access

To access the MySQL database directly:

```bash
# Connect to MySQL container
docker exec -it docker-mysql-1 mysql -u chatapp -p chatdb
# Password: chatpassword
```

#### Local Development (Alternative)

If you prefer running without Docker:

```bash
# Set environment variables for SQLite fallback
export DB_TYPE=sqlite
npm run dev
```

### Project Structure

```
├── src/
│   └── app/
│       ├── index.js        # Main application server
│       ├── index.html      # Frontend interface
│       └── database.js     # Database abstraction layer
├── screenshots/            # Application screenshots
├── compose.yaml           # Docker Compose configuration
├── Dockerfile            # Container build instructions
├── package.json          # Node.js dependencies
└── README.md            # This file
```

### API Endpoints

- `GET /` - Main chat interface

### WebSocket Events

- `connection` - User connects to the server
- `join room` - Join a specific chat room
- `leave room` - Leave current room
- `chat message` - Send/receive messages
- `disconnect` - User disconnects

### Screenshots

Here are some screenshots demonstrating the app in action:

#### General Chat Room

![General Room](screenshots/general.png)

#### News Discussion Room

![News Room](screenshots/news.png)

#### Random Chat Room

![Random Room](screenshots/random.png)

#### Tech Discussion Room

![Tech Room](screenshots/tech.png)

### Troubleshooting

#### Port Already in Use

```bash
# Kill process using port 3000
netstat -ano | findstr :3000
taskkill /F /PID <process_id>
```

#### Database Connection Issues

```bash
# Check container status
docker compose ps

# View logs
docker compose logs mysql
docker compose logs server
```

#### Container Rebuild

```bash
# Force rebuild containers
docker compose up --build
```

#### Images

![Docker Desktop](screenshots/docker-desktop.png)
![General](screenshots/general.png)
![News](screenshots/news.png)
![Random](screenshots/random.png)
![Tech](screenshots/tech.png)

### Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test with Docker
5. Submit a pull request

### License

This project is open source and available under the MIT License.
