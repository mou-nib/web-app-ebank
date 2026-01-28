import { useEffect, useState } from 'react';
import { clientService, accountService, operationService, authService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import {
    Wallet, LogOut, ArrowRightLeft, ShieldCheck,
    LayoutDashboard, Copy, Calendar, ArrowUpRight,
    ArrowDownLeft, ChevronLeft, ChevronRight, AlertCircle,
    CreditCard, TrendingUp, Settings, Bell, HelpCircle,
    Download, Filter, Eye, EyeOff, Menu,
    ChevronDown, User
} from 'lucide-react';

const ClientDashboard = () => {
    const navigate = useNavigate();

    // --- DONNÉES ---
    const [client, setClient] = useState<any>(null);
    const [accounts, setAccounts] = useState<any[]>([]);
    const [selectedAccount, setSelectedAccount] = useState<any>(null);
    const [operations, setOperations] = useState<any[]>([]);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);
    const [showBalance, setShowBalance] = useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [userDropdownOpen, setUserDropdownOpen] = useState(false);
    const ITEMS_PER_PAGE = 5;

    // États d'interface
    const [loading, setLoading] = useState(true);
    const [loadingOps, setLoadingOps] = useState(false);
    const [activeView, setActiveView] = useState<'home' | 'transfer' | 'settings'>('home');
    const [msg, setMsg] = useState({ type: '', text: '' });

    // Formulaires
    const [transferData, setTransferData] = useState({
        ribSource: '',
        ribDestination: '',
        montant: 0,
        libelle: ''
    });
    const [passwordData, setPasswordData] = useState({
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    // --- CHARGEMENT INITIAL ---
    useEffect(() => {
        const init = async () => {
            setLoading(true);
            try {
                const login = localStorage.getItem('login');
                if (login) {
                    const clientData = await clientService.getByEmail(login);
                    setClient(clientData);

                    const accountsData = await accountService.getByClientId(clientData.id);
                    setAccounts(accountsData);

                    if (accountsData.length > 0) {
                        setSelectedAccount(accountsData[0]);
                        setTransferData(prev => ({...prev, ribSource: accountsData[0].rib}));
                    }
                }
            } catch (e) {
                console.error("Erreur chargement:", e);
            } finally {
                setLoading(false);
            }
        };
        init();
    }, []);

    // --- CHARGEMENT DES OPÉRATIONS ---
    useEffect(() => {
        if (selectedAccount) {
            fetchOperations(selectedAccount.id, currentPage);
        }
    }, [selectedAccount, currentPage]);

    const fetchOperations = async (accountId: number, page: number) => {
        setLoadingOps(true);
        try {
            const response = await operationService.getByAccountId(accountId, page, ITEMS_PER_PAGE);
            if (response.content) {
                setOperations(response.content);
                setTotalPages(response.totalPages);
            } else if (Array.isArray(response)) {
                setOperations(response);
            }
        } catch (err) {
            console.error("Erreur opérations", err);
        } finally {
            setLoadingOps(false);
        }
    };

    // --- LOGIQUE MÉTIER ---
    const handleAccountChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const accId = parseInt(e.target.value);
        const acc = accounts.find(a => a.id === accId);
        if (acc) {
            setSelectedAccount(acc);
            setCurrentPage(0);
        }
    };

    const handleTransfer = async (e: React.FormEvent) => {
        e.preventDefault();
        setMsg({ type: '', text: '' });

        const sourceAcc = accounts.find(a => a.rib === transferData.ribSource);
        if (!sourceAcc) return showMsg('error', "Compte source introuvable.");

        if (sourceAcc.status !== 'OUVERT') {
            return showMsg('error', " Ce compte est bloqué ou clôturé.");
        }
        if (sourceAcc.solde < transferData.montant) {
            return showMsg('error', " Solde insuffisant.");
        }

        try {
            await operationService.transfer(transferData);
            showMsg('success', " Virement effectué avec succès !");

            if (client) {
                const accs = await accountService.getByClientId(client.id);
                setAccounts(accs);
                const updatedCurrent = accs.find((a: any) => a.id === sourceAcc.id);
                if (updatedCurrent) {
                    setSelectedAccount(updatedCurrent);
                    fetchOperations(updatedCurrent.id, 0);
                }
            }
            setTransferData(prev => ({...prev, ribDestination: '', montant: 0, libelle: ''}));
        } catch (err: any) {
            showMsg('error', " Erreur : " + (err.response?.data || "Vérifiez le RIB destinataire."));
        }
    };

    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            return showMsg('error', " Les mots de passe ne correspondent pas");
        }
        try {
            await authService.changePassword({
                login: localStorage.getItem('login'),
                oldPassword: passwordData.oldPassword,
                newPassword: passwordData.newPassword
            });
            showMsg('success', " Mot de passe mis à jour !");
            setTimeout(() => {
                localStorage.clear();
                navigate('/login');
            }, 1500);
        } catch (err: any) {
            showMsg('error', " Erreur sécurité : Vérifiez l'ancien mot de passe.");
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    const showMsg = (type: 'success' | 'error', text: string) => {
        setMsg({ type, text });
        setTimeout(() => setMsg({ type: '', text: '' }), 5000);
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        showMsg('success', ' RIB copié !');
    };

    if (loading) {
        return (
            <div className="min-vh-100 d-flex flex-column justify-content-center align-items-center"
                 style={{ background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
                <div className="text-center">
                    <div className="spinner-border text-primary mb-3" style={{ width: '3rem', height: '3rem' }} role="status">
                        <span className="visually-hidden">Chargement...</span>
                    </div>
                    <h4 className="fw-bold text-dark">Chargement de votre espace...</h4>
                    <p className="text-muted">Veuillez patienter</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-vh-100" style={{
            backgroundColor: '#f8fafc',
            fontFamily: "'Inter', sans-serif"
        }}>

            {/* NAVBAR TOP */}
            <nav className="navbar navbar-expand-lg navbar-dark fixed-top shadow-lg" style={{
                background: '#5D6475',
                paddingTop: '0.75rem',
                paddingBottom: '0.75rem',
                zIndex: 1030
            }}>
                <div className="container-fluid">
                    {/* Logo et marque */}
                    <div className="d-flex align-items-center">
                        <button
                            className="navbar-toggler me-3 border-0"
                            type="button"
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            aria-expanded="false"
                            aria-label="Toggle navigation"
                        >
                            <Menu size={24} />
                        </button>
                        <div className="d-flex align-items-center">
                            <div className="bg-white p-2 rounded-3 me-2">
                                <Wallet size={28} className="text-primary" />
                            </div>
                            <div>
                                <span className="navbar-brand fw-bold fs-4 mb-0">eBank Client</span>
                                <small className="d-block text-white-50 small">Espace Personnel</small>
                            </div>
                        </div>
                    </div>

                    {/* Menu principal - Desktop */}
                    <div className="collapse navbar-collapse" id="navbarNav">
                        <ul className="navbar-nav mx-auto">
                            <li className="nav-item mx-2">
                                <button
                                    className={`nav-link btn btn-link d-flex align-items-center py-2 px-3 rounded-3 ${activeView === 'home' ? 'bg-white/20 text-white' : 'text-white-50'}`}
                                    onClick={() => setActiveView('home')}
                                >
                                    <LayoutDashboard size={20} className="me-2" />
                                    <span className="fw-semibold">Tableau de bord</span>
                                </button>
                            </li>
                            <li className="nav-item mx-2">
                                <button
                                    className={`nav-link btn btn-link d-flex align-items-center py-2 px-3 rounded-3 ${activeView === 'transfer' ? 'bg-white/20 text-white' : 'text-white-50'}`}
                                    onClick={() => setActiveView('transfer')}
                                >
                                    <ArrowRightLeft size={20} className="me-2" />
                                    <span className="fw-semibold">Virements</span>
                                </button>
                            </li>
                            <li className="nav-item mx-2">
                                <button
                                    className={`nav-link btn btn-link d-flex align-items-center py-2 px-3 rounded-3 ${activeView === 'settings' ? 'bg-white/20 text-white' : 'text-white-50'}`}
                                    onClick={() => setActiveView('settings')}
                                >
                                    <Settings size={20} className="me-2" />
                                    <span className="fw-semibold">Paramètres</span>
                                </button>
                            </li>
                        </ul>

                        {/* User profile et actions */}
                        <div className="d-flex align-items-center">
                            <button className="btn btn-outline-light me-3 d-none d-lg-flex align-items-center">
                                <Bell size={18} className="me-2" />
                                <span>Notifications</span>
                            </button>

                            <div className="dropdown">
                                <button
                                    className="btn btn-outline-light dropdown-toggle d-flex align-items-center"
                                    type="button"
                                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                                    aria-expanded={userDropdownOpen}
                                >
                                    <div className="bg-white text-primary rounded-circle d-flex align-items-center justify-content-center me-2"
                                         style={{ width: '36px', height: '36px' }}>
                                        {client?.prenom?.charAt(0).toUpperCase() || 'C'}
                                    </div>
                                    <div className="text-start">
                                        <div className="fw-semibold small">{client ? `${client.prenom} ${client.nom}` : 'Client'}</div>
                                        <div className="text-white-50 x-small">Compte Client</div>
                                    </div>
                                    <ChevronDown size={16} className="ms-2" />
                                </button>

                                {userDropdownOpen && (
                                    <ul className="dropdown-menu dropdown-menu-end shadow border-0 rounded-3 mt-2 show"
                                        style={{ display: 'block' }}>
                                        <li>
                                            <button
                                                className="dropdown-item d-flex align-items-center py-2"
                                                onClick={() => {
                                                    setUserDropdownOpen(false);
                                                    setActiveView('settings');
                                                }}
                                            >
                                                <Settings size={18} className="me-2" />
                                                Paramètres
                                            </button>
                                        </li>
                                        <li>
                                            <button
                                                className="dropdown-item d-flex align-items-center py-2"
                                                onClick={() => setUserDropdownOpen(false)}
                                            >
                                                <User size={18} className="me-2" />
                                                Mon profil
                                            </button>
                                        </li>
                                        <li><hr className="dropdown-divider" /></li>
                                        <li>
                                            <button
                                                className="dropdown-item d-flex align-items-center py-2 text-danger"
                                                onClick={() => {
                                                    setUserDropdownOpen(false);
                                                    handleLogout();
                                                }}
                                            >
                                                <LogOut size={18} className="me-2" />
                                                Déconnexion
                                            </button>
                                        </li>
                                    </ul>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Menu mobile - Slide down */}
                {mobileMenuOpen && (
                    <div className="container-fluid mt-2 pb-3 d-lg-none">
                        <div className="row g-2">
                            <div className="col-4">
                                <button
                                    className={`btn w-100 d-flex flex-column align-items-center justify-content-center py-3 rounded-3 ${activeView === 'home' ? 'bg-white/20 text-white' : 'bg-dark text-white-50'}`}
                                    onClick={() => {
                                        setActiveView('home');
                                        setMobileMenuOpen(false);
                                    }}
                                >
                                    <LayoutDashboard size={20} />
                                    <span className="mt-1 small">Tableau</span>
                                </button>
                            </div>
                            <div className="col-4">
                                <button
                                    className={`btn w-100 d-flex flex-column align-items-center justify-content-center py-3 rounded-3 ${activeView === 'transfer' ? 'bg-white/20 text-white' : 'bg-dark text-white-50'}`}
                                    onClick={() => {
                                        setActiveView('transfer');
                                        setMobileMenuOpen(false);
                                    }}
                                >
                                    <ArrowRightLeft size={20} />
                                    <span className="mt-1 small">Virements</span>
                                </button>
                            </div>
                            <div className="col-4">
                                <button
                                    className={`btn w-100 d-flex flex-column align-items-center justify-content-center py-3 rounded-3 ${activeView === 'settings' ? 'bg-white/20 text-white' : 'bg-dark text-white-50'}`}
                                    onClick={() => {
                                        setActiveView('settings');
                                        setMobileMenuOpen(false);
                                    }}
                                >
                                    <Settings size={20} />
                                    <span className="mt-1 small">Paramètres</span>
                                </button>
                            </div>
                        </div>
                        <div className="mt-3 pt-3 border-top border-white/20">
                            <div className="row g-2">
                                <div className="col-6">
                                    <button className="btn btn-outline-light w-100 d-flex align-items-center justify-content-center py-2">
                                        <Bell size={18} className="me-2" />
                                        Notifs
                                    </button>
                                </div>
                                <div className="col-6">
                                    <button className="btn btn-outline-light w-100 d-flex align-items-center justify-content-center py-2">
                                        <HelpCircle size={18} className="me-2" />
                                        Aide
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </nav>

            {/* MAIN CONTENT - Avec padding pour le navbar fixe */}
            <div className="pt-5 mt-5 p-3 p-md-4 p-lg-5">

                {/* Page Header */}
                <div className="mb-4">
                    <h2 className="fw-bold text-dark mb-2">Bonjour, {client?.prenom || 'Client'}</h2>
                    <p className="text-muted mb-0">Bienvenue sur votre espace bancaire personnel</p>
                </div>

                {msg.text && (
                    <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-danger'} alert-dismissible fade show shadow-sm rounded-3 mb-4`} role="alert">
                        <div className="d-flex align-items-center">
                            <AlertCircle className="me-3" />
                            <div className="flex-grow-1">{msg.text}</div>
                            <button type="button" className="btn-close" onClick={() => setMsg({ type: '', text: '' })}></button>
                        </div>
                    </div>
                )}

                {/* VUE 1 : DASHBOARD */}
                {activeView === 'home' && selectedAccount && (
                    <>
                        {/* Account Selection */}
                        <div className="card border-0 shadow-sm mb-4">
                            <div className="card-body p-3 p-md-4">
                                <div className="row align-items-center">
                                    <div className="col-md-8">
                                        <h5 className="fw-bold text-dark mb-2">Compte sélectionné</h5>
                                        <div className="d-flex align-items-center flex-wrap gap-2">
                                            <select
                                                className="form-select border-0 bg-light w-auto fw-bold"
                                                onChange={handleAccountChange}
                                                value={selectedAccount?.id || ''}
                                            >
                                                {accounts.map(acc => (
                                                    <option key={acc.id} value={acc.id}>
                                                        {acc.type === 'EPARGNE' ? ' Épargne' : ' Courant'} - ...{acc.rib.slice(-4)}
                                                    </option>
                                                ))}
                                            </select>
                                            <span className={`badge ${selectedAccount.status === 'OUVERT' ? 'bg-success' : 'bg-danger'}`}>
                                                {selectedAccount.status}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="col-md-4 text-end mt-2 mt-md-0">
                                        <button
                                            className="btn btn-outline-secondary"
                                            onClick={() => setShowBalance(!showBalance)}
                                        >
                                            {showBalance ? <EyeOff size={18} /> : <Eye size={18} />}
                                            {showBalance ? ' Masquer' : ' Afficher'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Balance Card */}
                        <div className="row mb-4">
                            <div className="col-xl-8 mb-4 mb-xl-0">
                                <div className="card border-0 shadow-lg overflow-hidden" style={{
                                    background: '#5D6475',
                                    borderRadius: '20px',
                                    minHeight: '200px'
                                }}>
                                    <div className="card-body p-3 p-md-4 p-lg-5 position-relative">
                                        <div className="row align-items-center">
                                            <div className="col-md-8">
                                                <p className="text-white opacity-75 mb-2 small">SOLDE DISPONIBLE</p>
                                                <h1 className="text-white fw-bold mb-3 mb-md-4 fs-2 fs-md-1">
                                                    {showBalance ? (
                                                        <>
                                                            {selectedAccount.solde.toLocaleString('fr-FR', {minimumFractionDigits: 2})}
                                                            <span className="fs-4 opacity-75"> MAD</span>
                                                        </>
                                                    ) : (
                                                        <span className="fs-1">•••••••</span>
                                                    )}
                                                </h1>
                                                <div className="d-flex flex-wrap gap-2">
                                                    <button className="btn btn-light rounded-pill px-3 px-md-4" onClick={() => setActiveView('transfer')}>
                                                        <ArrowRightLeft size={16} className="me-2" />
                                                        Faire un virement
                                                    </button>
                                                    <button className="btn btn-outline-light rounded-pill px-3 px-md-4">
                                                        <Download size={16} className="me-2" />
                                                        Relevé
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="col-md-4 mt-3 mt-md-0">
                                                <div className="bg-white/10 p-3 rounded-3">
                                                    <p className="text-white opacity-75 small mb-2">RIB</p>
                                                    <div className="d-flex align-items-center justify-content-between">
                                                        <code className="text-white fw-bold small">{selectedAccount.rib}</code>
                                                        <Copy
                                                            size={16}
                                                            className="text-white cursor-pointer"
                                                            onClick={() => copyToClipboard(selectedAccount.rib)}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Quick Stats */}
                            <div className="col-xl-4">
                                <div className="card border-0 shadow-sm h-100">
                                    <div className="card-body p-3 p-md-4">
                                        <h6 className="fw-bold text-dark mb-3">Statistiques</h6>
                                        <div className="d-flex align-items-center mb-3">
                                            <div className="bg-primary bg-opacity-10 p-2 rounded-circle me-3">
                                                <TrendingUp size={18} className="text-primary" />
                                            </div>
                                            <div>
                                                <p className="text-muted small mb-0">Dernier mois</p>
                                                <h5 className="fw-bold mb-0">+{operations.filter(op => op.type === 'CREDIT').length} crédits</h5>
                                            </div>
                                        </div>
                                        <div className="d-flex align-items-center">
                                            <div className="bg-danger bg-opacity-10 p-2 rounded-circle me-3">
                                                <TrendingUp size={18} className="text-danger" />
                                            </div>
                                            <div>
                                                <p className="text-muted small mb-0">Dernier mois</p>
                                                <h5 className="fw-bold mb-0">-{operations.filter(op => op.type === 'DEBIT').length} débits</h5>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Recent Transactions */}
                        <div className="card border-0 shadow-sm">
                            <div className="card-header bg-white border-0 py-3">
                                <div className="d-flex justify-content-between align-items-center">
                                    <h5 className="fw-bold text-dark mb-0">Dernières opérations</h5>
                                    <div className="d-flex gap-2">
                                        <button className="btn btn-outline-secondary btn-sm">
                                            <Filter size={16} className="me-2" />
                                            Filtrer
                                        </button>
                                        <button className="btn btn-outline-secondary btn-sm">
                                            <Download size={16} className="me-2" />
                                            Exporter
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <div className="table-responsive">
                                <table className="table table-hover align-middle mb-0">
                                    <thead className="bg-light">
                                    <tr>
                                        <th className="px-3 py-2 text-muted small fw-bold">TYPE</th>
                                        <th className="py-2 text-muted small fw-bold">DATE</th>
                                        <th className="py-2 text-muted small fw-bold">DÉTAILS</th>
                                        <th className="px-3 py-2 text-muted small fw-bold text-end">MONTANT</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {loadingOps ? (
                                        <tr>
                                            <td colSpan={5} className="text-center py-4">
                                                <div className="spinner-border text-primary" role="status">
                                                    <span className="visually-hidden">Chargement...</span>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : operations.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="text-center py-4 text-muted">
                                                Aucune opération récente.
                                            </td>
                                        </tr>
                                    ) : (
                                        operations.map((op: any) => (
                                            <tr key={op.id}>
                                                <td className="px-3">
                                                    {op.type === 'CREDIT' ? (
                                                        <span className="badge bg-success bg-opacity-10 text-success rounded-pill px-2 py-1 small">
                                                            <ArrowDownLeft size={12} className="me-1" />
                                                            Crédit
                                                        </span>
                                                    ) : (
                                                        <span className="badge bg-danger bg-opacity-10 text-danger rounded-pill px-2 py-1 small">
                                                            <ArrowUpRight size={12} className="me-1" />
                                                            Débit
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="text-muted small">
                                                    <Calendar size={12} className="me-2 opacity-50" />
                                                    {new Date(op.dateOperation).toLocaleDateString('fr-FR')}
                                                    <br />
                                                    <small className="x-small">{new Date(op.dateOperation).toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'})}</small>
                                                </td>
                                                <td className="fw-medium small">
                                                    <div className="text-truncate" style={{maxWidth: '150px'}}>
                                                        {op.description || op.libelle || "Virement"}
                                                    </div>
                                                    <small className="text-muted x-small">Ref: {op.id}</small>
                                                </td>
                                                <td className={`px-3 text-end fw-bold ${op.type === 'CREDIT' ? 'text-success' : 'text-danger'}`}>
                                                    {op.type === 'DEBIT' && '- '}
                                                    {op.montant.toLocaleString('fr-FR', {minimumFractionDigits: 2})} MAD
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                    </tbody>
                                </table>
                            </div>
                            <div className="card-footer bg-white border-0 py-3 px-3">
                                <div className="d-flex justify-content-between align-items-center">
                                    <div className="text-muted small">
                                        Page {currentPage + 1} sur {totalPages}
                                    </div>
                                    <div className="btn-group">
                                        <button
                                            className="btn btn-outline-primary btn-sm"
                                            disabled={currentPage === 0}
                                            onClick={() => setCurrentPage(p => p - 1)}
                                        >
                                            <ChevronLeft size={14} />
                                            Précédent
                                        </button>
                                        <button
                                            className="btn btn-outline-primary btn-sm"
                                            disabled={currentPage >= totalPages - 1}
                                            onClick={() => setCurrentPage(p => p + 1)}
                                        >
                                            Suivant
                                            <ChevronRight size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {/* VUE 2 : VIREMENT */}
                {activeView === 'transfer' && (
                    <div className="row justify-content-center">
                        <div className="col-xl-8">
                            <div className="card border-0 shadow-lg">
                                <div className="card-header bg-white py-3">
                                    <div className="d-flex align-items-center">
                                        <div className="bg-primary bg-opacity-10 p-2 rounded-circle me-3">
                                            <ArrowRightLeft size={22} className="text-primary" />
                                        </div>
                                        <div>
                                            <h5 className="fw-bold text-dark mb-0">Nouveau virement</h5>
                                            <p className="text-muted mb-0 small">Transférez de l'argent en toute sécurité</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body p-3 p-md-4 p-lg-5">
                                    <form onSubmit={handleTransfer}>
                                        <div className="row g-3 mb-4">
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold text-dark small">
                                                    <CreditCard size={16} className="me-2 text-primary" />
                                                    Compte source
                                                </label>
                                                <select
                                                    className="form-select bg-light border-0 shadow-sm"
                                                    value={transferData.ribSource}
                                                    onChange={e => setTransferData({...transferData, ribSource: e.target.value})}
                                                >
                                                    {accounts.map(acc => (
                                                        <option key={acc.id} value={acc.rib}>
                                                            {acc.type} • {acc.rib} • Solde: {acc.solde} MAD
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold text-dark small">
                                                    <CreditCard size={16} className="me-2 text-primary" />
                                                    RIB destinataire
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-control bg-light border-0 shadow-sm"
                                                    placeholder="Entrez le RIB du bénéficiaire"
                                                    value={transferData.ribDestination}
                                                    onChange={e => setTransferData({...transferData, ribDestination: e.target.value})}
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="row g-3 mb-4">
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold text-dark small">
                                                    <Wallet size={16} className="me-2 text-primary" />
                                                    Montant (MAD)
                                                </label>
                                                <div className="input-group shadow-sm">
                                                    <input
                                                        type="number"
                                                        className="form-control bg-light border-0"
                                                        placeholder="0.00"
                                                        required
                                                        min="1"
                                                        value={transferData.montant}
                                                        onChange={e => setTransferData({...transferData, montant: Number(e.target.value)})}
                                                    />
                                                    <span className="input-group-text bg-light border-0 fw-bold text-muted">MAD</span>
                                                </div>
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold text-dark small">
                                                    <CreditCard size={16} className="me-2 text-primary" />
                                                    Motif du virement
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-control bg-light border-0 shadow-sm"
                                                    placeholder="Ex: Loyer, Facture, Cadeau..."
                                                    value={transferData.libelle}
                                                    onChange={e => setTransferData({...transferData, libelle: e.target.value})}
                                                    required
                                                />
                                            </div>
                                        </div>

                                        {/* Security Info */}
                                        <div className="alert alert-info border-0 bg-light rounded-3 mb-4">
                                            <div className="d-flex align-items-center">
                                                <ShieldCheck size={18} className="text-primary me-3" />
                                                <div>
                                                    <p className="fw-semibold mb-1 small">Transfert sécurisé</p>
                                                    <p className="small mb-0">Votre transaction est protégée par un chiffrement bancaire de niveau militaire.</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="d-flex justify-content-between">
                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary px-3"
                                                onClick={() => setActiveView('home')}
                                            >
                                                Annuler
                                            </button>
                                            <button
                                                type="submit"
                                                className="btn btn-primary px-4 py-2 fw-bold shadow-sm"
                                                style={{
                                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                    border: 'none',
                                                    borderRadius: '10px'
                                                }}
                                            >
                                                <ShieldCheck size={18} className="me-2" />
                                                Confirmer le virement
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* VUE 3 : SÉCURITÉ */}
                {activeView === 'settings' && (
                    <div className="row justify-content-center">
                        <div className="col-xl-8">
                            <div className="card border-0 shadow-lg">
                                <div className="card-header bg-white py-3">
                                    <div className="d-flex align-items-center">
                                        <div className="bg-warning bg-opacity-10 p-2 rounded-circle me-3">
                                            <ShieldCheck size={22} className="text-warning" />
                                        </div>
                                        <div>
                                            <h5 className="fw-bold text-dark mb-0">Sécurité du compte</h5>
                                            <p className="text-muted mb-0 small">Modifiez vos informations de sécurité</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="card-body p-3 p-md-4 p-lg-5">
                                    <form onSubmit={handleChangePassword}>
                                        <h5 className="fw-bold text-dark mb-3">Changer le mot de passe</h5>

                                        <div className="mb-3">
                                            <label className="form-label fw-semibold text-dark small">
                                                Mot de passe actuel
                                            </label>
                                            <input
                                                type="password"
                                                className="form-control bg-light border-0 shadow-sm"
                                                value={passwordData.oldPassword}
                                                onChange={e => setPasswordData({...passwordData, oldPassword: e.target.value})}
                                                required
                                            />
                                        </div>

                                        <div className="row g-3 mb-3">
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold text-dark small">
                                                    Nouveau mot de passe
                                                </label>
                                                <input
                                                    type="password"
                                                    className="form-control bg-light border-0 shadow-sm"
                                                    value={passwordData.newPassword}
                                                    onChange={e => setPasswordData({...passwordData, newPassword: e.target.value})}
                                                    required
                                                />
                                            </div>
                                            <div className="col-md-6">
                                                <label className="form-label fw-semibold text-dark small">
                                                    Confirmer le nouveau mot de passe
                                                </label>
                                                <input
                                                    type="password"
                                                    className="form-control bg-light border-0 shadow-sm"
                                                    value={passwordData.confirmPassword}
                                                    onChange={e => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                                                    required
                                                />
                                            </div>
                                        </div>

                                        {/* Password Strength Indicator */}
                                        <div className="mb-4">
                                            <label className="form-label fw-semibold text-dark small">Force du mot de passe</label>
                                            <div className="progress mb-2" style={{ height: '6px' }}>
                                                <div
                                                    className="progress-bar bg-success"
                                                    role="progressbar"
                                                    style={{ width: passwordData.newPassword.length >= 8 ? '100%' : passwordData.newPassword.length >= 6 ? '75%' : '50%' }}
                                                ></div>
                                            </div>
                                            <div className="text-muted small">
                                                {passwordData.newPassword.length >= 8 ? 'Fort' :
                                                    passwordData.newPassword.length >= 6 ? 'Moyen' :
                                                        'Faible'}
                                            </div>
                                        </div>

                                        <div className="d-flex justify-content-end">
                                            <button
                                                type="button"
                                                className="btn btn-outline-secondary me-3 px-3"
                                                onClick={() => setActiveView('home')}
                                            >
                                                Annuler
                                            </button>
                                            <button
                                                type="submit"
                                                className="btn btn-warning px-4 py-2 fw-bold shadow-sm text-dark"
                                                style={{ borderRadius: '10px' }}
                                            >
                                                <ShieldCheck size={18} className="me-2" />
                                                Mettre à jour
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Styles CSS pour le navbar fixe */}
            <style>{`
                /* Ajustement pour le navbar fixe */
                body {
                    padding-top: 70px;
                }
                
                @media (max-width: 768px) {
                    body {
                        padding-top: 60px;
                    }
                }
                
                /* Animation pour le menu mobile */
                .navbar-collapse {
                    transition: all 0.3s ease;
                }
                
                /* Boutons de navigation */
                .nav-link.btn-link {
                    text-decoration: none;
                    transition: all 0.2s ease;
                }
                
                .nav-link.btn-link:hover {
                    background-color: rgba(255, 255, 255, 0.1);
                    transform: translateY(-1px);
                }
                
                /* Dropdown amélioré */
                .dropdown-menu {
                    min-width: 200px;
                    border: 1px solid rgba(0,0,0,0.1);
                }
                
                /* Responsive table */
                @media (max-width: 768px) {
                    .table-responsive {
                        font-size: 0.85rem;
                    }
                    .table th, .table td {
                        padding: 0.5rem;
                    }
                }
                
                /* Ajustements pour très petits écrans */
                @media (max-width: 576px) {
                    .navbar-brand {
                        font-size: 1.1rem;
                    }
                    .balance-card h1 {
                        font-size: 1.8rem !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default ClientDashboard;