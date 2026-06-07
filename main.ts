import { App, staticFiles } from "fresh";
import { define, type State } from "./utils.ts";
import { initializeScheduler } from "./utils/scheduler.ts";

initializeScheduler();

export const app = new App<State>();

app.use(staticFiles());

const requestLogger = define.middleware((ctx) => {
  console.log(`${ctx.req.method} ${ctx.req.url}`);
  return ctx.next();
});
app.use(requestLogger);

app.fsRoutes();
