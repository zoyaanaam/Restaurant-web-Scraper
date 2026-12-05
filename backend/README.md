# Web Scraper API

## Local development

Copy `.env.example` to `.env`, set a private `JWT_SECRET`, and run:

```sh
npm install
npm run dev
```

When `MONGODB_URI` is omitted outside production, the backend uses
`mongodb://127.0.0.1:27017/webscraper`. Scraped records are stored in the
`scraped_data` collection.

## Render deployment

Create a Web Service with **Root Directory** `backend`, **Build Command**
`npm install`, and **Start Command** `npm start`. Configure these environment
variables in Render (do not commit them):

- `NODE_ENV=production`
- `MONGODB_URI`: MongoDB Atlas connection string for the `webscraper` database
- `JWT_SECRET`: a long, random secret
- `CLIENT_URL`: deployed frontend origin, such as `https://your-app.example`
- `PORT`: supplied by Render

The application does not fall back to a local MongoDB server in production and
starts listening only after MongoDB connects. `GET /health` reports API and
database readiness.

For the Vite frontend, configure `VITE_API_URL` to the deployed backend origin.
If the frontend is deployed as a static site, configure the host to rewrite
client-side routes to `/index.html`.
