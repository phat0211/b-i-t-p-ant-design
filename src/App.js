import React, { useEffect, useMemo, useState, createContext, useContext } from "react";
import { BrowserRouter, Routes, Route, Link, useNavigate, useParams, Navigate, useLocation } from "react-router-dom";
import {
  Layout,
  Menu,
  Typography,
  Form,
  Input,
  Button,
  Card,
  Table,
  Space,
  Tag,
  Avatar,
  message,
  Popconfirm,
  Result,
  Flex,
  Divider,
} from "antd";
import {
  DashboardOutlined,
  UserOutlined,
  ShoppingCartOutlined,
  LogoutOutlined,
  LoginOutlined,
  ArrowLeftOutlined,
  EyeOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import "antd/dist/reset.css";
import UsersListPage from "./pages/UsersListPage";
import UserDetailPage from "./pages/UserDetailPage";
import ProductsListPage from "./pages/ProductsListPage";
import ProductDetailPage from "./pages/ProductDetailPage";

const { Header, Sider, Content, Footer } = Layout;
const { Title, Text } = Typography;

const AuthContext = createContext(null);
const useAuth = () => useContext(AuthContext);

function AuthProvider({ children }) {
  const [isAuthed, setIsAuthed] = useState(() => {
    return localStorage.getItem("auth") === "true";
  });

  const login = (username, password) => {
    if (username === "admin" && password === "123456") {
      localStorage.setItem("auth", "true");
      setIsAuthed(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    localStorage.removeItem("auth");
    setIsAuthed(false);
  };

  const value = useMemo(() => ({ isAuthed, login, logout }), [isAuthed]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function ProtectedRoute({ children }) {
  const { isAuthed } = useAuth();
  if (!isAuthed) return <Navigate to="/login" replace />;
  return children;
}

function AppShell({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthed, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed}>
        <div style={{ padding: 16, display: "flex", alignItems: "center", gap: 8 }}>
          <Avatar icon={<ShoppingCartOutlined />} />
          {!collapsed && <Text style={{ color: "#fff" }}>E-commerce Admin</Text>}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          onClick={({ key }) => navigate(key)}
          items={[
            { key: "/dashboard", icon: <DashboardOutlined />, label: "Dashboard" },
            { key: "/users", icon: <UserOutlined />, label: "Users" },
            { key: "/products", icon: <ShoppingCartOutlined />, label: "Products" },
          ]}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            background: "#fff",
            padding: "0 16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Title level={4} style={{ margin: 0 }}>
            Admin Console
          </Title>
          <Space>
            {isAuthed ? (
              <Button
                icon={<LogoutOutlined />}
                onClick={() => {
                  logout();
                  message.success("Đã đăng xuất");
                  navigate("/login");
                }}
              >
                Đăng xuất
              </Button>
            ) : (
              <Button type="primary" icon={<LoginOutlined />} onClick={() => navigate("/login")}>
                Đăng nhập
              </Button>
            )}
          </Space>
        </Header>
        <Content style={{ margin: 16 }}>
          <Card style={{ borderRadius: 16 }}>{children}</Card>
        </Content>
        <Footer style={{ textAlign: "center" }}>Ant Design Admin · React Router v6</Footer>
      </Layout>
    </Layout>
  );
}

function LoginPage() {
  const navigate = useNavigate();
  const { isAuthed, login } = useAuth();

  useEffect(() => {
    if (isAuthed) navigate("/dashboard", { replace: true });
  }, [isAuthed, navigate]);

  const onFinish = ({ username, password }) => {
    const ok = login(username, password);
    if (ok) {
      message.success("Đăng nhập thành công");
      navigate("/dashboard", { replace: true });
    } else {
      message.error("Sai username hoặc password (gợi ý: admin / 123456)");
    }
  };

  return (
    <Flex vertical gap={16} align="center" justify="center" style={{ minHeight: 400 }}>
      <Title level={3}>Đăng nhập quản trị</Title>
      <Card style={{ width: 360, borderRadius: 16 }}>
        <Form layout="vertical" onFinish={onFinish}>
          <Form.Item label="Username" name="username" rules={[{ required: true, message: "Nhập username" }]}>
            <Input placeholder="admin" />
          </Form.Item>
          <Form.Item label="Password" name="password" rules={[{ required: true, message: "Nhập password" }]}>
            <Input.Password placeholder="123456" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            Đăng nhập
          </Button>
        </Form>
      </Card>
    </Flex>
  );
}

function DashboardPage() {
  return (
    <>
      <Title level={3}>Dashboard</Title>
      <Text>Chào mừng bạn đến trang quản trị. Sử dụng menu trái để quản lý Users và Products.</Text>
      <Divider />
      <Space wrap>
        <Link to="/users">
          <Button type="primary" icon={<UserOutlined />}>
            Quản lý Users
          </Button>
        </Link>
        <Link to="/products">
          <Button type="primary" icon={<ShoppingCartOutlined />}>
            Quản lý Products
          </Button>
        </Link>
      </Space>
    </>
  );
}


export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppShell>
                  <Navigate to="/dashboard" replace />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <AppShell>
                  <DashboardPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedRoute>
                <AppShell>
                  <UsersListPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/users/:id"
            element={
              <ProtectedRoute>
                <AppShell>
                  <UserDetailPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/products"
            element={
              <ProtectedRoute>
                <AppShell>
                  <ProductsListPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/products/:id"
            element={
              <ProtectedRoute>
                <AppShell>
                  <ProductDetailPage />
                </AppShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="*"
            element={
              <Result
                status="404"
                title="Không tìm thấy trang"
                extra={
                  <Link to="/dashboard">
                    <Button type="primary">Về Dashboard</Button>
                  </Link>
                }
              />
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
