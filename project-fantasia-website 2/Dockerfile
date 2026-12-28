# Alternativa a Render: immagine per Fly.io o qualsiasi host di container.
# Build: docker build -t project-fantasia .  —  Run: docker run -p 3000:3000 project-fantasia
FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install --ignore-scripts --omit=dev
COPY public ./public
COPY server ./server
COPY server.mjs ./
ENV NODE_ENV=production PORT=3000
EXPOSE 3000
CMD ["node", "server.mjs"]
