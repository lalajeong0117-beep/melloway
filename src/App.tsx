import React, { useEffect } from 'react';
import { BrowserRouter, StaticRouter } from 'react-router-dom';
import AOS from 'aos';
import 'aos/dist/aos.css';
import { AppRoutes } from '@/routes/AppRouter';

export interface AppProps {
  /** 서버 사전 렌더링 시에만 전달되는 고정 라우트 경로 */
  location?: string;
}

export const App: React.FC<AppProps> = ({ location }) => {
  useEffect(() => {
    AOS.init({
      duration: 900,
      easing: 'ease-out-cubic',
      once: false,
      mirror: true,
      offset: 100,
    });
  }, []);

  if (location !== undefined) {
    return (
      <StaticRouter location={location}>
        <AppRoutes />
      </StaticRouter>
    );
  }

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
};

export default App;
