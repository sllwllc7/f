import apiClient from './client';

export const storyAPI = {
  // Get all stories
  getStories: async () => {
    const response = await apiClient.get('/stories');
    return response.data;
  },

  // Mark story as viewed
  viewStory: async (storyId: string) => {
    const response = await apiClient.post(`/stories/${storyId}/view`);
    return response.data;
  },
};