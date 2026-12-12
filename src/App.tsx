import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {Navigate, Route, Routes} from 'react-router';

import {GuestOnly, RequireAuth} from './auth/AuthGate';
import {Card} from './design_components/Card';
import {ContentWrap} from './design_components/ContentWrap';
import {AppPage} from './pages/AppPage';
import {AuthPage} from './pages/AuthPage';
import {ComponentList} from './pages/ComponentList';

function App() {
  const {i18n, t} = useTranslation();

  return (
    <>
      <Helmet
        titleTemplate={`%s - ${t('app.title')}`}
        defaultTitle={t('app.title')}
        htmlAttributes={{lang: i18n.language}}
      >
        <meta name="description" content={t('app.description')} />
      </Helmet>

      <ContentWrap>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route element={<GuestOnly />}>
            <Route path="/login" element={<AuthPage key="login" mode="login" />} />
            <Route path="/register" element={<AuthPage key="register" mode="register" />} />
          </Route>
          <Route element={<RequireAuth />}>
            <Route path="/app" element={<AppPage />} />
          </Route>
          <Route path="/components" element={<ComponentList />} />
          <Route
            path="*"
            element={
              <Card>
                <h1>{t('notFound.heading')}</h1>
              </Card>
            }
          />
        </Routes>
      </ContentWrap>
    </>
  );
}

export default App;
