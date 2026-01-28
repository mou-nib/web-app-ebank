import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/api';
import { Lock, User, LogIn, Building2, Eye, EyeOff, Smartphone, Globe } from 'lucide-react';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const data = await authService.login({ login: username, password });

            localStorage.setItem('token', data.token);
            localStorage.setItem('roles', JSON.stringify(data.roles));
            localStorage.setItem('login', data.login);

            if (rememberMe) {
                localStorage.setItem('rememberedUser', username);
            }

            if (data.roles.includes('AGENT_GUICHET')) {
                navigate('/admin');
            } else {
                navigate('/client');
            }

        } catch (err) {
            setError("Identifiant ou mot de passe incorrect");
        } finally {
            setLoading(false);
        }
    };

    // Récupérer l'utilisateur mémorisé si existant
    useState(() => {
        const remembered = localStorage.getItem('rememberedUser');
        if (remembered) {
            setUsername(remembered);
            setRememberMe(true);
        }
    });

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center p-3"
             style={{
                 backgroundColor: '#5D6475',
                 fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
             }}>

            {/* Container principal responsive */}
            <div className="container-fluid">
                <div className="row justify-content-center align-items-center">

                    {/* Carte de connexion - S'adapte à toutes les tailles */}
                    <div className="col-12 col-sm-10 col-md-8 col-lg-6 col-xl-5 col-xxl-4">
                        <div className="card border-0 shadow-lg rounded-4 overflow-hidden">

                            {/* Header avec logo - Optimisé mobile */}
                            <div className="card-header bg-white text-center py-4 px-3 px-sm-4">
                                <div className="d-flex flex-column align-items-center">
                                    <div className="bg-primary p-3 rounded-circle shadow-sm mb-3"
                                         style={{ width: '70px', height: '70px' }}>
                                        <Building2 size={32} className="text-white" />
                                    </div>
                                    <h2 className="fw-bold text-dark mb-1 fs-3 fs-sm-2">eBank Pro</h2>
                                    <p className="text-muted mb-0 small d-none d-sm-block">
                                        Accédez à votre espace bancaire sécurisé
                                    </p>
                                    <p className="text-muted mb-0 small d-block d-sm-none">
                                        Espace bancaire sécurisé
                                    </p>
                                </div>
                            </div>

                            {/* Corps du formulaire */}
                            <div className="card-body p-3 p-sm-4 p-md-5">

                                {/* Message d'erreur */}
                                {error && (
                                    <div className="alert alert-danger alert-dismissible fade show d-flex align-items-center rounded-3 mb-4 py-2" role="alert">
                                        <div className="d-flex align-items-center w-100">
                                            <i className="bi bi-exclamation-triangle-fill text-danger me-2 fs-5"></i>
                                            <div className="flex-grow-1 small">{error}</div>
                                            <button type="button" className="btn-close btn-close-sm"
                                                    onClick={() => setError('')}></button>
                                        </div>
                                    </div>
                                )}

                                {/* Formulaire */}
                                <form onSubmit={handleLogin}>

                                    {/* Champ identifiant */}
                                    <div className="mb-4">
                                        <label className="form-label fw-semibold text-dark mb-2 small">
                                            <User size={16} className="me-2 text-primary" />
                                            Login
                                        </label>
                                        <div className="input-group input-group-lg shadow-sm rounded-3">
                                            <span className="input-group-text bg-white border-end-0 ps-3">
                                                <User size={20} className="text-muted" />
                                            </span>
                                            <input
                                                type="text"
                                                className="form-control border-start-0 ps-2 ps-sm-3"
                                                placeholder="Votre login"
                                                value={username}
                                                onChange={(e) => setUsername(e.target.value)}
                                                required
                                                style={{ height: '52px' }}
                                            />
                                        </div>
                                    </div>

                                    {/* Champ mot de passe */}
                                    <div className="mb-4">
                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                            <label className="form-label fw-semibold text-dark mb-0 small">
                                                <Lock size={16} className="me-2 text-primary" />
                                                Mot de passe
                                            </label>
                                            <Link to="/forgot-password"
                                                  className="text-decoration-none text-primary small">
                                                Mot de passe oublié ?
                                            </Link>
                                        </div>
                                        <div className="input-group input-group-lg shadow-sm rounded-3">
                                            <span className="input-group-text bg-white border-end-0 ps-3">
                                                <Lock size={20} className="text-muted" />
                                            </span>
                                            <input
                                                type={showPassword ? "text" : "password"}
                                                className="form-control border-start-0 border-end-0 ps-2 ps-sm-3"
                                                placeholder="Votre mot de passe"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                required
                                                style={{ height: '52px' }}
                                            />
                                            <button
                                                type="button"
                                                className="input-group-text bg-white border-start-0 pe-3"
                                                onClick={() => setShowPassword(!showPassword)}
                                            >
                                                {showPassword ?
                                                    <EyeOff size={20} className="text-muted" /> :
                                                    <Eye size={20} className="text-muted" />
                                                }
                                            </button>
                                        </div>
                                    </div>

                                    {/* Option "Se souvenir de moi" */}
                                    <div className="form-check mb-4">
                                        <input
                                            className="form-check-input"
                                            type="checkbox"
                                            id="rememberMe"
                                            checked={rememberMe}
                                            onChange={(e) => setRememberMe(e.target.checked)}
                                        />
                                        <label className="form-check-label small text-muted" htmlFor="rememberMe">
                                            Se souvenir de moi
                                        </label>
                                    </div>

                                    {/* Bouton de connexion */}
                                    <button
                                        type="submit"
                                        className="btn btn-primary w-100 py-3 fw-bold shadow-lg rounded-3 mb-4"
                                        disabled={loading}
                                        style={{
                                            background: '#5D6475',
                                            border: 'none',
                                            fontSize: '16px',
                                            height: '52px'
                                        }}
                                    >
                                        {loading ? (
                                            <>
                                                <span className="spinner-border spinner-border-sm me-2"></span>
                                                <span className="d-none d-sm-inline">Connexion en cours...</span>
                                                <span className="d-inline d-sm-none">Connexion...</span>
                                            </>
                                        ) : (
                                            <>
                                                <LogIn size={20} className="me-2" />
                                                <span className="d-none d-sm-inline">Se connecter</span>
                                                <span className="d-inline d-sm-none">Connexion</span>
                                            </>
                                        )}
                                    </button>
                                </form>

                                {/* Séparateur mobile */}
                                <div className="d-block d-sm-none my-4">
                                    <div className="border-top"></div>
                                </div>

                                {/* Footer avec infos de sécurité */}
                                <div className="text-center mt-4 pt-3 border-top">
                                    <div className="row g-2">
                                        <div className="col-6">
                                            <div className="d-flex align-items-center justify-content-center">
                                                <Globe size={14} className="me-1 text-muted" />
                                                <span className="text-muted small">HTTPS Sécurisé</span>
                                            </div>
                                        </div>
                                        <div className="col-6">
                                            <div className="d-flex align-items-center justify-content-center">
                                                <Smartphone size={14} className="me-1 text-muted" />
                                                <span className="text-muted small">Mobile Friendly</span>
                                            </div>
                                        </div>
                                    </div>
                                    <p className="text-muted small mt-2 mb-0">
                                        © {new Date().getFullYear()} eBank Pro
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Styles inline pour le responsive */}
            <style>{`
                /* Ajustements pour très petits écrans */
                @media (max-width: 375px) {
                    .card {
                        border-radius: 12px !important;
                    }
                    .card-header {
                        padding: 1rem 0.5rem !important;
                    }
                    .card-body {
                        padding: 1rem !important;
                    }
                    h2 {
                        font-size: 1.5rem !important;
                    }
                }
                
                /* Ajustements pour tablettes */
                @media (min-width: 576px) and (max-width: 768px) {
                    .card {
                        max-width: 450px;
                        margin: 0 auto;
                    }
                }
                
                /* Ajustements pour desktop */
                @media (min-width: 1200px) {
                    .card {
                        max-width: 450px;
                    }
                }
                
                /* Améliorations tactiles pour mobile */
                @media (hover: none) and (pointer: coarse) {
                    .btn, .form-control, .form-check-input {
                        min-height: 44px !important;
                    }
                    input, select, textarea {
                        font-size: 16px !important; /* Empêche le zoom sur iOS */
                    }
                }
                
                /* Animation subtile pour les inputs */
                .form-control:focus {
                    transform: translateY(-1px);
                    transition: all 0.2s ease;
                }
                
                /* Bouton avec effet au hover */
                .btn-primary:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4) !important;
                    transition: all 0.3s ease;
                }
                
                /* Responsive pour les icônes */
                @media (max-width: 480px) {
                    .input-group-text {
                        padding-left: 0.75rem !important;
                        padding-right: 0.75rem !important;
                    }
                    .btn-close-sm {
                        padding: 0.25rem;
                        font-size: 0.75rem;
                    }
                }
            `}</style>
        </div>
    );
};

export default Login;