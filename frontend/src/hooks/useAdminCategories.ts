import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import { SKILL_CATEGORIES_UPDATED_EVENT } from "../constants/skill-exchange.constants";
import { skillCategoryService } from "../services/skill-category.service";
import type {
  CreateSkillCategoryPayload,
  SkillCategoryItem,
  UpdateSkillCategoryPayload,
} from "../types/skill-category.types";
import { getErrorMessage } from "../utils/error.utils";

export const useAdminCategories = () => {
  const [categories, setCategories] = useState<SkillCategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const runFetch = useCallback(async (controller: AbortController) => {
    if (controller.signal.aborted) return;
    setIsLoading(true);
    setError(null);

    try {
      const items = await skillCategoryService.getAdminCategories(controller.signal);
      if (controller.signal.aborted) return;
      setCategories(items);
    } catch (err) {
      if (axios.isCancel(err) || controller.signal.aborted) {
        return;
      }
      setError(getErrorMessage(err, "Failed to load platform categories."));
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  const refetch = useCallback(async () => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;
    await runFetch(controller);
  }, [runFetch]);

  useEffect(() => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    void Promise.resolve().then(() => runFetch(controller));

    return () => {
      controller.abort();
    };
  }, [runFetch]);

  const notifyUpdated = () => {
    window.dispatchEvent(new CustomEvent(SKILL_CATEGORIES_UPDATED_EVENT));
  };

  const createCategory = async (payload: CreateSkillCategoryPayload): Promise<SkillCategoryItem> => {
    const created = await skillCategoryService.createAdminCategory(payload);
    setCategories((prev) =>
      [...prev, created].sort((a, b) => a.name.localeCompare(b.name)),
    );
    notifyUpdated();
    return created;
  };

  const updateCategory = async (
    categoryId: string,
    payload: UpdateSkillCategoryPayload,
  ): Promise<SkillCategoryItem> => {
    const updated = await skillCategoryService.updateAdminCategory(categoryId, payload);
    setCategories((prev) =>
      prev
        .map((item) => (item.id === categoryId ? updated : item))
        .sort((a, b) => a.name.localeCompare(b.name)),
    );
    notifyUpdated();
    return updated;
  };

  const deleteCategory = async (categoryId: string): Promise<void> => {
    await skillCategoryService.deleteAdminCategory(categoryId);
    setCategories((prev) => prev.filter((item) => item.id !== categoryId));
    notifyUpdated();
  };

  return {
    categories,
    isLoading,
    error,
    refetch,
    createCategory,
    updateCategory,
    deleteCategory,
  };
};
