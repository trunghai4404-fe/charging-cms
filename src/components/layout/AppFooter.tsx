import { Layout } from 'antd';

const { Footer } = Layout;

const AppFooter = () => {
  return (
    <Footer style={{ textAlign: 'center', color: '#8c8c8c' }}>
      EV Charging CMS ©{new Date().getFullYear()} Created by Your Name
    </Footer>
  );
};

export default AppFooter;
