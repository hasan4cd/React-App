import { useState } from "react";
import styles from "./Login.module.css";
import { auth } from "../firebaseConfig";
import { signInWithEmailAndPassword } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";
import { CheckSquare, Eye, EyeOff, Square } from 'lucide-react';

function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMeChecked, setRememberMeChecked] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            await signInWithEmailAndPassword(auth, email, password);
            alert("Login successful!");
            navigate("/student-list");
        } catch (error) {
            alert(error.message);
        }
    };

    return (
        <div className={styles.container}>
            {/* LEFT SIDE */}
            <div className={styles.left}>
                <div className={styles.logo}>
                    <img src="/img-1.png" alt="logo" />
                </div>

                <h1 className={styles.heading}>
                    WELCOME TO LEARNING <br /> MANAGEMENT SYSTEM
                </h1>

                <div className={styles.illustration}>
                    <img
                        src="https://cdni.iconscout.com/illustration/premium/thumb/teacher-teaching-students-illustration-download-in-svg-png-gif-file-formats--online-class-education-pack-school-illustrations-2912014.png"
                        alt="illustration"
                    />
                </div>
            </div>

            {/* RIGHT SIDE */}
            <div className={styles.right}>
                <form className={styles.formBox} onSubmit={handleLogin}>
                    <h2 className={styles.loginTitle}>LOGIN</h2>

                    <div className={styles.formGroup}>
                        <label>Email:</label>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Password:</label>
                        <div className={styles.passwordField}>
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            <span
                                onClick={() => setShowPassword(!showPassword)}
                                style={{ cursor: "pointer" }}
                            >
                                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                            </span>
                        </div>
                    </div>

                    <div className={styles.options}>
                        <button
                            type="button"
                            className={styles.rememberMe}
                            onClick={() => setRememberMeChecked((prev) => !prev)}
                            aria-pressed={rememberMeChecked}
                            aria-label={rememberMeChecked ? "Disable remember me" : "Enable remember me"}
                        >
                            <span className={styles.rememberCheckboxIcon}>
                                {rememberMeChecked ? <CheckSquare size={18} /> : <Square size={18} />}
                            </span>
                            <span>Remember me</span>
                        </button>
                        <a href="#" className={styles.clickHere}>click here?</a>
                    </div>

                    <button type="submit" className={styles.loginBtn} disabled={!rememberMeChecked}>Login</button>

                    <p className={styles.orText}>Or</p>

                    <div className={styles.signupBox}>
                        <Link to="/signup" className={styles.signupLink}>Sign up</Link>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Login;
