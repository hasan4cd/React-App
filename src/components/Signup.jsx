import { useState } from "react";
import styles from "./Signup.module.css";
import { auth, db } from "../firebaseConfig";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from 'lucide-react';

function Signup() {
    const [showPassword, setShowPassword] = useState(false);
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const handleSignup = async (e) => {
        e.preventDefault();
        try {
            console.log("Starting signup...");
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            console.log("Auth user created:", user.uid);

            // Save additional user details to Firestore
            try {
                // Using addDoc to generate random IDs like -O... (matching user's screenshot style)
                const docRef = await addDoc(collection(db, "students"), {
                    firstName: firstName,
                    lastName: lastName,
                    email: email,
                    uid: user.uid,
                    createdAt: serverTimestamp()
                });
                console.log("Firestore doc created with ID:", docRef.id);
            } catch (fsError) {
                console.error("Firestore Error:", fsError);
                alert("Auth success but Firestore failed: " + fsError.message);
                return;
            }

            alert("Signup successful!");
            navigate("/student-list");
        } catch (error) {
            console.error("Auth Error:", error);
            alert("Signup Error: " + error.message);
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
                <form className={styles.formBox} onSubmit={handleSignup}>
                    <h2 className={styles.signupTitle}>SIGN UP</h2>

                    <div className={styles.formGroup}>
                        <label>First name:</label>
                        <input
                            type="text"
                            placeholder="Enter your first name"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            required
                        />
                    </div>

                    <div className={styles.formGroup}>
                        <label>Last name:</label>
                        <input
                            type="text"
                            placeholder="Enter your last name"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            required
                        />
                    </div>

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

                    <button type="submit" className={styles.signupBtn}>Sign Up</button>

                    <p className={styles.orText}>Or</p>

                    <div className={styles.loginBox}>
                        <a href="/" className={styles.loginLink}>Already have a profile?</a>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Signup;