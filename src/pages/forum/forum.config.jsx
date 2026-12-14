import Forum from './Forum';
import NewQuestion from './NewQuestion';
import QuestionDetail from './QuestionDetail';

// Lecture ouverte à tous ; poser une question exige un compte (le rôle Citoyen est vérifié dans la page et par l'API).
export const forumListConfig = { path: '/forum', element: <Forum />, public: true };
export const newQuestionConfig = { path: '/forum/nouvelle', element: <NewQuestion /> };
export const questionDetailConfig = { path: '/forum/:id', element: <QuestionDetail />, public: true };
