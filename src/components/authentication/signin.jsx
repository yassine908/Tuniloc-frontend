import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import { useContext } from "react";
import { Authcontext } from "./Auth";
import 'react-toastify/dist/ReactToastify.css';

const Signin = () => {
  const navigate = useNavigate();
  const { login } = useContext(Authcontext);
  const { register, handleSubmit } = useForm();

  const onSubmit = async (data) => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/authenticate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      // Vérifier si la requête a réussi
      if (!res.ok || !result.status) {
        toast.error(result.message || "Erreur d'authentification");
        return;
      }

      // 🔑 Le rôle se trouve dans result.user.role selon votre API
      if (!result.user || !result.user.role) {
        toast.error("Données utilisateur incomplètes");
        return;
      }

      // Stocker les infos utilisateur
      const userData = {
        id: result.user.id,
        token: result.token,
        role: result.user.role,
        email: result.user.email,
        name: result.user.name,
      };

      login(userData);
      toast.success("Connexion réussie !");

      // Redirection selon rôle
      const roleRoutes = {
        admin: "/admin/adminhomepage",
        client: "/client/clienthomepage",
        partner: "/partner/partnerhomepage",
      };

      const redirectPath = roleRoutes[result.user.role.toLowerCase()];

      if (redirectPath) {
        setTimeout(() => navigate(redirectPath), 500);
      } else {
        toast.error(`Rôle utilisateur inconnu: ${result.user.role}`);
      }

    } catch (error) {
      console.error("❌ Login error:", error);
    }
  };

  return (
    <div className="signin-container">
      <ToastContainer />
      <div className="signin-header">
        <h1 className="signin-title">Welcome Back</h1>
        <p className="signin-subtitle">Sign in to your account</p>
      </div>

      <form className="signin-form" onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group">
          <input
            type="email"
            placeholder="Email address"
            className="form-input"
            {...register("email", { required: true })}
          />
        </div>

        <div className="form-group">
          <input
            type="password"
            placeholder="Password"
            className="form-input"
            {...register("password", { required: true })}
          />
        </div>

        <div className="form-options">
          <label className="remember-me">
            <input type="checkbox" />
            <span>Remember me</span>
          </label>
          <a href="#" className="forgot-password">
            Forgot password?
          </a>
        </div>

        <button type="submit" className="submit-btn">
          Sign In
        </button>

        <div className="signup-link">
          Don't have an account? <Link to="/auth/signup">Create account</Link>
        </div>
      </form>
    </div>
  );
};

export default Signin;