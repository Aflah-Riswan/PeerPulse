import axios from "axios";
import { useCallback, useEffect, useRef, useState } from "react";
import { SKILL_CATEGORIES_UPDATED_EVENT } from "../constants/skill-exchange.constants";
import { skillCategoryService } from "../services/skill-category.service";
import type { SkillCategoryItem } from "../types/skill-category.types";
import { getErrorMessage } from "../utils/error.utils";

export const useSkillCategories = () => {
  const [categories, setCategories] = useState<SkillCategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const runFetch = useCallback(async (controller: AbortController) => {
    if (controller.signal.aborted) return;
    setIsLoading(true);
    setError(null);

    try {
      const items = await skillCategoryService.getCategories(controller.signal);
      if (controller.signal.aborted) return;
      setCategories(items);
    } catch (err) {
      if (axios.isCancel(err) || controller.signal.aborted) {
        return;
      }
      setError(getErrorMessage(err, "Failed to load categories."));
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

  useEffect(() => {
    const handleUpdated = () => {
      void refetch();
    };
    window.addEventListener(SKILL_CATEGORIES_UPDATED_EVENT, handleUpdated);
    return () => {
      window.removeEventListener(SKILL_CATEGORIES_UPDATED_EVENT, handleUpdated);
    };
  }, [refetch]);

  return { categories, isLoading, error, refetch };
};
