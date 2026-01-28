import { useEffect, useState } from 'react';
import { Dropdown } from 'react-bootstrap';
import { clientService, accountService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import {
    Users, CreditCard, LogOut,
    Search, Lock, XCircle, CheckCircle, Plus, Filter,
    Download, BarChart3, Bell, Settings,
    Building2, UserPlus, Wallet, Eye, Menu,
    ChevronDown, User, BanknoteIcon
} from 'lucide-react';

const AgentDashboard = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'clients' | 'accounts' | 'stats'>('clients');
    const [clients, setClients] = useState<any[]>([]);
    const [accounts, setAccounts] = useState<any[]>([]);
    const [msg, setMsg] = useState({ type: '', text: '' });
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const agentLogin = localStorage.getItem('login') || 'Agent';

    const [newClient, setNewClient] = useState({
        nom: '',
        prenom: '',
        email: '',
        numeroIdentite: '',
        dateNaissance: '',
        adresse: ''
    });
    const [newAccount, setNewAccount] = useState({
        clientId: '',
        soldeInitial: 0,
        type: 'COURANT',
        decouvert: 0
    });

    const [stats, setStats] = useState({
        totalClients: 0,
        totalAccounts: 0,
        totalBalance: 0,
        activeAccounts: 0
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const clientsData = await clientService.getAll();
            const accountsData = await accountService.getAll();

            setClients(clientsData);
            setAccounts(accountsData);

            // Calculate stats
            setStats({
                totalClients: clientsData.length,
                totalAccounts: accountsData.length,
                totalBalance: accountsData.reduce((sum, acc) => sum + acc.solde, 0),
                activeAccounts: accountsData.filter(acc => acc.status === 'OUVERT').length
            });
        } catch (e) {
            console.error("Erreur chargement", e);
        }
    };

    const showMsg = (type: 'success' | 'error', text: string) => {
        setMsg({ type, text });
        setTimeout(() => setMsg({ type: '', text: '' }), 5000);
    };

    const handleCreateClient = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await clientService.create(newClient);
            showMsg('success', "Client créé avec succès");
            loadData();
            setNewClient({ nom: '', prenom: '', email: '', numeroIdentite: '', dateNaissance: '', adresse: '' });
        } catch (err: any) {
            showMsg('error', " " + (err.response?.data || err.message));
        }
    };

    const handleCreateAccount = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await accountService.create({
                ...newAccount,
                clientId: Number(newAccount.clientId),
                decouvert: newAccount.type === 'EPARGNE' ? 0 : newAccount.decouvert
            });
            showMsg('success', " Compte créé avec succès");
            loadData();
        } catch (err: any) {
            showMsg('error', " " + err.message);
        }
    };

    const handleChangeStatus = async (accountId: number, newStatus: string) => {
        try {
            await accountService.updateStatus(accountId, newStatus);
            showMsg('success', ` Statut mis à jour: ${newStatus}`);
            loadData();
        } catch (err) {
            showMsg('error', " Erreur lors de la mise à jour");
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/login');
    };

    return (
        <div className="min-vh-100" style={{
            backgroundColor: '#f8fafc',
            fontFamily: "'Inter', sans-serif"
        }}>

            {/* NAVBAR TOP */}
            <nav className="navbar navbar-expand-lg navbar-dark fixed-top shadow-lg" style={{
                background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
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
                                <Building2 size={28} className="text-dark" />
                            </div>
                            <div>
                                <span className="navbar-brand fw-bold fs-4 mb-0">eBank Pro</span>
                                <small className="d-block text-white-50 small">Admin Panel</small>
                            </div>
                        </div>
                    </div>

                    {/* Menu principal - Desktop */}
                    <div className="collapse navbar-collapse" id="navbarNav">
                        <ul className="navbar-nav mx-auto">
                            <li className="nav-item mx-2">
                                <button
                                    className={`nav-link btn btn-link d-flex align-items-center py-2 px-3 rounded-3 ${activeTab === 'clients' ? 'bg-white/20 text-white' : 'text-white-50'}`}
                                    onClick={() => setActiveTab('clients')}
                                >
                                    <Users size={20} className="me-2" />
                                    <span className="fw-semibold">Clients</span>
                                </button>
                            </li>
                            <li className="nav-item mx-2">
                                <button
                                    className={`nav-link btn btn-link d-flex align-items-center py-2 px-3 rounded-3 ${activeTab === 'accounts' ? 'bg-white/20 text-white' : 'text-white-50'}`}
                                    onClick={() => setActiveTab('accounts')}
                                >
                                    <CreditCard size={20} className="me-2" />
                                    <span className="fw-semibold">Comptes</span>
                                </button>
                            </li>
                            <li className="nav-item mx-2">
                                <button
                                    className={`nav-link btn btn-link d-flex align-items-center py-2 px-3 rounded-3 ${activeTab === 'stats' ? 'bg-white/20 text-white' : 'text-white-50'}`}
                                    onClick={() => setActiveTab('stats')}
                                >
                                    <BarChart3 size={20} className="me-2" />
                                    <span className="fw-semibold">Statistiques</span>
                                </button>
                            </li>
                        </ul>

                        {/* User profile et actions */}
                        <div className="d-flex align-items-center">
                            <button className="btn btn-outline-light me-3 d-none d-lg-flex align-items-center">
                                <Bell size={18} className="me-2" />
                                <span>Notifications</span>
                            </button>

                            <Dropdown align="end">
                                <Dropdown.Toggle
                                    variant="outline-light"
                                    className="d-flex align-items-center"
                                    id="dropdown-user"
                                >
                                    <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center me-2"
                                         style={{ width: '36px', height: '36px' }}>
                                        <User size={18} className="text-white" />
                                    </div>
                                    <div className="text-start">
                                        <div className="fw-semibold small">{agentLogin}</div>
                                        <div className="text-white-50 x-small">Administrateur</div>
                                    </div>
                                    <ChevronDown size={16} className="ms-2" />
                                </Dropdown.Toggle>

                                <Dropdown.Menu className="shadow border-0 rounded-3 mt-2">
                                    <Dropdown.Item as="button" className="d-flex align-items-center py-2">
                                        <Settings size={18} className="me-2" />
                                        Paramètres
                                    </Dropdown.Item>
                                    <Dropdown.Item as="button" className="d-flex align-items-center py-2">
                                        <User size={18} className="me-2" />
                                        Mon profil
                                    </Dropdown.Item>
                                    <Dropdown.Divider />
                                    <Dropdown.Item
                                        as="button"
                                        className="d-flex align-items-center py-2 text-danger"
                                        onClick={handleLogout}
                                    >
                                        <LogOut size={18} className="me-2" />
                                        Déconnexion
                                    </Dropdown.Item>
                                </Dropdown.Menu>
                            </Dropdown>
                        </div>
                    </div>
                </div>

                {/* Menu mobile - Slide down */}
                {mobileMenuOpen && (
                    <div className="container-fluid mt-2 pb-3 d-lg-none">
                        <div className="row g-2">
                            <div className="col-4">
                                <button
                                    className={`btn w-100 d-flex flex-column align-items-center justify-content-center py-3 rounded-3 ${activeTab === 'clients' ? 'bg-white/20 text-white' : 'bg-dark text-white-50'}`}
                                    onClick={() => {
                                        setActiveTab('clients');
                                        setMobileMenuOpen(false);
                                    }}
                                >
                                    <Users size={20} />
                                    <span className="mt-1 small">Clients</span>
                                </button>
                            </div>
                            <div className="col-4">
                                <button
                                    className={`btn w-100 d-flex flex-column align-items-center justify-content-center py-3 rounded-3 ${activeTab === 'accounts' ? 'bg-white/20 text-white' : 'bg-dark text-white-50'}`}
                                    onClick={() => {
                                        setActiveTab('accounts');
                                        setMobileMenuOpen(false);
                                    }}
                                >
                                    <CreditCard size={20} />
                                    <span className="mt-1 small">Comptes</span>
                                </button>
                            </div>
                            <div className="col-4">
                                <button
                                    className={`btn w-100 d-flex flex-column align-items-center justify-content-center py-3 rounded-3 ${activeTab === 'stats' ? 'bg-white/20 text-white' : 'bg-dark text-white-50'}`}
                                    onClick={() => {
                                        setActiveTab('stats');
                                        setMobileMenuOpen(false);
                                    }}
                                >
                                    <BarChart3 size={20} />
                                    <span className="mt-1 small">Stats</span>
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
                                        <Download size={18} className="me-2" />
                                        Exporter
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
                    <h2 className="fw-bold text-dark mb-2">
                        {activeTab === 'clients' && 'Gestion des Clients'}
                        {activeTab === 'accounts' && 'Gestion des Comptes'}
                        {activeTab === 'stats' && 'Tableau de Bord'}
                    </h2>
                    <p className="text-muted mb-0">
                        {activeTab === 'clients' && 'Gérez les clients de votre agence'}
                        {activeTab === 'accounts' && 'Ouvrez et gérez les comptes bancaires'}
                        {activeTab === 'stats' && 'Vue d\'ensemble de votre agence'}
                    </p>
                </div>

                {/* Stats Cards */}
                <div className="row g-3 mb-4">
                    <div className="col-6 col-md-3">
                        <div className="card border-0 shadow-sm h-100" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                            <div className="card-body p-3 p-md-4 text-white">
                                <div className="d-flex align-items-center">
                                    <div className="bg-white/20 p-2 p-md-3 rounded-circle me-2 me-md-3">
                                        <Users size={20} />
                                    </div>
                                    <div>
                                        <h2 className="fw-bold mb-0 fs-4 fs-md-3">{stats.totalClients}</h2>
                                        <p className="opacity-75 mb-0 small">Clients</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-6 col-md-3">
                        <div className="card border-0 shadow-sm h-100" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                            <div className="card-body p-3 p-md-4 text-white">
                                <div className="d-flex align-items-center">
                                    <div className="bg-white/20 p-2 p-md-3 rounded-circle me-2 me-md-3">
                                        <CreditCard size={20} />
                                    </div>
                                    <div>
                                        <h2 className="fw-bold mb-0 fs-4 fs-md-3">{stats.totalAccounts}</h2>
                                        <p className="opacity-75 mb-0 small">Comptes</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-6 col-md-3">
                        <div className="card border-0 shadow-sm h-100" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
                            <div className="card-body p-3 p-md-4 text-white">
                                <div className="d-flex align-items-center">
                                    <div className="bg-white/20 p-2 p-md-3 rounded-circle me-2 me-md-3">
                                        <Wallet size={20} />
                                    </div>
                                    <div>
                                        <h2 className="fw-bold mb-0 fs-4 fs-md-3">{stats.activeAccounts}</h2>
                                        <p className="opacity-75 mb-0 small">Comptes actifs</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-6 col-md-3">
                        <div className="card border-0 shadow-sm h-100" style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
                            <div className="card-body p-3 p-md-4 text-white">
                                <div className="d-flex align-items-center">
                                    <div className="bg-white/20 p-2 p-md-3 rounded-circle me-2 me-md-3">
                                        <BanknoteIcon size={20} />
                                    </div>
                                    <div>
                                        <h2 className="fw-bold mb-0 fs-4 fs-md-3">{stats.totalBalance.toLocaleString()}</h2>
                                        <p className="opacity-75 mb-0 small">Solde total</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {msg.text && (
                    <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-danger'} alert-dismissible fade show shadow-sm rounded-3 mb-4`} role="alert">
                        <div className="d-flex align-items-center">
                            <div className="flex-grow-1">{msg.text}</div>
                            <button type="button" className="btn-close" onClick={() => setMsg({ type: '', text: '' })}></button>
                        </div>
                    </div>
                )}

                {/* CLIENTS VIEW */}
                {activeTab === 'clients' && (
                    <>
                        {/* Create Client Form */}
                        <div className="card border-0 shadow-sm mb-4">
                            <div className="card-header bg-white py-3">
                                <div className="d-flex align-items-center">
                                    <div className="bg-primary bg-opacity-10 p-2 rounded-circle me-3">
                                        <UserPlus size={22} className="text-primary" />
                                    </div>
                                    <div>
                                        <h5 className="fw-bold text-dark mb-0">Nouveau Client</h5>
                                        <p className="text-muted mb-0 small">Ajoutez un nouveau client à votre agence</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-3 p-md-4">
                                <form onSubmit={handleCreateClient}>
                                    <div className="row g-3">
                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold small">Nom</label>
                                            <input
                                                className="form-control form-control-lg bg-light border-0 shadow-sm"
                                                value={newClient.nom}
                                                onChange={e => setNewClient({...newClient, nom: e.target.value})}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold small">Prénom</label>
                                            <input
                                                className="form-control form-control-lg bg-light border-0 shadow-sm"
                                                value={newClient.prenom}
                                                onChange={e => setNewClient({...newClient, prenom: e.target.value})}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold small">Email</label>
                                            <input
                                                type="email"
                                                className="form-control form-control-lg bg-light border-0 shadow-sm"
                                                value={newClient.email}
                                                onChange={e => setNewClient({...newClient, email: e.target.value})}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold small">CIN</label>
                                            <input
                                                className="form-control form-control-lg bg-light border-0 shadow-sm"
                                                value={newClient.numeroIdentite}
                                                onChange={e => setNewClient({...newClient, numeroIdentite: e.target.value})}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold small">Date de Naissance</label>
                                            <input
                                                type="date"
                                                className="form-control form-control-lg bg-light border-0 shadow-sm"
                                                value={newClient.dateNaissance}
                                                onChange={e => setNewClient({...newClient, dateNaissance: e.target.value})}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold small">Adresse</label>
                                            <input
                                                className="form-control form-control-lg bg-light border-0 shadow-sm"
                                                value={newClient.adresse}
                                                onChange={e => setNewClient({...newClient, adresse: e.target.value})}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="mt-3 pt-3 border-top">
                                        <button className="btn btn-primary px-4 py-2 fw-bold">
                                            <UserPlus size={18} className="me-2" />
                                            Créer le Client
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>

                        {/* Clients List */}
                        <div className="card border-0 shadow-sm">
                            <div className="card-header bg-white py-3">
                                <div className="d-flex justify-content-between align-items-center">
                                    <h5 className="fw-bold text-dark mb-0">Liste des Clients</h5>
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
                                        <th className="px-3 py-2 text-muted small fw-bold">ID</th>
                                        <th className="py-2 text-muted small fw-bold">CLIENT</th>
                                        <th className="py-2 text-muted small fw-bold">CIN</th>
                                        <th className="py-2 text-muted small fw-bold">EMAIL</th>
                                        <th className="py-2 text-muted small fw-bold">DATE NAISSANCE</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {clients.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="text-center py-4 text-muted">
                                                Aucun client trouvé.
                                            </td>
                                        </tr>
                                    ) : (
                                        clients.map((client: any) => (
                                            <tr key={client.id}>
                                                <td className="px-3 font-monospace small text-muted">#{client.id}</td>
                                                <td>
                                                    <div className="d-flex align-items-center">
                                                        <div className="bg-primary bg-opacity-10 p-2 rounded-circle me-2">
                                                            <Users size={16} className="text-primary" />
                                                        </div>
                                                        <div>
                                                            <div className="fw-bold small">{client.nom} {client.prenom}</div>
                                                            <small className="text-muted x-small">{client.adresse}</small>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="fw-medium small">{client.numeroIdentite}</td>
                                                <td className="text-truncate small" style={{ maxWidth: '150px' }}>{client.email}</td>
                                                <td className="text-muted small">{new Date(client.dateNaissance).toLocaleDateString('fr-FR')}</td>
                                            </tr>
                                        ))
                                    )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}

                {/* ACCOUNTS VIEW */}
                {activeTab === 'accounts' && (
                    <>
                        {/* Create Account Form */}
                        <div className="card border-0 shadow-sm mb-4">
                            <div className="card-header bg-white py-3">
                                <div className="d-flex align-items-center">
                                    <div className="bg-success bg-opacity-10 p-2 rounded-circle me-3">
                                        <CreditCard size={22} className="text-success" />
                                    </div>
                                    <div>
                                        <h5 className="fw-bold text-dark mb-0">Ouvrir un Nouveau Compte</h5>
                                        <p className="text-muted mb-0 small">Créez un compte bancaire pour un client</p>
                                    </div>
                                </div>
                            </div>
                            <div className="card-body p-3 p-md-4">
                                <form onSubmit={handleCreateAccount}>
                                    <div className="row g-3 align-items-end">
                                        <div className="col-md-4">
                                            <label className="form-label fw-semibold small">Client</label>
                                            <select
                                                className="form-select bg-light border-0 shadow-sm"
                                                onChange={e => setNewAccount({...newAccount, clientId: e.target.value})}
                                                required
                                            >
                                                <option value="">-- Sélectionner un client --</option>
                                                {clients.map(c => (
                                                    <option key={c.id} value={c.id}>
                                                        {c.nom} {c.prenom} ({c.numeroIdentite})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="col-md-3">
                                            <label className="form-label fw-semibold small">Type de Compte</label>
                                            <select
                                                className="form-select bg-light border-0 shadow-sm"
                                                value={newAccount.type}
                                                onChange={e => setNewAccount({...newAccount, type: e.target.value})}
                                            >
                                                <option value="COURANT">Compte Courant</option>
                                                <option value="EPARGNE">Compte Épargne</option>
                                            </select>
                                        </div>
                                        <div className="col-md-3">
                                            <label className="form-label fw-semibold small">Solde Initial</label>
                                            <input
                                                type="number"
                                                className="form-control bg-light border-0 shadow-sm"
                                                placeholder="0.00"
                                                onChange={e => setNewAccount({...newAccount, soldeInitial: Number(e.target.value)})}
                                                required
                                            />
                                        </div>
                                        <div className="col-md-2">
                                            <button className="btn btn-success w-100 py-2 fw-bold">
                                                <Plus size={18} className="me-2" />
                                                Créer
                                            </button>
                                        </div>

                                        {newAccount.type === 'COURANT' && (
                                            <div className="col-md-12 mt-3">
                                                <div className="card bg-light border-0">
                                                    <div className="card-body p-3">
                                                        <label className="form-label fw-semibold small">
                                                            Découvert Autorisé (optionnel)
                                                        </label>
                                                        <input
                                                            type="number"
                                                            className="form-control border-0"
                                                            value={newAccount.decouvert}
                                                            onChange={e => setNewAccount({...newAccount, decouvert: Number(e.target.value)})}
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </form>
                            </div>
                        </div>

                        {/* Accounts List */}
                        <div className="card border-0 shadow-sm">
                            <div className="card-header bg-white py-3">
                                <div className="d-flex justify-content-between align-items-center">
                                    <h5 className="fw-bold text-dark mb-0">Gestion des Comptes</h5>
                                    <div className="d-flex gap-2">
                                        <button className="btn btn-outline-secondary btn-sm">
                                            <Search size={16} className="me-2" />
                                            Rechercher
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
                                        <th className="px-3 py-2 text-muted small fw-bold">RIB</th>
                                        <th className="py-2 text-muted small fw-bold">CLIENT</th>
                                        <th className="py-2 text-muted small fw-bold">TYPE</th>
                                        <th className="py-2 text-muted small fw-bold">SOLDE</th>
                                        <th className="py-2 text-muted small fw-bold">STATUT</th>
                                        <th className="px-3 py-2 text-muted small fw-bold text-center">ACTIONS</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {accounts.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="text-center py-4 text-muted">
                                                Aucun compte trouvé.
                                            </td>
                                        </tr>
                                    ) : (
                                        accounts.map((acc: any) => (
                                            <tr key={acc.id}>
                                                <td className="px-3 font-monospace small">
                                                    <code className="small">{acc.rib}</code>
                                                </td>
                                                <td className="fw-bold small">
                                                    {clients.find(c => c.id === acc.clientId)?.nom || 'Inconnu'}
                                                </td>
                                                <td>
                                                        <span className={`badge ${acc.type === 'EPARGNE' ? 'bg-warning text-dark' : 'bg-info text-dark'} py-1 px-2 small`}>
                                                            {acc.type || 'COURANT'}
                                                        </span>
                                                </td>
                                                <td className="fw-bold small">
                                                    {acc.solde.toLocaleString('fr-FR')} MAD
                                                </td>
                                                <td>
                                                        <span className={`badge ${acc.status === 'OUVERT' ? 'bg-success' : 'bg-danger'} py-1 px-2 small`}>
                                                            {acc.status}
                                                        </span>
                                                </td>
                                                <td className="px-3">
                                                    <div className="btn-group btn-group-sm">
                                                        <button
                                                            className="btn btn-outline-warning btn-sm"
                                                            onClick={() => handleChangeStatus(acc.id, 'BLOQUE')}
                                                            title="Bloquer"
                                                        >
                                                            <Lock size={14} />
                                                        </button>
                                                        <button
                                                            className="btn btn-outline-danger btn-sm"
                                                            onClick={() => handleChangeStatus(acc.id, 'CLOTURE')}
                                                            title="Clôturer"
                                                        >
                                                            <XCircle size={14} />
                                                        </button>
                                                        <button
                                                            className="btn btn-outline-success btn-sm"
                                                            onClick={() => handleChangeStatus(acc.id, 'OUVERT')}
                                                            title="Activer"
                                                        >
                                                            <CheckCircle size={14} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </>
                )}

                {/* STATS VIEW */}
                {activeTab === 'stats' && (
                    <div className="row">
                        <div className="col-lg-8">
                            <div className="card border-0 shadow-sm mb-4">
                                <div className="card-header bg-white py-3">
                                    <h5 className="fw-bold text-dark mb-0">Statistiques de l'Agence</h5>
                                </div>
                                <div className="card-body p-3">
                                    <div className="row text-center">
                                        <div className="col-6 col-md-3 mb-3">
                                            <div className="p-3 rounded-3 bg-primary bg-opacity-10">
                                                <h2 className="fw-bold text-primary mb-1 fs-4">{stats.totalClients}</h2>
                                                <p className="text-muted mb-0 small">Clients Totaux</p>
                                            </div>
                                        </div>
                                        <div className="col-6 col-md-3 mb-3">
                                            <div className="p-3 rounded-3 bg-success bg-opacity-10">
                                                <h2 className="fw-bold text-success mb-1 fs-4">{stats.totalAccounts}</h2>
                                                <p className="text-muted mb-0 small">Comptes Totaux</p>
                                            </div>
                                        </div>
                                        <div className="col-6 col-md-3 mb-3">
                                            <div className="p-3 rounded-3 bg-warning bg-opacity-10">
                                                <h2 className="fw-bold text-warning mb-1 fs-4">{stats.activeAccounts}</h2>
                                                <p className="text-muted mb-0 small">Comptes Actifs</p>
                                            </div>
                                        </div>
                                        <div className="col-6 col-md-3 mb-3">
                                            <div className="p-3 rounded-3 bg-info bg-opacity-10">
                                                <h2 className="fw-bold text-info mb-1 fs-4">{Math.round(stats.totalBalance / stats.totalAccounts) || 0}</h2>
                                                <p className="text-muted mb-0 small">Moyenne par Compte</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="col-lg-4">
                            <div className="card border-0 shadow-sm h-100">
                                <div className="card-header bg-white py-3">
                                    <h5 className="fw-bold text-dark mb-0">Actions Rapides</h5>
                                </div>
                                <div className="card-body p-3">
                                    <div className="d-grid gap-2">
                                        <button
                                            className="btn btn-primary py-2 d-flex align-items-center justify-content-center"
                                            onClick={() => setActiveTab('clients')}
                                        >
                                            <UserPlus size={18} className="me-2" />
                                            Nouveau Client
                                        </button>
                                        <button
                                            className="btn btn-success py-2 d-flex align-items-center justify-content-center"
                                            onClick={() => setActiveTab('accounts')}
                                        >
                                            <CreditCard size={18} className="me-2" />
                                            Nouveau Compte
                                        </button>
                                        <button className="btn btn-outline-secondary py-2 d-flex align-items-center justify-content-center">
                                            <Download size={18} className="me-2" />
                                            Rapport Mensuel
                                        </button>
                                    </div>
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
                    min-width: 220px;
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
                    .stats-card h2 {
                        font-size: 1.5rem !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default AgentDashboard;