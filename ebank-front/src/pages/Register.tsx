import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/api';
import { UserPlus, Lock, User, ArrowLeft, Mail, Shield } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        confirmPassword: '',
        email: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError("Les mots de passe ne correspondent pas");
            return;
        }

        if (formData.password.length < 6) {
            setError("Le mot de passe doit contenir au moins 6 caractères");
            return;
        }

        setLoading(true);

        try {
            await authService.register({
                login: formData.username,
                password: formData.password
            });
            setSuccess(true);
            setTimeout(() => navigate('/login'), 3000);
        } catch (err: any) {
            setError(err.response?.data || "Erreur lors de l'inscription");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-vh-100 d-flex align-items-center" style={{
            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            fontFamily: "'Inter', sans-serif"
        }}>
            <div className="container">
                <div className="row justify-content-center">
                    <div className="col-md-8 col-lg-6">
                        <div className="card border-0 shadow-lg rounded-4 overflow-hidden">
                            {/* Header avec gradient */}
                            <div className="py-4 px-5 text-white" style={{
                                background: 'linear-gradient(135deg, #6a11cb 0%, #2575fc 100%)'
                            }}>
                                <Link to="/login" className="text-white text-decoration-none d-inline-flex align-items-center mb-3">
                                    <ArrowLeft size={20} className="me-2" />
                                    Retour à la connexion
                                </Link>
                                <div className="d-flex align-items-center">
                                    <div className="bg-white/20 p-3 rounded-circle me-3">
                                        <UserPlus size={28} />
                                    </div>
                                    <div>
                                        <h2 className="h3 fw-bold mb-0">Créer votre compte</h2>
                                        <p className="mb-0 opacity-90">Rejoignez notre plateforme bancaire sécurisée</p>
                                    </div>
                                </div>
                            </div>

                            <div className="card-body p-4 p-lg-5">
                                {success ? (
                                    <div className="text-center py-5">
                                        <div className="bg-success bg-opacity-10 p-4 rounded-circle d-inline-flex mb-4">
                                            <Shield size={48} className="text-success" />
                                        </div>
                                        <h3 className="fw-bold text-success mb-3">Compte créé avec succès !</h3>
                                        <p className="text-muted mb-4">
                                            Votre compte a été créé. Redirection vers la page de connexion...
                                        </p>
                                        <div className="spinner-border text-primary" role="status">
                                            <span className="visually-hidden">Chargement...</span>
                                        </div>
                                    </div>
                                ) : (
                                    <form onSubmit={handleRegister}>
                                        {error && (
                                            <div className="alert alert-danger d-flex align-items-center rounded-3" role="alert">
                                                <i className="bi bi-exclamation-triangle-fill me-2"></i>
                                                <div>{error}</div>
                                            </div>
                                        )}

                                        <div className="row g-3 mb-4">
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold text-dark">
                                                    <User size={16} className="me-2 text-primary" />
                                                    Identifiant *
                                                </label>
                                                <div className="input-group shadow-sm">
                                                    <span className="input-group-text bg-light border-end-0">
                                                        <User size={18} className="text-muted" />
                                                    </span>
                                                    <input
                                                        type="text"
                                                        name="username"
                                                        className="form-control border-start-0"
                                                        placeholder="ex: monPseudo"
                                                        value={formData.username}
                                                        onChange={handleChange}
                                                        required
                                                    />
                                                </div>
                                                <small className="text-muted">Minimum 3 caractères</small>
                                            </div>

                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold text-dark">
                                                    <Mail size={16} className="me-2 text-primary" />
                                                    Email (optionnel)
                                                </label>
                                                <div className="input-group shadow-sm">
                                                    <span className="input-group-text bg-light border-end-0">
                                                        <Mail size={18} className="text-muted" />
                                                    </span>
                                                    <input
                                                        type="email"
                                                        name="email"
                                                        className="form-control border-start-0"
                                                        placeholder="votre@email.com"
                                                        value={formData.email}
                                                        onChange={handleChange}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="row g-3 mb-4">
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold text-dark">
                                                    <Lock size={16} className="me-2 text-primary" />
                                                    Mot de passe *
                                                </label>
                                                <div className="input-group shadow-sm">
                                                    <span className="input-group-text bg-light border-end-0">
                                                        <Lock size={18} className="text-muted" />
                                                    </span>
                                                    <input
                                                        type="password"
                                                        name="password"
                                                        className="form-control border-start-0"
                                                        placeholder="Min. 6 caractères"
                                                        value={formData.password}
                                                        onChange={handleChange}
                                                        required
                                                    />
                                                </div>
                                            </div>

                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold text-dark">
                                                    <Lock size={16} className="me-2 text-primary" />
                                                    Confirmer le mot de passe *
                                                </label>
                                                <div className="input-group shadow-sm">
                                                    <span className="input-group-text bg-light border-end-0">
                                                        <Lock size={18} className="text-muted" />
                                                    </span>
                                                    <input
                                                        type="password"
                                                        name="confirmPassword"
                                                        className="form-control border-start-0"
                                                        placeholder="Répétez le mot de passe"
                                                        value={formData.confirmPassword}
                                                        onChange={handleChange}
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Password Requirements */}
                                        <div className="card border-0 bg-light mb-4">
                                            <div className="card-body p-3">
                                                <h6 className="fw-semibold mb-2">Exigences de sécurité :</h6>
                                                <ul className="list-unstyled mb-0 small">
                                                    <li className={`mb-1 ${formData.password.length >= 6 ? 'text-success' : 'text-muted'}`}>
                                                        <i className={`bi ${formData.password.length >= 6 ? 'bi-check-circle-fill' : 'bi-circle'} me-2`}></i>
                                                        Au moins 6 caractères
                                                    </li>
                                                    <li className="text-muted small">
                                                        <i className="bi bi-circle me-2"></i>
                                                        Recommandé : Majuscule, minuscule, chiffre et caractère spécial
                                                    </li>
                                                </ul>
                                            </div>
                                        </div>

                                        {/* Terms Checkbox */}
                                        <div className="form-check mb-4">
                                            <input
                                                className="form-check-input"
                                                type="checkbox"
                                                id="terms"
                                                required
                                            />
                                            <label className="form-check-label small text-muted" htmlFor="terms">
                                                J'accepte les <a href="#" className="text-decoration-none">Conditions Générales</a> et la <a href="#" className="text-decoration-none">Politique de confidentialité</a>
                                            </label>
                                        </div>

                                        <button
                                            type="submit"
                                            className="btn btn-primary w-100 py-3 fw-bold shadow-lg rounded-3"
                                            disabled={loading}
                                            style={{
                                                background: 'linear-gradient(135deg, #6a11cb 0%, #2575fc 100%)',
                                                border: 'none'
                                            }}
                                        >
                                            {loading ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2"></span>
                                                    Création en cours...
                                                </>
                                            ) : (
                                                <>
                                                    <UserPlus size={20} className="me-2" />
                                                    Créer mon compte
                                                </>
                                            )}
                                        </button>
                                    </form>
                                )}

                                {/* Footer Links */}
                                <div className="text-center mt-4 pt-3 border-top">
                                    <p className="text-muted small mb-2">
                                        Déjà inscrit ?{' '}
                                        <Link to="/login" className="text-primary fw-semibold text-decoration-none">
                                            Connectez-vous ici
                                        </Link>
                                    </p>
                                    <p className="text-muted small mb-0">
                                        <Shield size={14} className="me-1" />
                                        Certifié sécurité bancaire ISO 27001
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;