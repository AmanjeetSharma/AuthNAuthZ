import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
// import { pinoHttp } from "pino-http";
// import { logger } from "../app/config/logger.js";
import routes from "./routes.js";
import { errorHandler } from "../middlewares/error.middleware.js";
import { notFoundHandler } from "../middlewares/notFound.middleware.js";

const app: Express = express();

// app.use(
//     pinoHttp({
//         logger,
//         customLogLevel: (_req: any, res: { statusCode: number; }, err: any) => {
//             if (err || res.statusCode >= 500) return "error";
//             if (res.statusCode >= 400) return "warn";
//             return "info";
//         },
//     })
// );

app.use(helmet());

app.use(
    cors({
        origin: "http://localhost:5173",
        credentials: true,
    })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use("/api/v1", routes);

app.use(notFoundHandler);

app.use(errorHandler);

export default app;