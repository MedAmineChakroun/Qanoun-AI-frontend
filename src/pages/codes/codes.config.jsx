import Codes from './Codes';
import CodeDetail from './CodeDetail';

export const codesListConfig = {
  path: '/codes',
  element: <Codes />,
  public: true,
};

export const codeDetailConfig = {
  path: '/codes/:slug',
  element: <CodeDetail />,
  public: true,
};
