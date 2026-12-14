import { configureStore } from '@reduxjs/toolkit';
import { thunk } from 'redux-thunk';
import userReducer from '@/app/state/user/userSlice';
import conversationApiSlice from '@/app/state/conversation/conversationApiSlice';
import conversationsReducer from '@/app/state/conversation/conversationSlice';

const store = configureStore({
  reducer: {
    [conversationApiSlice.reducerPath]: conversationApiSlice.reducer,
    user: userReducer,
    conversations: conversationsReducer,
  },
  middleware: (getdefaultMiddleware) =>
    getdefaultMiddleware().concat([
      conversationApiSlice.middleware,
      thunk,
    ]),
  devTools: true,
});

export default store;
