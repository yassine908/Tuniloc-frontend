import React from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { ToastContainer, toast } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';

const Signup = () => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const password = watch("password");

  const onSubmit = async (data) => {
    console.log("Form submitted:", data);

    try {
      const res = await fetch("http://127.0.0.1:8000/api/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: data.fullname,
          email: data.email,
          password: data.password,
          password_confirmation: data.confirmPassword,
        }),
      });

      const result = await res.json();
      console.log(result);

      if (result.status === "success") {
        toast.success("account creeated")
      } else {
        toast.error(result.errors);
      }
    } catch (error) {
      console.log(error);
      toast.error("Server error");
    }
  };

  return (
    <div className="register-container">
      
      <div className="register-wrapper">
        <div className="register-form">
          <div className="form-header">
            <h2>Create Account</h2>
            <p>Join us today - it's quick and easy</p>
          </div>
          <ToastContainer/>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="form-body">
              {/* FULL NAME */}
              <div className="input-group">
                <input
                  type="text"
                  placeholder="Full Name"
                  {...register("fullname", {
                    required: "Full name is required",
                    minLength: {
                      value: 2,
                      message: "Full name must be at least 2 characters",
                    },
                  })}
                />
                {errors.fullname && (
                  <span className="error-message">
                    {errors.fullname.message}
                  </span>
                )}
              </div>

              {/* EMAIL */}
              <div className="input-group">
                <input
                  type="email"
                  placeholder="Email address"
                  {...register("email", {
                    required: "Email is required",
                  })}
                />
                {errors.email && (
                  <span className="error-message">{errors.email.message}</span>
                )}
              </div>

              {/* PASSWORD */}
              <div className="input-group">
                <input
                  type="password"
                  placeholder="Password"
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters",
                    },
                  })}
                />
                {errors.password && (
                  <span className="error-message">
                    {errors.password.message}
                  </span>
                )}
              </div>

              {/* CONFIRM PASSWORD */}
              <div className="input-group">
                <input
                  type="password"
                  placeholder="Confirm Password"
                  {...register("confirmPassword", {
                    required: "Please confirm your password",
                    validate: (value) =>
                      value === password || "Passwords do not match",
                  })}
                />
                {errors.confirmPassword && (
                  <span className="error-message">
                    {errors.confirmPassword.message}
                  </span>
                )}
              </div>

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
