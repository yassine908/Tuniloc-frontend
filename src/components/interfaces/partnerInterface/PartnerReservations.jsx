import React, { useState, useEffect } from 'react';
import { Calendar, DollarSign, Home, User, Mail, Phone, Search, Filter, TrendingUp } from 'lucide-react';
import { fileUrl } from '../../common/http';
import { useLanguage } from '../../common/LanguageContext';

const PartnerReservations = () => {
  const { language, t } = useLanguage();
  const [reservations, setReservations] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const token = JSON.parse(localStorage.getItem('userInfo'))?.token;
      
      const response = await fetch('http://127.0.0.1:8000/api/partner/reservations', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });

      const result = await response.json();

      if (result.status) {
        setReservations(result.data);
        setStats(result.stats);
      } else {
        console.error('Error:', result.message);
      }
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredReservations = reservations.filter(reservation => {
    const matchesSearch = 
      reservation.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation.service?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      reservation.user?.email?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter = 
      filterStatus === 'all' ? true :
      filterStatus === 'active' ? reservation.service?.availability === 'reserved' :
      reservation.service?.availability === 'available';

    return matchesSearch && matchesFilter;
  });

  const formatDate = (dateString) => {
    const locale = language === 'ar' ? 'ar-TN' : language === 'en' ? 'en-US' : 'fr-FR';
    return new Date(dateString).toLocaleDateString(locale, {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatPrice = (price) => {
    const locale = language === 'ar' ? 'ar-TN' : language === 'en' ? 'en-US' : 'fr-TN';
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'TND',
      minimumFractionDigits: 0
    }).format(price);
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>{t('Chargement des reservations...', 'Loading reservations...', 'جار تحميل الحجوزات...')}</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>{t('Mes Reservations', 'My Reservations', 'حجوزاتي')}</h1>
          <p style={styles.subtitle}>{t('Gerez toutes vos reservations en un coup d oeil', 'Manage all your reservations at a glance', 'ادِر كل حجوزاتك بنظرة واحدة')}</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div style={styles.statsGrid}>
        <div style={{...styles.statCard, ...styles.statCard1}}>
          <div style={styles.statIcon}>
            <Calendar size={24} color="#059669" />
          </div>
          <div>
            <p style={styles.statLabel}>{t('Total Reservations', 'Total Reservations', 'اجمالي الحجوزات')}</p>
            <p style={styles.statValue}>{stats.total_reservations || 0}</p>
          </div>
        </div>

        <div style={{...styles.statCard, ...styles.statCard2}}>
          <div style={styles.statIcon}>
            <TrendingUp size={24} color="#3b82f6" />
          </div>
          <div>
            <p style={styles.statLabel}>{t('Reservations Actives', 'Active Reservations', 'الحجوزات النشطة')}</p>
            <p style={styles.statValue}>{stats.active || 0}</p>
          </div>
        </div>

        <div style={{...styles.statCard, ...styles.statCard3}}>
          <div style={styles.statIcon}>
            <Home size={24} color="#f59e0b" />
          </div>
          <div>
            <p style={styles.statLabel}>{t('Terminees', 'Completed', 'مكتملة')}</p>
            <p style={styles.statValue}>{stats.available || 0}</p>
          </div>
        </div>

        <div style={{...styles.statCard, ...styles.statCard4}}>
          <div style={styles.statIcon}>
            <DollarSign size={24} color="#10b981" />
          </div>
          <div>
            <p style={styles.statLabel}>{t('Revenus Totaux', 'Total Revenue', 'اجمالي الايرادات')}</p>
            <p style={styles.statValue}>{formatPrice(stats.total_revenue || 0)}</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div style={styles.filtersContainer}>
        <div style={styles.searchBox}>
          <Search size={20} color="#6b7280" />
          <input
            type="text"
            placeholder={t('Rechercher par client, service...', 'Search by client, service...', 'ابحث حسب العميل او الخدمة...')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
        </div>

        <div style={styles.filterButtons}>
          <button
            onClick={() => setFilterStatus('all')}
            style={{
              ...styles.filterBtn,
              ...(filterStatus === 'all' ? styles.filterBtnActive : {})
            }}
          >
            <Filter size={16} />
            {t('Toutes', 'All', 'الكل')} ({reservations.length})
          </button>
          <button
            onClick={() => setFilterStatus('active')}
            style={{
              ...styles.filterBtn,
              ...(filterStatus === 'active' ? styles.filterBtnActive : {})
            }}
          >
            {t('Actives', 'Active', 'نشطة')} ({stats.active || 0})
          </button>
          <button
            onClick={() => setFilterStatus('completed')}
            style={{
              ...styles.filterBtn,
              ...(filterStatus === 'completed' ? styles.filterBtnActive : {})
            }}
          >
            {t('Terminees', 'Completed', 'مكتملة')} ({stats.available || 0})
          </button>
        </div>
      </div>

      {/* Reservations List */}
      {filteredReservations.length === 0 ? (
        <div style={styles.emptyState}>
          <Calendar size={64} color="#d1d5db" />
          <p style={styles.emptyText}>{t('Aucune reservation trouvee', 'No reservations found', 'لم يتم العثور على حجوزات')}</p>
          <p style={styles.emptySubtext}>
            {searchTerm
              ? t('Essayez de modifier votre recherche', 'Try adjusting your search', 'حاول تعديل البحث')
              : t('Les reservations apparaitront ici', 'Reservations will appear here', 'ستظهر الحجوزات هنا')}
          </p>
        </div>
      ) : (
        <div style={styles.reservationsList}>
          {filteredReservations.map((reservation) => (
            <div key={reservation.id} style={styles.reservationCard}>
              {/* Service Image & Info */}
              <div style={styles.cardLeft}>
                <div style={styles.imageContainer}>
                  {reservation.service?.images?.[0]?.name ? (
                    <img
                      src={`${fileUrl}uploads/services/small/${reservation.service.images[0].name}`}
                      alt={reservation.service?.title}
                      style={styles.serviceImage}
                    />
                  ) : (
                    <div style={styles.imagePlaceholder}>
                      <Home size={32} color="#9ca3af" />
                    </div>
                  )}
                  <div style={{
                    ...styles.statusBadge,
                    backgroundColor: reservation.service?.availability === 'reserved' ? '#10b981' : '#6b7280'
                  }}>
                    {reservation.service?.availability === 'reserved'
                      ? t('Active', 'Active', 'نشطة')
                      : t('Terminee', 'Completed', 'مكتملة')}
                  </div>
                </div>

                <div style={styles.serviceInfo}>
                  <h3 style={styles.serviceTitle}>{reservation.service?.title || t('Service inconnu', 'Unknown service', 'خدمة غير معروفة')}</h3>
                  <div style={styles.serviceDetails}>
                    <span style={styles.serviceType}>
                      {reservation.service?.type || 'N/A'}
                    </span>
                    <span style={styles.serviceSeparator}>•</span>
                    <span style={styles.serviceLocation}>
                      {reservation.service?.localisation || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Client Info */}
              <div style={styles.clientInfo}>
                <div style={styles.clientHeader}>
                  <User size={18} color="#059669" />
                  <span style={styles.clientLabel}>{t('Client', 'Client', 'العميل')}</span>
                </div>
                <p style={styles.clientName}>{reservation.user?.name || 'N/A'}</p>
                <div style={styles.clientContact}>
                  <Mail size={14} color="#6b7280" />
                  <span style={styles.contactText}>{reservation.user?.email || 'N/A'}</span>
                </div>
                {reservation.user?.phone && (
                  <div style={styles.clientContact}>
                    <Phone size={14} color="#6b7280" />
                    <span style={styles.contactText}>{reservation.user.phone}</span>
                  </div>
                )}
              </div>

              {/* Reservation Details */}
              <div style={styles.reservationDetails}>
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>{t('Duree', 'Duration', 'المدة')}</span>
                  <span style={styles.detailValue}>
                    {reservation.nb_mois} {t('mois', 'months', 'اشهر')}
                  </span>
                </div>
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>{t('Tarif', 'Rate', 'السعر')}</span>
                  <span style={styles.detailValue}>
                    {reservation.service?.rental_type === 'daily'
                      ? `${formatPrice(reservation.service?.price_per_day || 0)}/jour`
                      : reservation.service?.rental_type === 'monthly'
                      ? `${formatPrice(reservation.service?.price_per_month || 0)}/mois`
                      : reservation.service?.rental_type === 'both'
                      ? `${formatPrice(reservation.service?.price_per_day || 0)}/jour`
                      : formatPrice(reservation.service?.price_per_month || reservation.service?.price_per_day || 0)}
                  </span>
                </div>
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>{t('Total', 'Total', 'الاجمالي')}</span>
                  <span style={{...styles.detailValue, ...styles.totalPrice}}>
                    {formatPrice(reservation.f_price || 0)}
                  </span>
                </div>
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>{t('Date', 'Date', 'التاريخ')}</span>
                  <span style={styles.detailValue}>
                    {formatDate(reservation.created_at)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    padding: '2rem',
    maxWidth: '1400px',
    margin: '0 auto',
    backgroundColor: '#f9fafb',
    minHeight: '100vh',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '400px',
    gap: '1rem',
  },
  spinner: {
    width: '48px',
    height: '48px',
    border: '4px solid #e5e7eb',
    borderTop: '4px solid #059669',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  loadingText: {
    color: '#6b7280',
    fontSize: '1rem',
  },
  header: {
    marginBottom: '2rem',
  },
  title: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#111827',
    margin: '0 0 0.5rem 0',
  },
  subtitle: {
    fontSize: '1rem',
    color: '#6b7280',
    margin: 0,
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem',
  },
  statCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '1rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
  },
  statCard1: {
    borderLeft: '4px solid #059669',
  },
  statCard2: {
    borderLeft: '4px solid #3b82f6',
  },
  statCard3: {
    borderLeft: '4px solid #f59e0b',
  },
  statCard4: {
    borderLeft: '4px solid #10b981',
  },
  statIcon: {
    width: '48px',
    height: '48px',
    borderRadius: '0.75rem',
    backgroundColor: '#f0fdf4',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: {
    fontSize: '0.875rem',
    color: '#6b7280',
    margin: '0 0 0.25rem 0',
  },
  statValue: {
    fontSize: '1.75rem',
    fontWeight: '700',
    color: '#111827',
    margin: 0,
  },
  filtersContainer: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '2rem',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  searchBox: {
    flex: '1',
    minWidth: '250px',
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    backgroundColor: 'white',
    padding: '0.75rem 1rem',
    borderRadius: '0.75rem',
    border: '1px solid #e5e7eb',
  },
  searchInput: {
    flex: 1,
    border: 'none',
    outline: 'none',
    fontSize: '0.95rem',
    color: '#111827',
  },
  filterButtons: {
    display: 'flex',
    gap: '0.5rem',
  },
  filterBtn: {
    padding: '0.75rem 1.25rem',
    border: '1px solid #e5e7eb',
    borderRadius: '0.75rem',
    backgroundColor: 'white',
    color: '#6b7280',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: '500',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    transition: 'all 0.2s',
  },
  filterBtnActive: {
    backgroundColor: '#059669',
    color: 'white',
    borderColor: '#059669',
  },
  reservationsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  reservationCard: {
    backgroundColor: 'white',
    borderRadius: '1rem',
    padding: '1.5rem',
    display: 'grid',
    gridTemplateColumns: '1fr auto auto',
    gap: '2rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    transition: 'box-shadow 0.2s',
  },
  cardLeft: {
    display: 'flex',
    gap: '1.5rem',
    alignItems: 'flex-start',
  },
  imageContainer: {
    position: 'relative',
    width: '120px',
    height: '120px',
    borderRadius: '0.75rem',
    overflow: 'hidden',
    flexShrink: 0,
  },
  serviceImage: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#f3f4f6',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusBadge: {
    position: 'absolute',
    top: '0.5rem',
    right: '0.5rem',
    padding: '0.25rem 0.75rem',
    borderRadius: '9999px',
    color: 'white',
    fontSize: '0.75rem',
    fontWeight: '600',
  },
  serviceInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  serviceTitle: {
    fontSize: '1.25rem',
    fontWeight: '600',
    color: '#111827',
    margin: 0,
  },
  serviceDetails: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.875rem',
    color: '#6b7280',
  },
  serviceType: {
    textTransform: 'capitalize',
  },
  serviceSeparator: {
    color: '#d1d5db',
  },
  serviceLocation: {},
  clientInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    minWidth: '200px',
    padding: '1rem',
    backgroundColor: '#f9fafb',
    borderRadius: '0.75rem',
  },
  clientHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '0.25rem',
  },
  clientLabel: {
    fontSize: '0.75rem',
    color: '#059669',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  clientName: {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#111827',
    margin: '0 0 0.5rem 0',
  },
  clientContact: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  contactText: {
    fontSize: '0.875rem',
    color: '#6b7280',
  },
  reservationDetails: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    minWidth: '180px',
    padding: '1rem',
    backgroundColor: '#fefce8',
    borderRadius: '0.75rem',
  },
  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: '0.875rem',
    color: '#6b7280',
  },
  detailValue: {
    fontSize: '0.95rem',
    fontWeight: '600',
    color: '#111827',
  },
  totalPrice: {
    fontSize: '1.1rem',
    color: '#059669',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4rem 2rem',
    backgroundColor: 'white',
    borderRadius: '1rem',
    gap: '1rem',
  },
  emptyText: {
    fontSize: '1.25rem',
    fontWeight: '600',
    color: '#111827',
    margin: 0,
  },
  emptySubtext: {
    fontSize: '0.95rem',
    color: '#6b7280',
    margin: 0,
  },
};

// Add keyframe animation
const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  
  .stat-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  }
  
  .reservation-card:hover {
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  }
  
  .filter-btn:hover {
    background-color: #f3f4f6;
  }
`;
document.head.appendChild(styleSheet);

export default PartnerReservations;