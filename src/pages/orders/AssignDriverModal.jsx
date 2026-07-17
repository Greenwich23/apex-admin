// pages/admin/orders/AssignDriverModal.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Truck, X, Check, User, Phone, MapPin } from "lucide-react";
import Modal from "../../components/common/Modal";
import Button from "../../components/common/Button";
import StatusBadge from "../../components/common/StatusBadge";
import {
  useDeliveryAgents,
  useAssignDeliveryAgent,
} from "../../hooks/useDeliveryAgents";
import { toast } from "react-toastify";
import styles from "./assignDriverModal.module.css";

const AssignDriverModal = ({ isOpen, onClose, orderId, onSuccess }) => {
  const navigate = useNavigate();
  const [selectedAgent, setSelectedAgent] = useState("");

  // Get active delivery agents
  const { data: agentsData, isLoading: agentsLoading } = useDeliveryAgents({
    status: "active",
    limit: 100,
  });

  const assignAgent = useAssignDeliveryAgent();

  const agents = agentsData?.data?.agents || [];

  const handleAssign = async () => {
    if (!selectedAgent) {
      toast.error("Please select a delivery agent");
      return;
    }

    try {
      await assignAgent.mutateAsync({
        orderId: orderId,
        agentId: selectedAgent,
      });

      // The mutation's onSuccess will handle the toast
      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      // Error handled by mutation
      console.error("Assignment error:", error);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className={styles.modalTitle}>
          <Truck size={20} />
          Assign Delivery Agent
        </div>
      }
      footer={
        <div className={styles.modalFooter}>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleAssign}
            disabled={!selectedAgent || assignAgent.isPending}
            loading={assignAgent.isPending}
          >
            {assignAgent.isPending ? "Assigning..." : "Assign Driver"}
          </Button>
        </div>
      }
    >
      <div className={styles.modalBody}>
        <p className={styles.modalSubtitle}>
          Select a delivery agent to assign to this order. The agent will
          receive an email with delivery details.
        </p>

        {agentsLoading ? (
          <div className={styles.loadingState}>
            <div className={styles.spinner}></div>
            <p>Loading available agents...</p>
          </div>
        ) : agents.length === 0 ? (
          <div className={styles.noAgents}>
            <Truck size={48} />
            <h4>No Active Delivery Agents</h4>
            <p>
              You need to add at least one active delivery agent before
              assigning orders.
            </p>
            <Button variant="primary" onClick={() => navigate("/delivery/new")}>
              Add Delivery Agent
            </Button>
          </div>
        ) : (
          <div className={styles.agentList}>
            {agents.map((agent) => (
              <div
                key={agent._id}
                className={`${styles.agentCard} ${
                  selectedAgent === agent._id ? styles.agentSelected : ""
                }`}
                onClick={() => setSelectedAgent(agent._id)}
              >
                <div className={styles.agentInfo}>
                  <div className={styles.agentAvatar}>
                    {agent.photo ? (
                      <img src={agent.photo} alt={agent.name} />
                    ) : (
                      <span>{agent.name?.charAt(0) || "D"}</span>
                    )}
                  </div>
                  <div className={styles.agentDetails}>
                    <div className={styles.agentNameRow}>
                      <span className={styles.agentName}>{agent.name}</span>
                      <StatusBadge status={agent.status} />
                    </div>
                    <div className={styles.agentMeta}>
                      <span>
                        <Phone size={14} /> {agent.phone || "N/A"}
                      </span>
                      <span>
                        🚗 {agent.vehicleType?.toUpperCase() || "N/A"}
                      </span>
                      {agent.vehicleNumber && (
                        <span>#{agent.vehicleNumber}</span>
                      )}
                    </div>
                    <div className={styles.agentStats}>
                      <span>📦 {agent.totalDeliveries || 0} deliveries</span>
                      {agent.assignedOrders?.length > 0 && (
                        <span className={styles.activeBadge}>
                          {agent.assignedOrders.length} active
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                {selectedAgent === agent._id && (
                  <div className={styles.agentCheck}>
                    <Check size={20} />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default AssignDriverModal;
