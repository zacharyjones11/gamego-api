import { readFileSync } from "node:fs";

import { Router } from "express";
import swaggerUi from "swagger-ui-express";

const swaggerDocument = JSON.parse(
  readFileSync(new URL("../swagger.json", import.meta.url)),
);

const router = Router();

// OAuth redirects require page navigation. Keep those routes documented
// while reserving Swagger's background requests for the API operations.
const browserOAuthPlugin = () => ({
  statePlugins: {
    spec: {
      wrapSelectors: {
        allowTryItOutFor: (original) => (state, path, method) =>
          method === "get" && ["/github", "/github/callback"].includes(path)
            ? false
            : original(state, path, method),
      },
    },
  },
});

router.use("/", swaggerUi.serve);
router.get(
  "/",
  /* #swagger.ignore = true */ swaggerUi.setup(swaggerDocument, {
    swaggerOptions: {
      plugins: [
        (...args) => globalThis.SwaggerUIBundle.plugins.DownloadUrl(...args),
        browserOAuthPlugin,
      ],
    },
  }),
);

export default router;
