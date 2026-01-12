FROM node:18

WORKDIR /app

COPY package*.json ./
RUN npm install --production

COPY . .

# Initialize DB if needed (or rely on volume persistence)
# The server.js creates tables if they don't exist.

EXPOSE 3000

CMD ["node", "server.js"]
