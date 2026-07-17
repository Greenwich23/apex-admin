import { useState } from "react";
import { DollarSign, Package, ShoppingBag, Users, Inbox } from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import Card from "../components/common/Card";
import Button from "../components/common/Button";
import StatusBadge from "../components/common/StatusBadge";
import StatCard from "../components/dashboard/StatCard";
import SearchInput from "../components/common/SearchInput";
import FilterBar from "../components/common/FilterBar";
import Select from "../components/common/Select";
import Pagination from "../components/common/Pagination";
import DataTable from "../components/common/DataTable";
import EmptyState from "../components/common/EmptyState";
import Modal from "../components/common/Modal";
import ConfirmModal from "../components/common/ConfirmModal";
import Drawer from "../components/common/Drawer";
import styles from "./_ComponentsDemo.module.css";

const SAMPLE_ROWS = [
  { _id: "1", name: "Eseosa Owen", email: "omobill2000@gmail.com", status: "completed", total: 5500 },
  { _id: "2", name: "Daniel Ajide", email: "jesulobadaniel1@gmail.com", status: "in_progress", total: 34500 },
  { _id: "3", name: "Cisco Alfa", email: "alfaxrated@gmail.com", status: "cancelled", total: 2500 },
  { _id: "4", name: "Enonche Owoicho", email: "oenonche@gmail.com", status: "shipped", total: 10500 },
  { _id: "5", name: "Edeh Chukwudi", email: "goldmidas481@gmail.com", status: "pending", total: 7200 },
];

const COLUMNS = [
  {
    key: "name",
    header: "Name",
    render: (row) => <strong className={styles.emphasis}>{row.name}</strong>,
  },
  { key: "email", header: "Email" },
  {
    key: "status",
    header: "Status",
    render: (row) => <StatusBadge status={row.status} />,
  },
  {
    key: "total",
    header: "Total",
    align: "right",
    render: (row) => `₦${row.total.toLocaleString()}`,
  },
  {
    key: "actions",
    header: "Actions",
    align: "right",
    render: () => <a className={styles.detailsLink}>Details &rarr;</a>,
  },
];

function _ComponentsDemo() {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(2);
  const [loadingTable, setLoadingTable] = useState(false);
  const [showEmpty, setShowEmpty] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  function handleConfirm() {
    setConfirmLoading(true);
    setTimeout(() => {
      setConfirmLoading(false);
      setConfirmOpen(false);
    }, 1200);
  }

  return (
    <div className={styles.page}>
      {/* Temporary route for visually verifying src/components/common — remove once feature pages consume these directly. */}
      <PageHeader
        title="Components Demo"
        subtitle="Temporary route for verifying the shared component library"
        count="16 components"
        actions={
          <>
            <Button variant="secondary" onClick={() => setLoadingTable((v) => !v)}>
              Toggle Table Loading
            </Button>
            <Button variant="secondary" onClick={() => setShowEmpty((v) => !v)}>
              Toggle Empty State
            </Button>
          </>
        }
      />

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Stat Cards</h2>
        <div className={styles.statGrid}>
          <StatCard label="Revenue" value="₦482,000" icon={<DollarSign size={18} />} iconTint="green" footer="+12% this month" />
          <StatCard label="Orders" value="128" icon={<ShoppingBag size={18} />} iconTint="orange" />
          <StatCard label="Products" value="17" icon={<Package size={18} />} iconTint="blue" />
          <StatCard label="Customers" value="7" icon={<Users size={18} />} iconTint="navy" />
        </div>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Buttons</h2>
        <Card>
          <div className={styles.buttonRow}>
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="primary" loading>
              Loading
            </Button>
            <Button variant="primary" disabled>
              Disabled
            </Button>
            <Button variant="primary" size="sm">
              Small
            </Button>
            <Button variant="primary" size="lg">
              Large
            </Button>
          </div>
        </Card>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Status Badges</h2>
        <Card>
          <div className={styles.badgeRow}>
            <StatusBadge status="completed" />
            <StatusBadge status="in_progress" />
            <StatusBadge status="cancelled" />
            <StatusBadge status="shipped" />
            <StatusBadge status="pending" />
            <StatusBadge status="unknown_value" />
            <StatusBadge status="Custom" variant="navy" />
          </div>
        </Card>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Search, Filters &amp; Table</h2>

        <FilterBar>
          <div className={styles.searchWrap}>
            <SearchInput
              value={search}
              onChange={setSearch}
              onDebouncedChange={setDebouncedSearch}
              placeholder="Search by name, email or reference..."
            />
          </div>
          <Select
            label="Status"
            value={statusFilter}
            onChange={setStatusFilter}
            placeholder="All statuses"
            options={[
              { value: "completed", label: "Completed" },
              { value: "in_progress", label: "In Progress" },
              { value: "cancelled", label: "Cancelled" },
            ]}
          />
        </FilterBar>

        <p className={styles.debugLine}>
          Debounced search value: <code>{debouncedSearch || "(empty)"}</code>
        </p>

        <DataTable
          columns={COLUMNS}
          data={showEmpty ? [] : SAMPLE_ROWS}
          loading={loadingTable}
          emptyState={
            <EmptyState
              icon={<Inbox size={24} />}
              title="No records found"
              description="Try adjusting your search or filters."
            />
          }
        />

        <Pagination page={page} pages={5} total={47} onPageChange={setPage} />
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Overlays</h2>
        <Card>
          <div className={styles.buttonRow}>
            <Button variant="primary" onClick={() => setModalOpen(true)}>
              Open Modal
            </Button>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>
              Open ConfirmModal
            </Button>
            <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
              Open Drawer
            </Button>
          </div>
        </Card>
      </section>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Sample Modal"
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={() => setModalOpen(false)}>
              Save
            </Button>
          </>
        }
      >
        <p>
          This is a sample modal body. It closes on Escape, on overlay click,
          or via the buttons below.
        </p>
      </Modal>

      <ConfirmModal
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirm}
        title="Delete item?"
        message="This action cannot be undone. Are you sure you want to continue?"
        confirmLabel="Delete"
        loading={confirmLoading}
      />

      <Drawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} title="Order Detail">
        <p>Sample drawer content — this is where order/ticket details render later.</p>
      </Drawer>
    </div>
  );
}

export default _ComponentsDemo;
