import 'bootstrap/dist/css/bootstrap.css';
import buildAxiosClient from '../api/build-axios-client';

import Header from '../components/header';

const CustomAppComponent = ({ Component, pageProps, currentUser }) => {
  return (
    <div>
      <Header currentUser={currentUser} />
      <div className='container'>
        <Component currentUser={currentUser} { ...pageProps} />
      </div>
    </div>
  )
};

CustomAppComponent.getInitialProps = async (appContext) => {
  // Load root component props
  const axiosClient = buildAxiosClient(appContext.ctx);
  const { data } = await axiosClient.get('/api/users/currentUser');

  // Load page component props (pass down {req, res})
  let pageProps = {};
  if (appContext.Component.getInitialProps) {
    pageProps = await appContext.Component.getInitialProps(
      appContext.ctx, 
      axiosClient, 
      data.currentUser
    );
  };
  
  return {
    pageProps,
    ...data
  };
};


export default CustomAppComponent;