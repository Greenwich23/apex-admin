// pages/admin/Dashboard.jsx
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  DollarSign,
  ShoppingBag,
  Package,
  Users,
  Plus,
  LayoutGrid,
  AlertTriangle,
} from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import Select from "../components/common/Select";
import DataTable from "../components/common/DataTable";
import StatusBadge from "../components/common/StatusBadge";
import EmptyState from "../components/common/EmptyState";
import { Skeleton } from "../components/common/Skeleton";
import StatCard from "../components/dashboard/StatCard";
import { useDashboard, useLowStock } from "../hooks/useDashboard";
import { useOrders } from "../hooks/useOrders";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatDate";
import { getErrorMessage } from "../utils/getErrorMessage";
// eslint-disable-next-line no-unused-vars
import { formatMonthlySales } from "../utils/chartData";
import styles from "./Dashboard.module.css";

const THRESHOLD_OPTIONS = [
  { value: "5", label: "5" },
  { value: "10", label: "10" },
  { value: "20", label: "20" },
  { value: "50", label: "50" },
];

function abbreviateNumber(value) {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${Math.round(value / 1000)}k`;
  return String(value);
}

function StatCardSkeleton() {
  return (
    <div className={styles.statSkeleton}>
      <Skeleton height={14} width="50%" />
      <Skeleton height={28} width="70%" />
    </div>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const [threshold, setThreshold] = useState("10");

  const { data, isLoading, isError, error, refetch } = useDashboard();
  const { data: lowStockData, isLoading: lowStockLoading } = useLowStock(
    Number(threshold),
  );
  const { data: ordersData, isLoading: ordersLoading } = useOrders({
    page: 1,
    limit: 5,
    sort: "-createdAt",
  });

  if (isError) {
    return (
      <div className={styles.page}>
        <PageHeader
          title="Dashboard"
          subtitle="Store performance and insights"
        />
        <Card>
          <div className={styles.errorState}>
            <h3 className={styles.errorTitle}>Couldn't load the dashboard</h3>
            <p className={styles.errorMessage}>{getErrorMessage(error)}</p>
            <Button variant="primary" onClick={() => refetch()}>
              Retry
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // ✅ FIX: Properly extract data from the response
  const payload = data?.data || data || {};
  const stats = payload?.stats || {};

  // ✅ FIX: Revenue is now a number from the controller
  const totalRevenue = stats.revenueThisMonth || 0;
  const totalOrders = stats.totalOrders || 0;
  const totalProducts = stats.totalProducts || 0;
  const totalCustomers = stats.totalCustomers || 0;
  const revenueGrowth = stats.revenueGrowth || 0;

  // ✅ FIX: Chart data - use monthlySales from the API
  // eslint-disable-next-line no-useless-assignment
  let chartData = [];

  if (payload.monthlySales && Array.isArray(payload.monthlySales)) {
    chartData = payload.monthlySales;
  } else if (stats.monthlySales && Array.isArray(stats.monthlySales)) {
    chartData = stats.monthlySales;
  } else {
    chartData = [];
  }

  // ✅ FIX: Recent orders - use ordersData from useOrders
  const recentOrders = ordersData?.data?.orders || [];
  const recentOrdersLoading = ordersLoading;

  const lowStockProducts =
    lowStockData?.data?.products ?? lowStockData?.data ?? [];

  const orderColumns = [
    {
      key: "customer",
      header: "Customer",
      render: (order) => <strong>{order.user?.name || "—"}</strong>,
    },
    {
      key: "status",
      header: "Status",
      render: (order) => <StatusBadge status={order.orderStatus} />,
    },
    {
      key: "total",
      header: "Total",
      align: "right",
      render: (order) => formatCurrency(order.total),
    },
    {
      key: "date",
      header: "Date",
      render: (order) => formatDate(order.createdAt),
    },
  ];

  return (
    <div className={styles.page}>
      <PageHeader title="Dashboard" subtitle="Store performance and insights" />

      <div className={styles.statGrid}>
        {isLoading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <StatCard
              label="Revenue"
              value={formatCurrency(totalRevenue)}
              icon={<DollarSign size={18} />}
              iconTint="green"
              trend={
                revenueGrowth !== 0
                  ? revenueGrowth > 0
                    ? "up"
                    : "down"
                  : undefined
              }
              trendValue={
                revenueGrowth !== 0 ? `${Math.abs(revenueGrowth)}%` : undefined
              }
            />
            <StatCard
              label="Orders"
              value={totalOrders}
              icon={<ShoppingBag size={18} />}
              iconTint="blue"
            />
            <StatCard
              label="Products"
              value={totalProducts}
              icon={<Package size={18} />}
              iconTint="navy"
            />
            <StatCard
              label="Customers"
              value={totalCustomers}
              icon={<Users size={18} />}
              iconTint="orange"
            />
          </>
        )}
      </div>

      <Card>
        <h2 className={styles.cardTitle}>Sales — last 6 months</h2>
        {isLoading ? (
          <Skeleton height={280} radius="var(--radius-md)" />
        ) : chartData.length === 0 ? (
          <EmptyState
            title="No sales data yet"
            description="Sales figures will appear here once orders start coming in."
          />
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient
                  id="revenueGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#ff7a00" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#ff7a00" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e5e7eb"
              />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: "#5b6b82" }}
                axisLine={{ stroke: "#e5e7eb" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#5b6b82" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={abbreviateNumber}
                width={48}
              />
              <Tooltip
                formatter={(value) => [formatCurrency(value), "Revenue"]}
                contentStyle={{
                  borderRadius: 8,
                  border: "1px solid #e5e7eb",
                  fontSize: 13,
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#ff7a00"
                strokeWidth={2}
                fill="url(#revenueGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </Card>

      <div className={styles.grid}>
        <Card>
          <div className={styles.sectionHeader}>
            <h2 className={styles.cardTitle}>Recent Orders</h2>
            <Link to="/orders" className={styles.viewAllLink}>
              View all &rarr;
            </Link>
          </div>
          <DataTable
            columns={orderColumns}
            data={recentOrders}
            loading={recentOrdersLoading}
            onRowClick={(order) => navigate(`/orders/${order._id}`)}
            emptyState={<EmptyState title="No recent orders" />}
          />
        </Card>

        <Card>
          <div className={styles.sectionHeader}>
            <h2 className={styles.cardTitle}>Low Stock Alerts</h2>
            <div className={styles.thresholdControl}>
              <Select
                value={threshold}
                onChange={setThreshold}
                options={THRESHOLD_OPTIONS}
                placeholder="Threshold"
              />
            </div>
          </div>

          {lowStockLoading ? (
            <div className={styles.lowStockSkeleton}>
              <Skeleton height={48} />
              <Skeleton height={48} />
              <Skeleton height={48} />
            </div>
          ) : lowStockProducts.length === 0 ? (
            <EmptyState
              icon={<AlertTriangle size={22} />}
              title="All products well stocked"
              description={`No products at or below a stock level of ${threshold}.`}
            />
          ) : (
            <div className={styles.lowStockList}>
              {lowStockProducts.map((product) => {
                const primaryImage =
                  product.images?.find((img) => img.isPrimary) ||
                  product.images?.[0];
                return (
                  <button
                    type="button"
                    key={product._id}
                    className={styles.lowStockRow}
                    onClick={() => navigate(`/products/${product._id}/edit`)}
                  >
                    <div className={styles.lowStockThumb}>
                      {primaryImage?.url ? (
                        <img src={primaryImage.url} alt={product.name} />
                      ) : (
                        <Package size={16} />
                      )}
                    </div>
                    <div className={styles.lowStockInfo}>
                      <span className={styles.lowStockName}>
                        {product.name}
                      </span>
                      <span className={styles.lowStockCategory}>
                        {product.category?.name || "Uncategorized"}
                      </span>
                    </div>
                    <StatusBadge
                      status={
                        product.stock === 0
                          ? "Out of stock"
                          : `${product.stock} left`
                      }
                      variant={product.stock === 0 ? "danger" : "warning"}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </Card>
      </div>

      <Card>
        <h2 className={styles.cardTitle}>Quick Actions</h2>
        <div className={styles.quickActions}>
          <Button variant="secondary" onClick={() => navigate("/products/new")}>
            <Plus size={16} /> Add Product
          </Button>
          <Button variant="secondary" onClick={() => navigate("/categories")}>
            <LayoutGrid size={16} /> Categories
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default Dashboard;
