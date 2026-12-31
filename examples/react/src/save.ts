/** Stands in for your server. If it rejects, the like goes back, with a message. */
export const saveLike = (liked: boolean) => new Promise<void>((resolve) => setTimeout(resolve, 400));
