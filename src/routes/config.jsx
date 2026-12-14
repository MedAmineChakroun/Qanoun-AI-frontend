import { Navigate } from 'react-router-dom';
import NotFound from '../pages/404/404';
import chatConfig from '../pages/chat/chat.config';
import homeConfig from '../pages/home/home.config';
import signinConfig from '../pages/signin/signin.config.jsx';
import signupConfig from '@/pages/signup/signup.config.jsx';
import searchConfig from '@/pages/search/search.config.jsx';
import { codesListConfig, codeDetailConfig } from '@/pages/codes/codes.config.jsx';
import {
  forumListConfig,
  newQuestionConfig,
  questionDetailConfig,
} from '@/pages/forum/forum.config.jsx';

const routeConfigs = [
  chatConfig,
  homeConfig,
  searchConfig,
  codesListConfig,
  codeDetailConfig,
  forumListConfig,
  newQuestionConfig,
  questionDetailConfig,
  signinConfig,
  signupConfig,
];

const routes = [
  ...routeConfigs,
  {
    path: '404',
    element: <NotFound />,
    public: true,
  },
  {
    path: '*',
    element: <Navigate to="404" replace />,
    public: true,
  },
];

export default routes;
