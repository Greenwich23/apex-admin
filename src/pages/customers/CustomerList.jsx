import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Users } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import SearchInput from "../../components/common/SearchInput";
import FilterBar from "../../components/common/FilterBar";
import Select from "../../components/common/Select";
import DataTable from "../../components/common/DataTable";
import Pagination from "../../components/common/Pagination";
import StatusBadge from "../../components/common/StatusBadge";
import EmptyState from "../../components/common/EmptyState";
import { useCustomers } from "../../hooks/useCustomers";
import { formatDate } from "../../utils/formatDate";
import styles from "./CustomerList.module.css";

const STATUS_OPTIONS = [
  { value: "true", label: "Active" },
  { value: "false", label: "Inactive" },
];

const LIMIT = 20;

function CustomerList() {
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [isActive, setIsActive] = useState("");
  const [page, setPage] = useState(1);

  const filters = { page, limit: LIMIT, search, isActive };
  const { data, isLoading } = useCustomers(filters);

  const customers = data?.data?.customers || [];
  const pagination = data?.data?.pagination || { total: 0, page: 1, pages: 1 };

  function handleDebouncedSearch(value) {
    setSearch(value);
    setPage(1);
  }

  function handleStatusChange(value) {
    setIsActive(value);
    setPage(1);
  }

  const hasActiveFilters = Boolean(search || isActive);

  const columns = [
    {
      key: "name",
      header: "Name",
      render: (customer) => (
        <div className={styles.nameCell}>
          <strong>{customer.name}</strong>
          {customer.isVerified && (
            <span className={styles.verifiedBadge}>Verified</span>
          )}
        </div>
      ),
    },
    { key: "email", header: "Email" },
    {
      key: "phone",
      header: "Phone",
      render: (customer) => customer.phone || "—",
    },
    {
      key: "status",
      header: "Status",
      render: (customer) => <StatusBadge status={customer.isActive ? "active" : "inactive"} />,
    },
    {
      key: "joined",
      header: "Joined",
      render: (customer) => formatDate(customer.createdAt),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (customer) => (
        <button
          type="button"
          className={styles.viewLink}
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/customers/${customer._id}`);
          }}
        >
          View &rarr;
        </button>
      ),
    },
  ];

  return (
    <div className={styles.page}>
      <PageHeader
        title="Customers"
        subtitle="View and manage registered customers"
        count={`${pagination.total} customers`}
      />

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
          value={isActive}
          onChange={handleStatusChange}
          placeholder="All statuses"
          options={STATUS_OPTIONS}
        />
      </FilterBar>

      <DataTable
        columns={columns}
        data={customers}
        loading={isLoading}
        onRowClick={(customer) => navigate(`/customers/${customer._id}`)}
        emptyState={
          <EmptyState
            icon={<Users size={24} />}
            title="No customers found"
            description={
              hasActiveFilters
                ? "Try adjusting your search or filters."
                : "Customers will appear here once they register."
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

export default CustomerList;
