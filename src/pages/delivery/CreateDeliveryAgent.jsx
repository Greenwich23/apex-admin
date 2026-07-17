// pages/admin/delivery/CreateDeliveryAgent.jsx
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Truck, Upload, X } from "lucide-react";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Select from "../../components/common/Select";
import { useCreateDeliveryAgent } from "../../hooks/useDeliveryAgents";
import { toast } from "react-toastify";
import styles from "./createDeliveryAgent.module.css";

const VEHICLE_OPTIONS = [
  { value: "bike", label: "🏍️ Bike" },
  { value: "car", label: "🚗 Car" },
  { value: "van", label: "🚐 Van" },
  { value: "truck", label: "🚛 Truck" },
];

const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];

function CreateDeliveryAgent() {
  const navigate = useNavigate();
  const createAgent = useCreateDeliveryAgent();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    vehicleType: "",
    vehicleNumber: "",
    status: "active",
  });

  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [errors, setErrors] = useState({});

  // Fix: Handle both event and direct value from Select
  // eslint-disable-next-line no-unused-vars
  const handleChange = (eOrValue) => {
    // Check if it's an event object with target
    if (eOrValue && eOrValue.target) {
      const { name, value } = eOrValue.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
      // Clear error for this field
      if (errors[name]) {
        setErrors((prev) => ({ ...prev, [name]: "" }));
      }
    } else {
      // It's a direct value from Select component
      // We need to figure out which field this belongs to
      // Since Select doesn't pass name, we'll handle it differently
      // The Select component should pass the value directly
      // We'll use the field name from the Select component
    }
  };

  // Separate handler for Select components
  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  // Handler for standard inputs
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Photo size should be less than 5MB");
        return;
      }
      // Validate file type
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        toast.error("Please upload a JPEG, PNG or WebP image");
        return;
      }
      setPhoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setPhoto(null);
    setPhotoPreview(null);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (
      !/^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/.test(
        formData.phone.replace(/\s/g, ""),
      )
    ) {
      newErrors.phone = "Please enter a valid phone number";
    }

    if (!formData.vehicleType) {
      newErrors.vehicleType = "Please select a vehicle type";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the errors before submitting");
      return;
    }

    try {
      // Create FormData for file upload
      const submitData = new FormData();
      submitData.append("name", formData.name);
      submitData.append("email", formData.email);
      submitData.append("phone", formData.phone);
      submitData.append("vehicleType", formData.vehicleType);
      submitData.append("vehicleNumber", formData.vehicleNumber);
      submitData.append("status", formData.status);

      if (photo) {
        submitData.append("photo", photo);
      }

      await createAgent.mutateAsync(submitData);
      navigate("/delivery");
    } catch (error) {
      // Error is handled by the mutation
      console.error("Error creating agent:", error);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <Link to="/delivery" className={styles.backLink}>
          <ArrowLeft size={16} /> Back to Delivery Agents
        </Link>
        <h1 className={styles.pageTitle}>Add New Delivery Agent</h1>
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.grid}>
          {/* Main Form */}
          <Card className={styles.mainCard}>
            <div className={styles.formSection}>
              <h2 className={styles.sectionTitle}>Basic Information</h2>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Full Name <span className={styles.required}>*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Enter agent's full name"
                    className={`${styles.input} ${errors.name ? styles.inputError : ""}`}
                  />
                  {errors.name && (
                    <span className={styles.errorText}>{errors.name}</span>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Email Address <span className={styles.required}>*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="agent@example.com"
                    className={`${styles.input} ${errors.email ? styles.inputError : ""}`}
                  />
                  {errors.email && (
                    <span className={styles.errorText}>{errors.email}</span>
                  )}
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Phone Number <span className={styles.required}>*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="+234 800 000 0000"
                    className={`${styles.input} ${errors.phone ? styles.inputError : ""}`}
                  />
                  {errors.phone && (
                    <span className={styles.errorText}>{errors.phone}</span>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Status</label>
                  <Select
                    value={formData.status}
                    onChange={(value) => handleSelectChange("status", value)}
                    options={STATUS_OPTIONS}
                  />
                </div>
              </div>
            </div>

            <div className={styles.formSection}>
              <h2 className={styles.sectionTitle}>Vehicle Information</h2>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Vehicle Type <span className={styles.required}>*</span>
                  </label>
                  <Select
                    value={formData.vehicleType}
                    onChange={(value) =>
                      handleSelectChange("vehicleType", value)
                    }
                    placeholder="Select vehicle type"
                    options={VEHICLE_OPTIONS}
                  />
                  {errors.vehicleType && (
                    <span className={styles.errorText}>
                      {errors.vehicleType}
                    </span>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Vehicle Number</label>
                  <input
                    type="text"
                    name="vehicleNumber"
                    value={formData.vehicleNumber}
                    onChange={handleInputChange}
                    placeholder="e.g., ABC-123-XYZ"
                    className={styles.input}
                  />
                  <span className={styles.helperText}>
                    Optional: Enter vehicle registration number
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Photo Upload Card */}
          <Card className={styles.photoCard}>
            <h2 className={styles.sectionTitle}>Profile Photo</h2>
            <p className={styles.photoHint}>
              Upload a photo of the delivery agent (optional)
            </p>

            <div className={styles.photoUpload}>
              {photoPreview ? (
                <div className={styles.photoPreview}>
                  <img src={photoPreview} alt="Agent preview" />
                  <button
                    type="button"
                    className={styles.removePhotoBtn}
                    onClick={removePhoto}
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div className={styles.uploadArea}>
                  <input
                    type="file"
                    id="photo"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoChange}
                    className={styles.fileInput}
                  />
                  <label htmlFor="photo" className={styles.uploadLabel}>
                    <Upload size={32} />
                    <span>Click to upload photo</span>
                    <span className={styles.uploadHint}>
                      JPEG, PNG or WebP (max 5MB)
                    </span>
                  </label>
                </div>
              )}
            </div>

            <div className={styles.photoTips}>
              <p className={styles.tipsTitle}>💡 Photo Tips:</p>
              <ul>
                <li>Use a clear, well-lit photo</li>
                <li>Face should be clearly visible</li>
                <li>Professional appearance recommended</li>
              </ul>
            </div>
          </Card>
        </div>

        {/* Form Actions */}
        <div className={styles.formActions}>
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate("/delivery")}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={createAgent.isPending}
            disabled={createAgent.isPending}
          >
            {createAgent.isPending ? "Creating..." : "Create Delivery Agent"}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default CreateDeliveryAgent;
