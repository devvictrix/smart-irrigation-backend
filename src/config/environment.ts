import { createEnv } from "schema-env";
import { z } from "zod";
import * as dotenv from "dotenv";

dotenv.config();

export const env = createEnv({
  schema: z.object({
    PORT: z.coerce.number().default(3000),
    BLYNK_HOST: z.string().default("blynk.cloud"),
    BLYNK_AUTH_TOKEN: z.string().min(1, "BLYNK_AUTH_TOKEN is required"),
  }),
});
