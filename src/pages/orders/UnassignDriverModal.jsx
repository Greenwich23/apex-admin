// pages/admin/orders/UnassignConfirmModal.jsx
import Modal from "../../components/common/Modal";
import Button from "../../components/common/Button";
import { AlertTriangle } from "lucide-react";
import styles from "./unassignDriverModal.module.css";

const UnassignConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  agentName,
  loading,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className={styles.modalTitle}>
          <AlertTriangle size={20} className={styles.warningIcon} />
          Unassign Delivery Agent?
        </div>
      }
      footer={
        <div className={styles.modalFooter}>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={onConfirm}
            loading={loading}
            disabled={loading}
          >
            {loading ? "Unassigning..." : "Unassign Driver"}
          </Button>
        </div>
      }
    >
      <div className={styles.modalBody}>
        <p>
          Are you sure you want to unassign <strong>{agentName}</strong> from
          this order?
        </p>
        <p className={styles.warningText}>
          This will remove the driver from this delivery and reset the delivery
          status to "pending".
        </p>
      </div>
    </Modal>
  );
};

export default UnassignConfirmModal;
