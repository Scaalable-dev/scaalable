import "./AdminStatsCard.css";

const AdminStatsCard = ({ label, value, sublabel, icon: Icon, tone = "blue" }) => (
  <div className="admin-stat-card">
    <div className="admin-stat-card__top">
      <span className="admin-stat-card__label">{label}</span>
      {Icon && (
        <span
          className={`admin-stat-card__icon admin-stat-card__icon--${tone}`}
          aria-hidden="true"
        >
          <Icon size={20} strokeWidth={2.1} />
        </span>
      )}
    </div>
    <div className="admin-stat-card__value">{value}</div>
    {sublabel && <span className="admin-stat-card__sub">{sublabel}</span>}
  </div>
);

export default AdminStatsCard;
