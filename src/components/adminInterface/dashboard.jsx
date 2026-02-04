import React, { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Home, Calendar, TrendingUp, Users, MapPin, DollarSign, Eye, ChevronDown, Filter, Download, Facebook, Sparkles, AlertCircle, UserCheck, Handshake, Clock, CheckCircle, XCircle, MessageSquare } from 'lucide-react';
import { apiUrl, token } from '../common/http';

function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  
  // États pour les données
  const [properties, setProperties] = useState([]);
  const [clients, setClients] = useState([]);
  const [partners, setPartners] = useState([]);
  const [partnerRequests, setPartnerRequests] = useState([]);
  const [contactMessages, setContactMessages] = useState([]);
  
  const [statistics, setStatistics] = useState({
    totalProperties: 0,
    availableProperties: 0,
    reservedProperties: 0,
    occupancyRate: 0,
    totalRevenue: 0,
    totalClients: 0,
    activeClients: 0,
    newClients: 0,
    totalPartners: 0,
    activePartners: 0,
    pendingRequests: 0,
    approvedRequests: 0,
    rejectedRequests: 0,
    totalMessages: 0,
    unreadMessages: 0,
  });
  
  const [monthlyData, setMonthlyData] = useState([]);
  const [userGrowthData, setUserGrowthData] = useState([]);

  // Récupérer toutes les données
  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const headers = {
        'Authorization': `Bearer ${token()}`,
        'Content-Type': 'application/json',
      };

      // 📊 API CALL: Récupérer les services (logements)
      const servicesResponse = await fetch(`${apiUrl}services`, { headers });
      
      // 👥 API CALL: Récupérer les clients
      const clientsResponse = await fetch(`${apiUrl}getClients`, { headers });
      
      // 🤝 API CALL: Récupérer les partenaires
      const partnersResponse = await fetch(`${apiUrl}getPartners`, { headers });
      
      // 📝 API CALL: Récupérer les demandes de partenariat
      const requestsResponse = await fetch(`${apiUrl}admin/partner-requests`, { headers });
      
      // 💬 API CALL: Récupérer les messages de contact
      const messagesResponse = await fetch(`${apiUrl}admin/contact-messages`, { headers });

      // Traiter les réponses
      if (servicesResponse.ok) {
        const servicesData = await servicesResponse.json();
        setProperties(servicesData.data || servicesData);
      }

      if (clientsResponse.ok) {
        const clientsData = await clientsResponse.json();
        setClients(clientsData.data || clientsData);
      }

      if (partnersResponse.ok) {
        const partnersData = await partnersResponse.json();
        setPartners(partnersData.data || partnersData);
      }

      if (requestsResponse.ok) {
        const requestsData = await requestsResponse.json();
        setPartnerRequests(requestsData.data || requestsData);
      }

      if (messagesResponse.ok) {
        const messagesData = await messagesResponse.json();
        setContactMessages(messagesData.data || messagesData);
      }

      // Calculer les statistiques
      calculateAllStatistics();

    } catch (err) {
      console.error('Erreur:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const calculateAllStatistics = () => {
    // Statistiques des logements
    const total = properties.length;
    const available = properties.filter(s => s.status === 'available' || !s.status).length;
    const reserved = total - available;
    const occupancy = total > 0 ? ((reserved / total) * 100).toFixed(1) : 0;
    const revenue = properties.reduce((sum, service) => sum + (parseFloat(service.price) || 0), 0);

    // Statistiques des clients
    const totalClients = clients.length;
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const newClients = clients.filter(c => new Date(c.created_at) >= sevenDaysAgo).length;
    const activeClients = clients.filter(c => c.status === 'active' || !c.status).length;

    // Statistiques des partenaires
    const totalPartners = partners.length;
    const activePartners = partners.filter(p => p.status === 'active' || !p.status).length;

    // Statistiques des demandes de partenariat
    const pendingRequests = partnerRequests.filter(r => r.status === 'pending').length;
    const approvedRequests = partnerRequests.filter(r => r.status === 'approved').length;
    const rejectedRequests = partnerRequests.filter(r => r.status === 'rejected').length;

    // Statistiques des messages
    const totalMessages = contactMessages.length;
   

    setStatistics({
      totalProperties: total,
      availableProperties: available,
      reservedProperties: reserved,
      occupancyRate: occupancy,
      totalRevenue: revenue,
      totalClients,
      activeClients,
      newClients,
      totalPartners,
      activePartners,
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      totalMessages,
      
    });

    // Générer des données mensuelles
    setMonthlyData([
      { month: 'Juin', reservations: Math.floor(total * 0.4), revenue: revenue * 0.22, clients: Math.floor(totalClients * 0.2) },
      { month: 'Juillet', reservations: Math.floor(total * 0.6), revenue: revenue * 0.28, clients: Math.floor(totalClients * 0.25) },
      { month: 'Août', reservations: Math.floor(total * 0.75), revenue: revenue * 0.32, clients: Math.floor(totalClients * 0.3) },
      { month: 'Septembre', reservations: Math.floor(total * 0.5), revenue: revenue * 0.18, clients: Math.floor(totalClients * 0.25) },
    ]);

    // Données de croissance des utilisateurs
    setUserGrowthData([
      { month: 'Jan', clients: Math.floor(totalClients * 0.4), partners: Math.floor(totalPartners * 0.3) },
      { month: 'Fév', clients: Math.floor(totalClients * 0.5), partners: Math.floor(totalPartners * 0.4) },
      { month: 'Mar', clients: Math.floor(totalClients * 0.65), partners: Math.floor(totalPartners * 0.55) },
      { month: 'Avr', clients: Math.floor(totalClients * 0.75), partners: Math.floor(totalPartners * 0.7) },
      { month: 'Mai', clients: Math.floor(totalClients * 0.85), partners: Math.floor(totalPartners * 0.85) },
      { month: 'Juin', clients: totalClients, partners: totalPartners },
    ]);
  };

  // Recalculer quand les données changent
  useEffect(() => {
    if (properties.length > 0 || clients.length > 0 || partners.length > 0) {
      calculateAllStatistics();
    }
  }, [properties, clients, partners, partnerRequests, contactMessages]);

  // Données pour les graphiques
  const getPropertyTypeData = () => {
    if (!properties.length) return [];
    
    const types = properties.reduce((acc, prop) => {
      const type = prop.type || 'Autre';
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {});

    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444'];
    return Object.entries(types).map(([name, value], index) => ({
      name,
      value,
      color: colors[index % colors.length]
    }));
  };

  const getLocationData = () => {
    if (!properties.length) return [];
    
    const locations = properties.reduce((acc, prop) => {
      const location = prop.location || 'Non spécifié';
      acc[location] = (acc[location] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(locations)
      .map(([location, count]) => ({ location, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  };

  // Données pour les demandes de partenariat
  const partnerRequestsData = [
    { name: 'En attente', value: statistics.pendingRequests, color: '#f59e0b' },
    { name: 'Approuvées', value: statistics.approvedRequests, color: '#10b981' },
    { name: 'Refusées', value: statistics.rejectedRequests, color: '#ef4444' },
  ].filter(item => item.value > 0);

  // Filtrage des propriétés
  const filteredProperties = properties.filter(property => {
    if (selectedStatus !== 'all') {
      const status = property.status || 'available';
      if (status !== selectedStatus) return false;
    }
    return true;
  }).slice(0, 5); // Afficher seulement les 5 premiers

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Chargement du dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.errorContainer}>
        <AlertCircle size={48} color="#ef4444" />
        <h2 style={styles.errorTitle}>Erreur de chargement</h2>
        <p style={styles.errorText}>{error}</p>
        <button onClick={fetchDashboardData} style={styles.btnPrimary}>
          Réessayer
        </button>
      </div>
    );
  }

  const propertyTypeData = getPropertyTypeData();
  const locationData = getLocationData();

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>

      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Dashboard Tuniloc</h1>
          <p style={styles.subtitle}>Vue d'ensemble de votre plateforme</p>
        </div>
        <div style={styles.headerActions}>
          <button style={styles.btnSecondary} onClick={fetchDashboardData}>
            <Download size={18} />
            Actualiser
          </button>
          <button style={styles.btnPrimary}>
            <Calendar size={18} />
            Voir Calendrier
          </button>
        </div>
      </div>

      {/* Section: Statistiques Principales */}
      <div style={styles.sectionTitle}>
        <Home size={20} />
        <h2 style={styles.sectionTitleText}>Logements & Réservations</h2>
      </div>
      <div style={styles.statsGrid}>
        <StatCard
          icon={<Home size={24} />}
          title="Total Logements"
          value={statistics.totalProperties}
          trend={`${statistics.totalProperties} biens`}
          color="#3b82f6"
          bgColor="#eff6ff"
        />
        <StatCard
          icon={<Calendar size={24} />}
          title="Disponibles"
          value={statistics.availableProperties}
          trend={`${statistics.availableProperties} biens libres`}
          color="#10b981"
          bgColor="#f0fdf4"
        />
        <StatCard
          icon={<TrendingUp size={24} />}
          title="Réservés"
          value={statistics.reservedProperties}
          trend={`${statistics.occupancyRate}% taux d'occupation`}
          color="#f59e0b"
          bgColor="#fffbeb"
        />
        <StatCard
          icon={<DollarSign size={24} />}
          title="Revenus Potentiels"
          value={`${Math.round(statistics.totalRevenue).toLocaleString()} TND`}
          trend="Valeur totale"
          color="#8b5cf6"
          bgColor="#faf5ff"
        />
      </div>

      {/* Section: Utilisateurs */}
      <div style={styles.sectionTitle}>
        <Users size={20} />
        <h2 style={styles.sectionTitleText}>Clients & Partenaires</h2>
      </div>
      <div style={styles.statsGrid}>
        <StatCard
          icon={<Users size={24} />}
          title="Total Clients"
          value={statistics.totalClients}
          trend={`${statistics.newClients} nouveaux (7 jours)`}
          color="#3b82f6"
          bgColor="#eff6ff"
        />
        <StatCard
          icon={<UserCheck size={24} />}
          title="Clients Actifs"
          value={statistics.activeClients}
          trend={`${((statistics.activeClients/statistics.totalClients)*100 || 0).toFixed(0)}% du total`}
          color="#10b981"
          bgColor="#f0fdf4"
        />
        <StatCard
          icon={<Handshake size={24} />}
          title="Total Partenaires"
          value={statistics.totalPartners}
          color="#8b5cf6"
          bgColor="#faf5ff"
        />
        <StatCard
          icon={<MessageSquare size={24} />}
          title="Messages Contact"
          value={statistics.totalMessages}
          trend={`${statistics.unreadMessages} non lus`}
          color="#f59e0b"
          bgColor="#fffbeb"
        />
      </div>

      {/* Section: Demandes de Partenariat */}
      <div style={styles.sectionTitle}>
        <Clock size={20} />
        <h2 style={styles.sectionTitleText}>Demandes de Partenariat</h2>
      </div>
      <div style={styles.statsGrid}>
        <StatCard
          icon={<Clock size={24} />}
          title="En Attente"
          value={statistics.pendingRequests}
          trend="À traiter"
          color="#f59e0b"
          bgColor="#fffbeb"
        />
        <StatCard
          icon={<CheckCircle size={24} />}
          title="Approuvées"
          value={statistics.approvedRequests}
          trend="Validées"
          color="#10b981"
          bgColor="#f0fdf4"
        />
        <StatCard
          icon={<XCircle size={24} />}
          title="Refusées"
          value={statistics.rejectedRequests}
          trend="Rejetées"
          color="#ef4444"
          bgColor="#fef2f2"
        />
        <StatCard
          icon={<TrendingUp size={24} />}
          title="Taux d'Approbation"
          value={`${((statistics.approvedRequests/(statistics.approvedRequests+statistics.rejectedRequests))*100 || 0).toFixed(0)}%`}
          trend="Moyenne"
          color="#3b82f6"
          bgColor="#eff6ff"
        />
      </div>

      {/* Graphiques */}
      {monthlyData.length > 0 && (
        <div style={styles.chartsGrid}>
          {/* Réservations par mois */}
          <div style={styles.chartCard}>
            <div style={styles.chartHeader}>
              <h3 style={styles.chartTitle}>Réservations Mensuelles</h3>
              <select style={styles.select}>
                <option>2024</option>
              </select>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                <Bar dataKey="reservations" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Revenus mensuels */}
          <div style={styles.chartCard}>
            <div style={styles.chartHeader}>
              <h3 style={styles.chartTitle}>Revenus Mensuels (TND)</h3>
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Croissance des utilisateurs */}
          {userGrowthData.length > 0 && (
            <div style={styles.chartCard}>
              <h3 style={styles.chartTitle}>Croissance Clients/Partenaires</h3>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={userGrowthData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="month" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }} />
                  <Legend />
                  <Line type="monotone" dataKey="clients" stroke="#3b82f6" strokeWidth={2} name="Clients" />
                  <Line type="monotone" dataKey="partners" stroke="#8b5cf6" strokeWidth={2} name="Partenaires" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Statut des demandes (Pie) */}
          {partnerRequestsData.length > 0 && (
            <div style={styles.chartCard}>
              <h3 style={styles.chartTitle}>Statut Demandes Partenariat</h3>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={partnerRequestsData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    dataKey="value"
                    label
                  >
                    {partnerRequestsData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* Publications IA */}
      <div style={styles.aiSection}>
        <div style={styles.aiHeader}>
          <div style={styles.aiTitleGroup}>
            <Sparkles size={24} color="#8b5cf6" />
            <h3 style={styles.aiTitle}>Publications IA pour Facebook</h3>
          </div>
          <button style={styles.btnAi}>
            <Facebook size={18} />
            Générer Publication
          </button>
        </div>
        <div style={styles.aiGrid}>
          <AIPostCard
            property="Promotion Été 2024"
            text="🌊 Découvrez nos {statistics.totalProperties} propriétés exceptionnelles ! {statistics.availableProperties} disponibles dès maintenant. Réservez votre location de rêve en Tunisie ! 🏖️"
            engagement={`Portée estimée: ${statistics.totalClients * 15} personnes`}
          />
          <AIPostCard
            property="Nouveaux Partenaires"
            text="🤝 {statistics.totalPartners} partenaires de confiance nous font confiance ! Rejoignez notre réseau et développez votre activité de location. 📈"
            engagement={`Engagement estimé: ${Math.floor(statistics.totalPartners * 8)} interactions`}
          />
          <AIPostCard
            property="Témoignages Clients"
            text="⭐ Plus de {statistics.totalClients} clients satisfaits ! Consultez leurs avis et trouvez la location parfaite pour vos vacances. 🌴"
            engagement={`Partages estimés: ${Math.floor(statistics.totalClients * 0.15)}`}
          />
        </div>
      </div>

      {/* Aperçu Logements Récents */}
      {filteredProperties.length > 0 && (
        <div style={styles.tableCard}>
          <div style={styles.tableHeader}>
            <h3 style={styles.tableTitle}>Logements Récents</h3>
            <button style={styles.btnFilter} onClick={() => window.location.href = '/admin/listings'}>
              Voir tout ({properties.length})
            </button>
          </div>
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Logement</th>
                  <th style={styles.th}>Type</th>
                  <th style={styles.th}>Localisation</th>
                  <th style={styles.th}>Prix/Mois</th>
                  <th style={styles.th}>Statut</th>
                </tr>
              </thead>
              <tbody>
                {filteredProperties.map((property) => (
                  <tr key={property.id} style={styles.tr}>
                    <td style={styles.td}>
                      <div style={styles.propertyCell}>
                        {property.image && (
                          <img 
                            src={property.image.includes('http') ? property.image : `http://127.0.0.1:8000/storage/${property.image}`}
                            alt={property.title} 
                            style={styles.propertyImage}
                            onError={(e) => e.target.src = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=300'}
                          />
                        )}
                        <div>
                          <div style={styles.propertyTitle}>{property.title || 'Sans titre'}</div>
                          <div style={styles.propertyRooms}>{property.category || 'Catégorie'}</div>
                        </div>
                      </div>
                    </td>
                    <td style={styles.td}>{property.type || 'N/A'}</td>
                    <td style={styles.td}>
                      <div style={styles.locationCell}>
                        <MapPin size={14} color="#6b7280" />
                        {property.location || 'Non spécifié'}
                      </div>
                    </td>
                    <td style={styles.td}>
                      <strong>{parseFloat(property.price || 0).toLocaleString()} TND</strong>
                    </td>
                    <td style={styles.td}>
                      <span style={{
                        ...styles.badge,
                        ...(property.status === 'reserved' ? styles.badgeOrange : styles.badgeGreen)
                      }}>
                        {property.status === 'reserved' ? 'Réservé' : 'Disponible'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// Composant Carte Statistique
const StatCard = ({ icon, title, value, trend, color, bgColor }) => (
  <div style={{ ...styles.statCard, borderLeft: `4px solid ${color}` }}>
    <div style={{ ...styles.statIcon, backgroundColor: bgColor, color }}>
      {icon}
    </div>
    <div style={styles.statContent}>
      <p style={styles.statTitle}>{title}</p>
      <h2 style={styles.statValue}>{value}</h2>
      <p style={styles.statTrend}>{trend}</p>
    </div>
  </div>
);

// Composant Carte Publication IA
const AIPostCard = ({ property, text, engagement }) => (
  <div style={styles.aiCard}>
    <div style={styles.aiCardHeader}>
      <Facebook size={20} color="#1877f2" />
      <span style={styles.aiCardTitle}>{property}</span>
    </div>
    <p style={styles.aiCardText}>{text}</p>
    <div style={styles.aiCardFooter}>
      <span style={styles.aiEngagement}>{engagement}</span>
      <div style={styles.aiActions}>
        <button style={styles.btnSmall}>Éditer</button>
        <button style={{...styles.btnSmall, ...styles.btnSmallPrimary}}>Publier</button>
      </div>
    </div>
  </div>
);

const styles = {
  container: {
    padding: '24px',
    backgroundColor: '#f9fafb',
    minHeight: '100vh',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    gap: '16px',
  },
  spinner: {
    width: '48px',
    height: '48px',
    border: '4px solid #e5e7eb',
    borderTop: '4px solid #3b82f6',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  loadingText: {
    fontSize: '16px',
    color: '#6b7280',
  },
  errorContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '60vh',
    gap: '16px',
  },
  errorTitle: {
    fontSize: '24px',
    fontWeight: '600',
    color: '#111827',
  },
  errorText: {
    fontSize: '16px',
    color: '#6b7280',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '32px',
    flexWrap: 'wrap',
    gap: '16px',
  },
  title: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#111827',
    margin: 0,
  },
  subtitle: {
    fontSize: '16px',
    color: '#6b7280',
    margin: '4px 0 0 0',
  },
  sectionTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '16px',
    marginTop: '32px',
  },
  sectionTitleText: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#111827',
    margin: 0,
  },
  headerActions: {
    display: 'flex',
    gap: '12px',
  },
  btnPrimary: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 24px',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  btnSecondary: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 24px',
    backgroundColor: 'white',
    color: '#374151',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px',
    marginBottom: '32px',
  },
  statCard: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    display: 'flex',
    gap: '16px',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
  },
  statIcon: {
    width: '56px',
    height: '56px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  statContent: {
    flex: 1,
  },
  statTitle: {
    fontSize: '14px',
    color: '#6b7280',
    margin: '0 0 8px 0',
    fontWeight: '500',
  },
  statValue: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#111827',
    margin: '0 0 4px 0',
  },
  statTrend: {
    fontSize: '13px',
    color: '#10b981',
    margin: 0,
    fontWeight: '500',
  },
  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
    gap: '20px',
    marginBottom: '32px',
  },
  chartCard: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  chartHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  chartTitle: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#111827',
    margin: 0,
  },
  select: {
    padding: '8px 12px',
    border: '1px solid #e5e7eb',
    borderRadius: '6px',
    fontSize: '14px',
    color: '#374151',
    backgroundColor: 'white',
    cursor: 'pointer',
  },
  aiSection: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    marginBottom: '32px',
  },
  aiHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
    flexWrap: 'wrap',
    gap: '16px',
  },
  aiTitleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  aiTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#111827',
    margin: 0,
  },
  btnAi: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 20px',
    backgroundColor: '#8b5cf6',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  aiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '16px',
  },
  aiCard: {
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '16px',
    backgroundColor: '#fafafa',
  },
  aiCardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px',
  },
  aiCardTitle: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#111827',
  },
  aiCardText: {
    fontSize: '14px',
    color: '#374151',
    lineHeight: '1.6',
    margin: '0 0 12px 0',
  },
  aiCardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '12px',
    borderTop: '1px solid #e5e7eb',
  },
  aiEngagement: {
    fontSize: '12px',
    color: '#6b7280',
  },
  aiActions: {
    display: 'flex',
    gap: '8px',
  },
  btnSmall: {
    padding: '6px 12px',
    backgroundColor: 'white',
    color: '#374151',
    border: '1px solid #e5e7eb',
    borderRadius: '6px',
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  btnSmallPrimary: {
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
  },
  tableCard: {
    backgroundColor: 'white',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    marginBottom: '32px',
  },
  tableHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '16px',
  },
  tableTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#111827',
    margin: 0,
  },
  filters: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
  },
  btnFilter: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    backgroundColor: 'white',
    color: '#374151',
    border: '1px solid #e5e7eb',
    borderRadius: '6px',
    fontSize: '14px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '48px',
    gap: '16px',
  },
  emptyText: {
    fontSize: '16px',
    color: '#6b7280',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    textAlign: 'left',
    padding: '12px',
    fontSize: '13px',
    fontWeight: '600',
    color: '#6b7280',
    borderBottom: '2px solid #e5e7eb',
    backgroundColor: '#f9fafb',
  },
  tr: {
    borderBottom: '1px solid #f3f4f6',
    transition: 'background-color 0.2s',
  },
  td: {
    padding: '16px 12px',
    fontSize: '14px',
    color: '#374151',
  },
  propertyCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  propertyImage: {
    width: '60px',
    height: '60px',
    borderRadius: '8px',
    objectFit: 'cover',
  },
  propertyTitle: {
    fontWeight: '600',
    color: '#111827',
    marginBottom: '4px',
  },
  propertyRooms: {
    fontSize: '12px',
    color: '#6b7280',
  },
  locationCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  badge: {
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600',
    display: 'inline-block',
  },
  badgeGreen: {
    backgroundColor: '#d1fae5',
    color: '#065f46',
  },
  badgeOrange: {
    backgroundColor: '#fed7aa',
    color: '#92400e',
  },
  actions: {
    display: 'flex',
    gap: '8px',
  },
  btnIcon: {
    padding: '8px',
    backgroundColor: 'transparent',
    border: '1px solid #e5e7eb',
    borderRadius: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#6b7280',
    transition: 'all 0.2s',
  },
};

export default AdminDashboard;