import { Typography, Row, Col, Card, Statistic } from 'antd';
import { 
  ThunderboltOutlined, 
  EnvironmentOutlined, 
  UserOutlined, 
  DollarOutlined 
} from '@ant-design/icons';

const { Title } = Typography;

const Dashboard = () => {
  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <Title level={4}>Tổng quan hệ thống</Title>
      </div>
      
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false}>
            <Statistic
              title="Tổng số trạm sạc"
              value={24}
              prefix={<EnvironmentOutlined style={{ color: '#1890ff' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false}>
            <Statistic
              title="Tổng thiết bị sạc"
              value={112}
              prefix={<ThunderboltOutlined style={{ color: '#faad14' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false}>
            <Statistic
              title="Người dùng hoạt động"
              value={932}
              prefix={<UserOutlined style={{ color: '#52c41a' }} />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false}>
            <Statistic
              title="Doanh thu tháng (VNĐ)"
              value={15430000}
              prefix={<DollarOutlined style={{ color: '#f5222d' }} />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 24 }}>
        <Col span={24}>
          <Card title="Biểu đồ doanh thu" bordered={false} style={{ minHeight: 400 }}>
            <p>Nội dung biểu đồ (có thể sử dụng Recharts, Chart.js, etc.)</p>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
