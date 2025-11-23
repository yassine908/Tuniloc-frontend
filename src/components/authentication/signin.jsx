import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';

const Signin = () => {
  const navigate=useNavigate();
  const { register, handleSubmit } = useForm();

  const onSubmit = async (data) => {
    console.log("Sign in submitted:", data);
    
    try {
      const res = await fetch("http://127.0.0.1:8000/api/authenticate", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify(data),
      });
      
      const result = await res.json();
      console.log(result);
      
      // Vérifier le statut HTTP
      if (res.ok) {
      toast.success("Connexion réussie!");

      // 👉 Stocker le token (optionnel)
      localStorage.setItem("token", result.token);

      // 👉 Vérifier le rôle
      if (result.role === "admin") {
        navigate("/dashboard");      // page admin
      } else {
        navigate("/main");         // page client
      }

    } else {
      toast.error("Email ou mot de passe invalide");
    }
  } catch (error) {
    toast.error("Erreur de connexion au serveur");
    console.error(error);
  }
  };

  return (
    <div className="signin-container">
      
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
        <ToastContainer />
      </form>
      
    </div>
  );
};

export default Signin;