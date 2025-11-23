import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";

const Signup = () => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      firstName: "",
      surname: "",
      email: "",
      password: "",
      birthDay: "1",
      birthMonth: "January",
      birthYear: "1990",
      statut: "",
    },
  });

  const [imagePreview, setImagePreview] = useState(null);
  const [imageFile, setImageFile] = useState(null);

  // Watch statut pour afficher conditionnellement l'upload
  const statutValue = watch("statut");

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setImageFile(file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = (data) => {
    if (data.statut === "Propriétaire" && !imageFile) {
      alert("Please upload an identity verification image.");
      return;
    }

    const formData = {
      ...data,
      image: imageFile,
    };

    console.log(formData);
    alert("Formulaire soumis avec succès !");
  };

  return (
    <div className="register-container">
      <div className="register-wrapper">
        <div className="register-form">
          <div className="form-header">
            <h2>Create Account</h2>
            <p>Join us today - it's quick and easy</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="form-body">
              <div className="name-fields">
                <div className="input-group">
                  <input
                    type="text"
                    placeholder="First name"
                    {...register("firstName", {
                      required: "First name is required",
                      minLength: {
                        value: 2,
                        message: "First name must be at least 2 characters",
                      },
                    })}
                  />
                  {errors.firstName && (
                    <span className="error-message">{errors.firstName.message}</span>
                  )}
                </div>
                <div className="input-group">
                  <input
                    type="text"
                    placeholder="Surname"
                    {...register("surname", {
                      required: "Surname is required",
                      minLength: {
                        value: 2,
                        message: "Surname must be at least 2 characters",
                      },
                    })}
                  />
                  {errors.surname && (
                    <span className="error-message">{errors.surname.message}</span>
                  )}
                </div>
              </div>

              <div className="input-group">
                <input
                  type="email"
                  placeholder="Email address"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address",
                    },
                  })}
                />
                {errors.email && (
                  <span className="error-message">{errors.email.message}</span>
                )}
              </div>

              <div className="input-group">
                <input
                  type="password"
                  placeholder="Create password"
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 8,
                      message: "Password must be at least 8 characters",
                    },
                    pattern: {
                      value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                      message: "Password must contain uppercase, lowercase and number",
                    },
                  })}
                />
                {errors.password && (
                  <span className="error-message">{errors.password.message}</span>
                )}
              </div>

              <div className="dob-section">
                <label>Date of Birth</label>
                <div className="dob-selects">
                  <select {...register("birthDay")}>
                    {[...Array(31).keys()].map((d) => (
                      <option key={d + 1} value={d + 1}>
                        {d + 1}
                      </option>
                    ))}
                  </select>
                  <select {...register("birthMonth")}>
                    {[
                      "January",
                      "February",
                      "March",
                      "April",
                      "May",
                      "June",
                      "July",
                      "August",
                      "September",
                      "October",
                      "November",
                      "December",
                    ].map((month) => (
                      <option key={month} value={month}>
                        {month}
                      </option>
                    ))}
                  </select>
                  <select {...register("birthYear")}>
                    {Array.from({ length: 100 }, (_, i) => 2025 - i).map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="statut-section">
                <label>Account Type</label>
                <div className="statut-options">
                  <label className={`statut-card ${statutValue === "Client" ? "active" : ""}`}>
                    <input
                      type="radio"
                      value="Client"
                      {...register("statut", {
                        required: "Please select an account type",
                      })}
                    />
                    <span>Client</span>
                  </label>
                  <label
                    className={`statut-card ${statutValue === "Propriétaire" ? "active" : ""}`}
                  >
                    <input
                      type="radio"
                      value="Propriétaire"
                      {...register("statut", {
                        required: "Please select an account type",
                      })}
                    />
                    <span>Propriétaire</span>
                  </label>
                </div>
                {errors.statut && (
                  <span className="error-message">{errors.statut.message}</span>
                )}
              </div>

              {statutValue === "Propriétaire" && (
                <div className="upload-section">
                  <label>Identity Verification</label>
                  <div className="upload-area">
                    <label htmlFor="image" className="upload-label">
                      <svg
                        className="upload-icon"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                        />
                      </svg>
                      <p>Click to upload or drag and drop</p>
                      <input
                        type="file"
                        name="image"
                        id="image"
                        accept="image/*"
                        onChange={handleImageChange}
                      />
                    </label>
                    {imagePreview && (
                      <div className="image-preview">
                        <img src={imagePreview} alt="Preview" />
                        <span className="upload-badge">Uploaded ✓</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <button type="submit" className="signup-btn">
                Create Account
              </button>

              <p className="login-link">
                Already have an account? <Link to="/auth/signin">Sign in</Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Signup;