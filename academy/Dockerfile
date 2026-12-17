FROM node:24-bookworm-slim
WORKDIR /app
COPY package.json server.mjs finance.mjs review.mjs index.html test.mjs ./
RUN node --test test.mjs && mkdir /data && chown node:node /data
USER node
ENV DB_PATH=/data/academy.sqlite NODE_ENV=production PORT=3000
VOLUME ["/data"]
EXPOSE 3000
CMD ["node","server.mjs"]
