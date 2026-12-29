import { Router } from "express";
import * as bookCopyController from "../controllers/bookCopy.controller";

const router = Router();

router.put("/:id", bookCopyController.updateBookCopy);
router.delete("/:id", bookCopyController.deleteBookCopy);

export default router;
