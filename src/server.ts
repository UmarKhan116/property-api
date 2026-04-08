import "reflect-metadata";
import "dotenv/config";
import { createApp } from "./app.js";
import { AppDataSource } from "./db/dataSource.js";

const port = Number(process.env.PORT ?? 3000);

async function main() {
  await AppDataSource.initialize();

  const app = createApp();

  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Listening on :${port}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exitCode = 1;
});

