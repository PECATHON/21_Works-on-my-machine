import { HOME_PAGE_LOADED, HOME_PAGE_UNLOADED } from '../constants/actionTypes';

export default (state = {}, action) => {
  switch (action.type) {
    case HOME_PAGE_LOADED:
      return {
        ...state,
        articles: action.payload.articles || [],       // <-- get articles safely
        articlesCount: action.payload.articlesCount || 0,
        tags: action.payload.tags || [],               // <-- optional, if backend sends tags
        currentPage: 0,
      };
    case HOME_PAGE_UNLOADED:
      return {};
    default:
      return state;
  }
};
