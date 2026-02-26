import './Card.css';

const Card = ({ title, description, icon, onClick, className = '' }) => {
  return (
    <div className={`card ${className}`} onClick={onClick}>
      {icon && <div className="card-icon">{icon}</div>}
      <h3 className="card-title">{title}</h3>
      {description && <p className="card-description">{description}</p>}
    </div>
  );
};

export default Card;
