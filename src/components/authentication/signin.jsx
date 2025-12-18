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
      console.log("API Response:", result);
      
      if (res.ok) {
        toast.success("Connexion réussie!");

        // Stocker les infos utilisateur
        const userData = {
          id: result.id,
          token: result.token,
          role: result.role,
          email: data.email,
        };

        console.log("Logging in with userData:", userData);
        login(userData);

        
        if (result.role === "admin") {
          navigate("/admin/adminhomepage"); 

          
        } else if (result.role === "client") {
          navigate("/client/clienthomepage");
        }
        else if(result.role== "partner"){
          navigate("/partner/partnerhomepage")

        }
        else {
          toast.error("Rôle utilisateur non reconnu");
        }

      } else {
        toast.error(result.message || "Email ou mot de passe invalide");
      }
    } catch (error) {
      toast.error("Erreur de connexion au serveur");
      console.error("Login error:", error);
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