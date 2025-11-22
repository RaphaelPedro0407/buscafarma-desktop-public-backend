import express from "express";
import cors from "cors";
import morgan from "morgan";
import MaintenanceMiddleware from "./middlewares/Maintenance";
import "express-async-errors";
import cookieParser from "cookie-parser";

import UserRouter from "./routes/User";
import PharmacyRouter from "./routes/Pharmacy";
import AuthRouter from "./routes/Auth"
import SchedulingRouter from "./routes/Scheduling"
import MedicationRouter from "./routes/Medication";
import StockRouter from "./routes/Stock";
import SearchRouter from "./routes/Search";
import NotificationRouter from "./routes/Notification";
import { ErrorMiddleware } from "./middlewares/Error";
import VerifyToken from "./middlewares/Auth";
import { NotFoundMiddleware } from "./middlewares/NotFound";
import SchedulingController from "./controllers/SchedulingController";

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  "https://buscafarma.techgonz.com.br",
];

/*
  MIDDLEWARES
*/
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

//app.use(limiter);
app.use(cookieParser());
app.set("trust proxy", true);
app.use(express.json());

app.use(morgan("dev"));
app.use(MaintenanceMiddleware);

/*
  ROTAS
*/
app.use("/pesquisa", SearchRouter);
app.use(SchedulingRouter)
app.use(UserRouter);
app.use("/farmacia", StockRouter);
app.use("/farmacia", PharmacyRouter);
app.use(AuthRouter);
app.use("/medicamentos", MedicationRouter);
app.use(NotificationRouter)

/*
  ERROS E 404
*/
app.use(ErrorMiddleware);
app.use(NotFoundMiddleware); // Sempre o último

export default app;