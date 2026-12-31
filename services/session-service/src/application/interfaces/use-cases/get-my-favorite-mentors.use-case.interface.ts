import type { FavoriteMentorItem } from "../../types/my-learnings.types.js";

export interface IGetMyFavoriteMentorsUseCase {
  execute(userId: string): Promise<FavoriteMentorItem[]>;
}
