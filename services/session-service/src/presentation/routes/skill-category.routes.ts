import { Router } from "express";
import type { ISkillCategoryController } from "../interfaces/skill-category.controller.interface.js";
import { authenticateGatewayUser, authorize } from "../middlewares/gateway-auth.middleware.js";
import { validateBody, validateParams } from "../middlewares/validate.middleware.js";
import {
  categoryIdParamSchema,
  createSkillCategorySchema,
  updateSkillCategorySchema
} from "../validators/skill-category.validator.js";

export const createSkillCategoryRoutes = (controller: ISkillCategoryController): Router => {
  const router = Router();

  router.get("/", authenticateGatewayUser, controller.getActiveCategories);

  router.post(
    "/",
    authenticateGatewayUser,
    validateBody(createSkillCategorySchema),
    controller.createCategory
  );

  return router;
};

export const createAdminSkillCategoryRoutes = (controller: ISkillCategoryController): Router => {
  const router = Router();

  router.get("/", authenticateGatewayUser, authorize("admin"), controller.getAllCategories);

  router.post(
    "/",
    authenticateGatewayUser,
    authorize("admin"),
    validateBody(createSkillCategorySchema),
    controller.createCategory
  );

  router.patch(
    "/:id",
    authenticateGatewayUser,
    authorize("admin"),
    validateParams(categoryIdParamSchema),
    validateBody(updateSkillCategorySchema),
    controller.updateCategory
  );

  router.delete(
    "/:id",
    authenticateGatewayUser,
    authorize("admin"),
    validateParams(categoryIdParamSchema),
    controller.deleteCategory
  );

  return router;
};
