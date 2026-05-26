import { Router, type IRouter } from "express";
import healthRouter from "./health";
import sitesRouter from "./sites";
import ordersRouter from "./orders";
import signoffRouter from "./signoff";
import docsRouter from "./docs";

const router: IRouter = Router();

router.use(healthRouter);
router.use(docsRouter);
router.use(sitesRouter);
router.use(ordersRouter);
router.use(signoffRouter);

export default router;
