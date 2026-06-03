import { Router, type IRouter } from "express";
import healthRouter from "./health";
import goalsRouter from "./goals";
import reportsRouter from "./reports";

const router: IRouter = Router();

router.use(healthRouter);
router.use(goalsRouter);
router.use(reportsRouter);

export default router;
