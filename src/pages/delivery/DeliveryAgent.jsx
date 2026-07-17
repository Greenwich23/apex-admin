// pages/admin/delivery/DeliveryAgent.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Truck, Plus } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import SearchInput from "../../components/common/SearchInput";
import FilterBar from "../../components/common/FilterBar";
import Select from "../../components/common/Select";
import DataTable from "../../components/common/DataTable";
import Pagination from "../../components/common/Pagination";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import Button from "../../components/common/Button";
import { useDeliveryAgents } from "../../hooks/useDeliveryAgents";
import { formatDate } from "../../utils/formatDate";
import styles from "./deliveryAgent.module.css";

const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "busy", label: "Busy" },
];

const VEHICLE_OPTIONS = [
  { value: "bike", label: "Bike" },
  { value: "car", label: "Car" },
  { value: "van", label: "Van" },
  { value: "truck", label: "Truck" },
];

const LIMIT = 20;

function DeliveryAgent() {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [vehicleType, setVehicleType] = useState("");
  const [page, setPage] = useState(1);

  const filters = { page, limit: LIMIT, search, status, vehicleType };
  const { data, isLoading } = useDeliveryAgents(filters);

  const agents = data?.data?.agents || [];
  const pagination = data?.data?.pagination || { total: 0, page: 1, pages: 1 };

  function handleDebouncedSearch(value) {
    setSearch(value);
    setPage(1);
  }

  function handleStatusChange(value) {
    setStatus(value);
    setPage(1);
  }

  function handleVehicleChange(value) {
    setVehicleType(value);
    setPage(1);
  }

  const hasActiveFilters = Boolean(search || status || vehicleType);

  const columns = [
    {
      key: "agent",
      header: "Delivery Agent",
      render: (agent) => (
        <div className={styles.nameCell}>
          <div className={styles.avatarWrapper}>
            {agent.photo ? (
              <img
                src={agent.photo}
                alt={agent.name}
                className={styles.avatar}
              />
            ) : (
              <div className={styles.avatarPlaceholder}>
                {agent.name?.charAt(0) || "D"}
              </div>
            )}
          </div>
          <div>
            <strong className={styles.agentName}>{agent.name}</strong>
            <span className={styles.agentEmail}>{agent.email}</span>
          </div>
        </div>
      ),
    },
    {
      key: "phone",
      header: "Phone",
      render: (agent) => agent.phone || "—",
    },
    {
      key: "vehicle",
      header: "Vehicle",
      render: (agent) => (
        <div className={styles.vehicleInfo}>
          <span className={styles.vehicleType}>
            {agent.vehicleType?.toUpperCase() || "—"}
          </span>
          {agent.vehicleNumber && (
            <span className={styles.vehicleNumber}>{agent.vehicleNumber}</span>
          )}
        </div>
      ),
    },
    {
      key: "deliveries",
      header: "Deliveries",
      align: "center",
      render: (agent) => (
        <div className={styles.deliveryStats}>
          <span className={styles.deliveryCount}>
            {agent.totalDeliveries || 0}
          </span>
          {agent.assignedOrders?.length > 0 && (
            <span className={styles.assignedBadge}>
              {agent.assignedOrders.length} assigned
            </span>
          )}
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (agent) => <StatusBadge status={agent.status || "inactive"} />,
    },
    {
      key: "joined",
      header: "Joined",
      render: (agent) => formatDate(agent.createdAt),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (agent) => (
        <button
          type="button"
          className={styles.viewLink}
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/delivery/${agent._id}`);
          }}
        >
          View &rarr;
        </button>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      {/* Page Header with Custom Action */}
      <div className={styles.headerSection}>
        <PageHeader
          title="Delivery Agents"
          subtitle="Manage delivery agents and track performance"
          count={`${pagination.total} agents`}
        />
        <Button
          variant="primary"
          onClick={() => navigate("/delivery/new")}
          className={styles.addButton}
        >
          Add Agent
        </Button>
      </div>

      <FilterBar>
        <div className={styles.searchWrap}>
          <SearchInput
            value={searchInput}
            onChange={setSearchInput}
            onDebouncedChange={handleDebouncedSearch}
            placeholder="Search by name, email or phone..."
          />
        </div>
        <Select
          label="Status"
          value={status}
          onChange={handleStatusChange}
          placeholder="All statuses"
          options={STATUS_OPTIONS}
        />
        <Select
          label="Vehicle"
          value={vehicleType}
          onChange={handleVehicleChange}
          placeholder="All vehicles"
          options={VEHICLE_OPTIONS}
        />
      </FilterBar>

      <DataTable
        columns={columns}
        data={agents}
        loading={isLoading}
        onRowClick={(agent) => navigate(`/delivery/${agent._id}`)}
        emptyState={
          <EmptyState
            icon={<Truck size={24} />}
            title="No delivery agents found"
            description={
              hasActiveFilters
                ? "Try adjusting your search or filters."
                : "Add your first delivery agent to start managing deliveries."
            }
            action={
              <Button
                variant="primary"
                onClick={() => navigate("/delivery/new")}
              >
                <Plus size={16} />
                Add Agent
              </Button>
            }
          />
        }
      />

      <Pagination
        page={pagination.page}
        pages={pagination.pages}
        total={pagination.total}
        onPageChange={setPage}
      />
    </div>
  );
}

export default DeliveryAgent;
