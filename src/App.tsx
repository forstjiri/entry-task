import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';

import {Card} from './design_components/Card';
import {ContentWrap} from './design_components/ContentWrap';
import {ComponentList} from './pages/ComponentList';
import {Welcome} from './pages/Welcome';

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
        {window.location.pathname === '/components' ? <ComponentList /> : <Welcome />}
      </ContentWrap>
    </>
  );
}

export default App;
